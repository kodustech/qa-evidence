# #2100 X1: migration vs a concurrent writer (local postgres:16-alpine, disposable)

Schema replica (QA column types and enums) and data:
```sql
CREATE TYPE integrations_platform_enum AS ENUM ('GITHUB','GITLAB','BITBUCKET','AZURE_REPOS','FORGEJO');
CREATE TYPE integration_configs_configkey_enum AS ENUM ('repositories','installation_github');
CREATE TABLE teams (uuid uuid PRIMARY KEY);
CREATE TABLE integrations (uuid uuid PRIMARY KEY, team_id uuid, organization_id uuid, platform integrations_platform_enum, status boolean);
CREATE TABLE integration_configs (uuid uuid PRIMARY KEY, team_id uuid, integration_id uuid, "configKey" integration_configs_configkey_enum, "configValue" jsonb);
CREATE TABLE repositories (uuid uuid PRIMARY KEY, integration_config_id uuid, platform text, external_id text, "updatedAt" timestamp DEFAULT now(), UNIQUE (platform, external_id));
-- team T1 with active Bitbucket connection listing R1 and R2; T2 with active connection listing R2 (shared)
INSERT INTO teams VALUES ('11111111-0000-4000-8000-000000000001'),('22222222-0000-4000-8000-000000000002');
INSERT INTO integrations VALUES ('a1111111-0000-4000-8000-000000000001','11111111-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','BITBUCKET',true);
INSERT INTO integrations VALUES ('a2222222-0000-4000-8000-000000000002','22222222-0000-4000-8000-000000000002','0a000000-0000-4000-8000-000000000002','BITBUCKET',true);
INSERT INTO integration_configs VALUES
 ('c1111111-0000-4000-8000-000000000001','11111111-0000-4000-8000-000000000001','a1111111-0000-4000-8000-000000000001','repositories','[{"id":"r1-ext","name":"r1"},{"id":"r2-ext","name":"r2"}]'),
 ('c2222222-0000-4000-8000-000000000002','22222222-0000-4000-8000-000000000002','a2222222-0000-4000-8000-000000000002','repositories','[{"id":"r2-ext","name":"r2"}]');
-- R1 and R2 both hold T1's team uuid (old producer). R1 will be relinked by a concurrent writer to T2's config mid-migration.
INSERT INTO repositories (uuid, integration_config_id, platform, external_id) VALUES
 ('f1111111-0000-4000-8000-000000000001','11111111-0000-4000-8000-000000000001','BITBUCKET','r1-ext'),
 ('f2222222-0000-4000-8000-000000000002','11111111-0000-4000-8000-000000000001','BITBUCKET','r2-ext');
```

Runner: session A changes R1's link to team T2's config and holds the row lock 4 s; session B starts the migration's first `up()` query (2d7c1466cb, extracted verbatim from the file) 1 s later.
```bash
#!/bin/bash
# $1 = migration sql file. Session A changes R1's link and holds the row lock 4 s; session B starts the migration 1 s later.
set -e
C=qa2100-x1-pg
docker rm -f $C >/dev/null 2>&1 || true
docker run -d --name $C -e POSTGRES_PASSWORD=x postgres:16-alpine >/dev/null
until docker exec $C pg_isready -U postgres >/dev/null 2>&1; do sleep 0.5; done; sleep 1
docker exec -i $C psql -q -U postgres < schema.sql
( docker exec -i $C psql -U postgres -tA <<'SQL'
BEGIN;
SELECT 'A begin ' || clock_timestamp();
UPDATE repositories SET integration_config_id='c2222222-0000-4000-8000-000000000002' WHERE uuid='f1111111-0000-4000-8000-000000000001';
SELECT 'A updated R1 -> T2 config, holding lock ' || clock_timestamp();
SELECT pg_sleep(4);
COMMIT;
SELECT 'A commit ' || clock_timestamp();
SQL
) > a.out &
sleep 1
{ echo "SELECT 'B migration start ' || clock_timestamp();"; cat "$1"; echo "SELECT 'B migration end ' || clock_timestamp();"; } | docker exec -i $C psql -U postgres -tA > b.out
wait
cat a.out b.out | sort -k3 | sed '/^$/d'
echo '--- final rows'
docker exec $C psql -U postgres -tA -c "SELECT uuid, integration_config_id, \"updatedAt\" FROM repositories ORDER BY uuid"
docker rm -f $C >/dev/null
```

Output (lines sorted by timestamp text; B's first line is the migration's own per-team count `org|team|relinked`). Real: B waits for A (start 14:36:07.55 < A commit 14:36:10.52 < B end 14:36:10.52), relinks only R2, and R1 keeps A's link c2222222. Mutant without the `IS NOT DISTINCT FROM c.stored` guard: R1 overwritten back to c1111111 and 2 rows counted.
```
# X1 local concurrency: migration up() query 1 of 2d7c1466cb (extracted verbatim) vs a concurrent writer, postgres:16-alpine
# Output line 1 of B = relinked row count per org/team (the migration's own SELECT)
=== migration-up-q1.sql
0a000000-0000-4000-8000-000000000001|11111111-0000-4000-8000-000000000001|1
BEGIN
COMMIT
UPDATE 1
A begin 2026-12-21 14:36:06.501018+00
A commit 2026-12-21 14:36:10.520593+00
A updated R1 -> T2 config, holding lock 2026-12-21 14:36:06.502428+00
B migration end 2026-12-21 14:36:10.523327+00
B migration start 2026-12-21 14:36:07.54739+00
--- final rows
f1111111-0000-4000-8000-000000000001|c2222222-0000-4000-8000-000000000002|2026-12-21 14:36:06.425827
f2222222-0000-4000-8000-000000000002|c1111111-0000-4000-8000-000000000001|2026-12-21 14:36:07.547666
=== migration-up-q1-mutant-noguard.sql
0a000000-0000-4000-8000-000000000001|11111111-0000-4000-8000-000000000001|2
BEGIN
COMMIT
UPDATE 1
A begin 2026-12-21 14:36:14.083554+00
A commit 2026-12-21 14:36:18.105371+00
A updated R1 -> T2 config, holding lock 2026-12-21 14:36:14.084421+00
B migration end 2026-12-21 14:36:18.109268+00
B migration start 2026-12-21 14:36:15.11074+00
--- final rows
f1111111-0000-4000-8000-000000000001|c1111111-0000-4000-8000-000000000001|2026-12-21 14:36:15.110879
f2222222-0000-4000-8000-000000000002|c1111111-0000-4000-8000-000000000001|2026-12-21 14:36:15.110879
```

