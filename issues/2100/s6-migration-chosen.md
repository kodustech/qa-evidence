# #2100 S6: the migration's selection rule on live QA data (SELECT only, READ ONLY transaction)

`chosen` CTE of the 2d7c1466cb migration (`2026121500000000-RelinkDanglingRepositoryRecords.ts`), the `relinked` UPDATE replaced by a SELECT:
```sql
-- built from 2d7c1466cb migration up() first query; the relinked UPDATE CTE replaced by a SELECT over chosen. Run in a READ ONLY transaction.

            WITH listed AS (
    SELECT ic.uuid AS config_id, ic.team_id, i.platform::text AS platform,
           e->>'id' AS external_id
      FROM integration_configs ic
      JOIN integrations i ON i.uuid = ic.integration_id
     CROSS JOIN LATERAL jsonb_array_elements(
           CASE WHEN jsonb_typeof(ic."configValue") = 'array'
                THEN ic."configValue" ELSE '[]'::jsonb END
     ) e
     WHERE ic."configKey" = 'repositories'
       AND i.status = true),
            dangling AS (
    SELECT r.uuid, r.integration_config_id AS stored, r.platform, r.external_id
      FROM repositories r
     WHERE NOT EXISTS (
           SELECT 1 FROM integration_configs ic
            WHERE ic.uuid = r.integration_config_id
     )),
            candidates AS (
                SELECT DISTINCT d.uuid, d.stored, l.config_id,
                       COALESCE(l.team_id = d.stored, false) AS same_team
                  FROM dangling d
                  JOIN listed l
                    ON l.platform = d.platform AND l.external_id = d.external_id
            ),
            ranked AS (
                SELECT uuid, stored, config_id, same_team,
                       bool_or(same_team) OVER (PARTITION BY uuid) AS any_same_team,
                       count(*) OVER (PARTITION BY uuid, same_team) AS n
                  FROM candidates
            ),
            chosen AS (
                SELECT uuid, stored, config_id
                  FROM ranked
                 WHERE same_team = any_same_team AND n = 1
            )
SELECT c.uuid, c.stored, c.config_id, r.external_id, r.platform FROM chosen c JOIN repositories r ON r.uuid = c.uuid ORDER BY 1
```

Record 9ec4a6c1 = claude-qa2100-link (BITBUCKET). Configs: 6f175ae8 = jr-claude-bitbucket (team c2bc10db), 868fcbf5 = jr-claude-2202-bb (team d2398c69). Each line = stored value set on the record, then the chosen rows (uuid, stored, config_id, external_id, platform). In every case no other QA row is chosen (the 118 pre-existing dangling rows stay untouched).
```
a) stored = jr-claude-bitbucket team uuid, listed by 6f175ae8 (own team) + 868fcbf5 (jr-claude-2202-bb): [['9ec4a6c1-1905-447c-9011-ee6c7a3fe6da', 'c2bc10db-ec00-41fb-9c77-c8e91f7b6056', '6f175ae8-2a79-4eec-ba6a-5b6b4d082f35', 'e4e2ea45-7597-4333-8e23-8e897f6791a7', 'BITBUCKET']]
b) stored = deleted-config uuid (not a team), listed by 2 active configs: []
restored seed to team uuid: [['c2bc10db-ec00-41fb-9c77-c8e91f7b6056']]
d) stored = jr-claude-2202-bb team uuid, listed by both: [['9ec4a6c1-1905-447c-9011-ee6c7a3fe6da', 'd2398c69-05e0-4b88-b286-2290bc9ec8e6', '868fcbf5-2648-4b5b-ac73-97fcd4494eab', 'e4e2ea45-7597-4333-8e23-8e897f6791a7', 'BITBUCKET']]
restored seed to team uuid: [['c2bc10db-ec00-41fb-9c77-c8e91f7b6056']]
c) after jr-claude-2202-bb deselected: stored = deleted-config uuid (not a team), listed only by 6f175ae8: [['9ec4a6c1-1905-447c-9011-ee6c7a3fe6da', '00000000-2100-4000-8000-0000000000bb', '6f175ae8-2a79-4eec-ba6a-5b6b4d082f35', 'e4e2ea45-7597-4333-8e23-8e897f6791a7', 'BITBUCKET']]
e) stored = jr-claude-2202-bb team uuid, that team no longer lists it, listed only by 6f175ae8 (other team): [['9ec4a6c1-1905-447c-9011-ee6c7a3fe6da', 'd2398c69-05e0-4b88-b286-2290bc9ec8e6', '6f175ae8-2a79-4eec-ba6a-5b6b4d082f35', 'e4e2ea45-7597-4333-8e23-8e897f6791a7', 'BITBUCKET']]
a2) stored = own team uuid, single listing: [['9ec4a6c1-1905-447c-9011-ee6c7a3fe6da', 'c2bc10db-ec00-41fb-9c77-c8e91f7b6056', '6f175ae8-2a79-4eec-ba6a-5b6b4d082f35', 'e4e2ea45-7597-4333-8e23-8e897f6791a7', 'BITBUCKET']]
seed now: [['c2bc10db-ec00-41fb-9c77-c8e91f7b6056']]
```

Read-only "left" query of the migration at the time of (a): 119 still unlinked (118 + the seed), 12 listed by an active connection.
