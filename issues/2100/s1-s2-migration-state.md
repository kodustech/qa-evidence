# #2100 S1/S2: migration effect on QA Postgres (read-only, 2026-12-21 ~14:40Z; tables re-run 14:43Z, backend ff10e161e7)

`public.migrations`: id 227 `RelinkDanglingRepositoryRecords2026121500000000` (timestamp 6121500000000, shared with id 224 `AddRuntimeSuiteCiEvents2026121500000000`).
Rows still carrying the migration batch stamp `updatedAt = 2026-12-16 19:29:02.100955`: 397 (713 repositories rows in total).

## S1: every relinked row points at a REPOSITORIES config, on an active connection of the same platform, that lists it
```sql
WITH batch AS (
  SELECT r.* FROM repositories r WHERE r."updatedAt" = '2026-12-16 19:29:02.100955'
)
SELECT b.platform,
       count(*) AS batch_rows,
       count(*) FILTER (WHERE ic.uuid IS NOT NULL) AS config_exists,
       count(*) FILTER (WHERE ic."configKey" = 'repositories') AS is_repositories_config,
       count(*) FILTER (WHERE i.status = true) AS active_connection,
       count(*) FILTER (WHERE i.platform::text = b.platform) AS same_platform,
       count(*) FILTER (WHERE EXISTS (
           SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(ic."configValue")='array' THEN ic."configValue" ELSE '[]'::jsonb END) e
            WHERE e->>'id' = b.external_id)) AS config_lists_it
  FROM batch b
  LEFT JOIN integration_configs ic ON ic.uuid = b.integration_config_id
  LEFT JOIN integrations i ON i.uuid = ic.integration_id
 GROUP BY ROLLUP(b.platform) ORDER BY 1;
```

platform | batch_rows | config_exists | is_repositories_config | active_connection | same_platform | config_lists_it
```
AZURE_REPOS | 11 | 11 | 11 | 11 | 11 | 11
BITBUCKET | 12 | 12 | 12 | 12 | 12 | 12
FORGEJO | 5 | 5 | 5 | 5 | 5 | 5
GITHUB | 359 | 359 | 359 | 359 | 359 | 359
GITLAB | 10 | 10 | 10 | 10 | 10 | 10
 | 397 | 397 | 397 | 397 | 397 | 397
```

## S2: rows still dangling, classified with the migration's LISTED rule (distinct configs)
```sql
WITH listed AS (
    SELECT ic.uuid AS config_id, ic.team_id, i.platform::text AS platform, e->>'id' AS external_id, ic."createdAt" AS cfg_created
      FROM integration_configs ic
      JOIN integrations i ON i.uuid = ic.integration_id
     CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(ic."configValue") = 'array' THEN ic."configValue" ELSE '[]'::jsonb END) e
     WHERE ic."configKey" = 'repositories' AND i.status = true),
dangling AS (
    SELECT r.uuid, r.integration_config_id AS stored, r.platform, r.external_id, r."createdAt", r."updatedAt",
           EXISTS (SELECT 1 FROM teams t WHERE t.uuid = r.integration_config_id) AS stored_is_team
      FROM repositories r
     WHERE NOT EXISTS (SELECT 1 FROM integration_configs ic WHERE ic.uuid = r.integration_config_id)),
cls AS (
  SELECT d.*, count(DISTINCT l.config_id) AS n_listed,
         bool_or(l.team_id = d.stored) AS own_team_lists
    FROM dangling d LEFT JOIN listed l ON l.platform = d.platform AND l.external_id = d.external_id
   GROUP BY d.uuid, d.stored, d.platform, d.external_id, d."createdAt", d."updatedAt", d.stored_is_team)
SELECT CASE WHEN own_team_lists THEN 'A listed by stored team config (must be 0)'
            WHEN n_listed = 1 THEN 'B listed by exactly one config, not own team (must be 0)'
            WHEN n_listed > 1 THEN 'C ambiguous: 2+ configs, none own team'
            ELSE 'D listed by no active config' END AS bucket,
       count(*) AS rows, count(*) FILTER (WHERE stored_is_team) AS stored_team_uuid,
       min("createdAt")::text, max("createdAt")::text, max("updatedAt")::text
  FROM cls GROUP BY 1 ORDER BY 1;
```

bucket | rows | stored value is a team uuid | min createdAt | max createdAt | max updatedAt
```
C ambiguous: 2+ configs, none own team | 11 | 9 | 2026-04-18 18:57:46.343796 | 2026-07-20 14:57:47.989545 | 2026-11-14 16:28:34.173582
D listed by no active config | 107 | 84 | 2026-04-18 16:56:12.135186 | 2026-12-19 15:20:18.381056 | 2026-12-19 15:37:24.54929
```

Buckets A (the stored team's own config lists it) and B (exactly one active config lists it) are absent: the migration left nothing it should have relinked. 2 dangling rows were created after the run (2026-12-19); both are listed by no active connection (connection removed later). 0 rows holding a team uuid were created after 2026-11-10.
