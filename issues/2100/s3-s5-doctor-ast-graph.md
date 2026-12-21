# #2100 S3/S5: doctor ast.graph read, first parent fc7aaa22fe vs merge 2d7c1466cb, against QA Postgres

Harness (read-only SELECTs; each SHA's SQL extracted verbatim from `apps/api/src/doctor/self-hosted-doctor.service.ts`, PREPAREd and EXECUTEd with its own params; team context built like `loadContext`, statuses mapped like `loadAstStatuses`; `null` renders as "never built" in `setup.checks.ts:305`).
```python
"""Runs the doctor's ast.graph read for one team, as the doctor builds it, with the SQL of each SHA verbatim.
Team context: the doctor's loadContext query (2d7c1466cb) restricted to one team; repositories mapped
like loadContext (id: String(repo.id)). Then each SHA's SQL is PREPAREd and EXECUTEd with its own params,
and statuses mapped by id like loadAstStatuses (byId.get(repo.id) ?? null -> null = "never built")."""
import sys, os, json, re
sys.path.insert(0, os.path.expanduser('~/.claude/skills/qa-validator/scripts')); import qa
W = os.path.dirname(os.path.abspath(__file__)) + '/'
def lit(s): return "'" + str(s).replace("'", "''") + "'"
def sqlfile(name): return re.sub(r'^--.*\n', '', open(W + name).read()).strip()
def team_ctx(team_id):
    rows = qa.pg(f'''SELECT i.platform::text, COALESCE(ic."configValue"::text,'[]') FROM teams t
        LEFT JOIN integrations i ON i.team_id = t.uuid AND i."integrationCategory" = 'CODE_MANAGEMENT'
        LEFT JOIN integration_configs ic ON ic.integration_id = i.uuid AND ic."configKey" = 'repositories'
        WHERE t.uuid = {lit(team_id)}''')
    platform, cv = rows[0]
    v = json.loads(cv)
    repos = [{'id': str(r['id']), 'name': str(r['name'])} for r in (v if isinstance(v, list) else []) if r.get('id') is not None and r.get('name')]
    return platform, repos
def run(team_id, platform_override=None):
    platform, repos = team_ctx(team_id)
    if platform_override: platform = platform_override
    ids = 'ARRAY[' + ','.join(lit(r['id']) for r in repos) + ']::text[]' if repos else "ARRAY[]::text[]"
    out = {'teamId': team_id, 'platform': platform, 'repositories': repos}
    p = qa.pg('PREPARE q_parent(uuid) AS ' + sqlfile('doctor-sql-fc7aaa22fe.sql') + f'; EXECUTE q_parent({lit(team_id)});')
    m = qa.pg('PREPARE q_merge(text, text[]) AS ' + sqlfile('doctor-sql-2d7c1466cb.sql') + f'; EXECUTE q_merge({lit(platform)}, {ids});')
    for name, rows in (('fc7aaa22fe (first parent)', p), ('2d7c1466cb (merge)', m)):
        by = {r[0]: (r[1] or None) for r in rows if len(r) == 2}
        out[name] = {'rawRows': rows, 'doctor': {r['name']: (by.get(r['id']) or 'null -> "never built"') for r in repos}}
    return out
if __name__ == '__main__':
    print(json.dumps(run(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None), indent=1))
```

First parent SQL:
```sql
-- extracted from fc7aaa22fe:apps/api/src/doctor/self-hosted-doctor.service.ts loadAstStatuses, params [team.teamId]
SELECT r.external_id AS "externalId", r.ast_graph_status::text AS status
                       FROM repositories r
                       JOIN integration_configs ic ON ic.uuid = r.integration_config_id
                      WHERE ic.team_id = $1
```

Merge SQL (`AST_STATUSES_SQL`, unchanged at ff10e161e7):
```sql
-- extracted from 2d7c1466cb:apps/api/src/doctor/self-hosted-doctor.service.ts AST_STATUSES_SQL, params astStatusesParams(team) = [team.platform, team.repositories.map(r=>r.id)]
SELECT r.external_id AS "externalId",
                    r.ast_graph_status::text AS status
               FROM repositories r
              WHERE r.platform = $1
                AND r.external_id = ANY($2::text[])
```

## Baseline, jr-claude-bitbucket team, record correctly linked to config 6f175ae8 (both agree)
```json
{
 "fc7aaa22fe (first parent)": {
  "claude-athena": "ready",
  "claude-ares": "failed",
  "claude-qa2100-link": "ready"
 },
 "2d7c1466cb (merge)": {
  "claude-athena": "ready",
  "claude-ares": "failed",
  "claude-qa2100-link": "ready"
 }
}
```

## S3: record of claude-qa2100-link set to the team uuid c2bc10db (old producer's shape), graph ready
```json
{
 "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056",
 "platform": "BITBUCKET",
 "repositories": [
  {
   "id": "3ac23d16-5601-42e4-91b0-f71b5724c441",
   "name": "claude-athena"
  },
  {
   "id": "94f1ecda-4b46-489f-9123-f29a4e0a46e2",
   "name": "claude-ares"
  },
  {
   "id": "e4e2ea45-7597-4333-8e23-8e897f6791a7",
   "name": "claude-qa2100-link"
  }
 ],
 "fc7aaa22fe (first parent)": {
  "rawRows": [
   [
    "PREPARE"
   ],
   [
    "94f1ecda-4b46-489f-9123-f29a4e0a46e2",
    "failed"
   ],
   [
    "3ac23d16-5601-42e4-91b0-f71b5724c441",
    "ready"
   ]
  ],
  "doctor": {
   "claude-athena": "ready",
   "claude-ares": "failed",
   "claude-qa2100-link": "null -> \"never built\""
  }
 },
 "2d7c1466cb (merge)": {
  "rawRows": [
   [
    "PREPARE"
   ],
   [
    "3ac23d16-5601-42e4-91b0-f71b5724c441",
    "ready"
   ],
   [
    "94f1ecda-4b46-489f-9123-f29a4e0a46e2",
    "failed"
   ],
   [
    "e4e2ea45-7597-4333-8e23-8e897f6791a7",
    "ready"
   ]
  ],
  "doctor": {
   "claude-athena": "ready",
   "claude-ares": "failed",
   "claude-qa2100-link": "ready"
  }
 }
}
```

## S5: same repository also selected by jr-claude-2202-bb (team d2398c69); one shared record (count 1), link unchanged by the second save
Second team:
```json
{
 "teamId": "d2398c69-05e0-4b88-b286-2290bc9ec8e6",
 "platform": "BITBUCKET",
 "repositories": [
  {
   "id": "e4e2ea45-7597-4333-8e23-8e897f6791a7",
   "name": "claude-qa2100-link"
  }
 ],
 "fc7aaa22fe (first parent)": {
  "rawRows": [
   [
    "PREPARE"
   ],
   [
    "9d9ff9c5-5b99-4d69-b7f2-351c6504e76a",
    "ready"
   ]
  ],
  "doctor": {
   "claude-qa2100-link": "null -> \"never built\""
  }
 },
 "2d7c1466cb (merge)": {
  "rawRows": [
   [
    "PREPARE"
   ],
   [
    "e4e2ea45-7597-4333-8e23-8e897f6791a7",
    "ready"
   ]
  ],
  "doctor": {
   "claude-qa2100-link": "ready"
  }
 }
}
```

First team at the same moment:
```json
{
 "fc7aaa22fe (first parent)": {
  "claude-athena": "ready",
  "claude-ares": "failed",
  "claude-qa2100-link": "null -> \"never built\""
 },
 "2d7c1466cb (merge)": {
  "claude-athena": "ready",
  "claude-ares": "failed",
  "claude-qa2100-link": "ready"
 }
}
```

