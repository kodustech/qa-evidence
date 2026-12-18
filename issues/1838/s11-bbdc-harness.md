# S11 harness: findConfiguredRepository (45b80e11cd, extracted verbatim) vs pre-merge predicates (392803395d)

QA has no Bitbucket Data Center connection (integrations: GITHUB 563, GITLAB 37, AZURE_REPOS 9, BITBUCKET 34, FORGEJO 11), so this is a local harness. Config: PAY/api (101), SHIP/api (102), PAY/web (103).

```
webhook {id,name}                    | old find: PAY/web    | old filter: [PAY/web]            | old commits: [PAY/web]            | NEW: PAY/web
numeric id from payload {id:103,name} | old find: PAY/web    | old filter: [PAY/web]            | old commits: [PAY/web]            | NEW: PAY/web
id only                              | old find: PAY/web    | old filter: [PAY/web]            | old commits: [PAY/api,SHIP/api,PAY/web] | NEW: PAY/web
name only (unique)                   | old find: PAY/web    | old filter: [PAY/web]            | old commits: [PAY/web]            | NEW: PAY/web
MCP tools id=name                    | old find: PAY/web    | old filter: [PAY/web]            | old commits: [PAY/web]            | NEW: PAY/web
duplicate slug by name               | old find: PAY/api    | old filter: [PAY/api,SHIP/api]   | old commits: [PAY/api,SHIP/api]   | NEW: null
duplicate slug with id               | old find: PAY/api    | old filter: [PAY/api,SHIP/api]   | old commits: [PAY/api,SHIP/api]   | NEW: SHIP/api
stale id + valid name                | old find: PAY/web    | old filter: [PAY/web]            | old commits: [PAY/web]            | NEW: null
empty id + name                      | old find: PAY/web    | old filter: [PAY/web]            | old commits: [PAY/web]            | NEW: PAY/web
MCP id=name on duplicate slug        | old find: PAY/api    | old filter: [PAY/api,SHIP/api]   | old commits: [PAY/api,SHIP/api]   | NEW: null
getRepoConfig("103")          old: PAY/web  new: PAY/web
getRepoConfig(103)          old: null  new: PAY/web
getRepoConfig("web")          old: PAY/web  new: PAY/web
getRepoConfig("api")          old: PAY/api  new: null
getRepoConfig("999")          old: null  new: null
```

## Harness source
```ts
// findConfiguredRepository extracted verbatim from 45b80e11cd (types widened to any)
function findConfiguredRepository(
    repositories: any[],
    repository: { id?: string | number | null; name?: string | null },
): any {
    const hasId = repository?.id != null && repository.id !== '';
    if (hasId) {
        const byId = repositories.find(
            (r) => String(r.id) === String(repository.id),
        );
        // Some callers (the MCP PR tools) send the name as the id when they
        // have no id: only then is the name tried, under the same rule.
        if (byId || String(repository.id) !== repository?.name) {
            return byId ?? null;
        }
    }
    if (!repository?.name) {
        return null;
    }
    const byName = repositories.filter((r) => r.name === repository.name);
    return byName.length === 1 ? byName[0] : null;
}

const cfg = [
  { id: '101', name: 'api', workspaceId: 'PAY' },
  { id: '102', name: 'api', workspaceId: 'SHIP' },
  { id: '103', name: 'web', workspaceId: 'PAY' },
];
// Pre-merge (392803395d) predicates per caller
const oldFind = (repo: any) => cfg.find((r) => r.id === repo.id || r.name === repo.name) ?? null; // getPullRequest, getRepoConfig-like callers
const oldFilter = (repo: any) => cfg.filter((r) => r.name === repo.name || r.id === repo.id);   // getPullRequests
const oldCommits = (repo: any) => (repo?.name ? cfg.filter((r) => r.name === repo.name) : cfg);  // getCommits (name only)
const oldIdOrName = (x: any) => cfg.find((r) => r.id === x || r.name === x) || null;             // getRepoConfig(idOrName)
const newIdOrName = (x: any) => cfg.find((r) => String(r.id) === String(x)) ?? findConfiguredRepository(cfg, { name: x });
const show = (r: any) => (Array.isArray(r) ? '[' + r.map((x: any) => x.workspaceId + '/' + x.name).join(',') + ']' : r ? r.workspaceId + '/' + r.name : 'null');
const cases: [string, any][] = [
  ['webhook {id,name}', { id: '103', name: 'web' }],
  ['numeric id from payload {id:103,name}', { id: 103, name: 'web' }],
  ['id only', { id: '103' }],
  ['name only (unique)', { name: 'web' }],
  ['MCP tools id=name', { id: 'web', name: 'web' }],
  ['duplicate slug by name', { name: 'api' }],
  ['duplicate slug with id', { id: '102', name: 'api' }],
  ['stale id + valid name', { id: '999', name: 'web' }],
  ['empty id + name', { id: '', name: 'web' }],
  ['MCP id=name on duplicate slug', { id: 'api', name: 'api' }],
];
for (const [label, repo] of cases) {
  console.log(label.padEnd(36), '| old find:', show(oldFind(repo)).padEnd(10), '| old filter:', show(oldFilter(repo)).padEnd(20), '| old commits:', show(oldCommits(repo)).padEnd(20), '| NEW:', show(findConfiguredRepository(cfg, repo)));
}
for (const x of ['103', 103, 'web', 'api', '999']) console.log('getRepoConfig(' + JSON.stringify(x) + ')'.padEnd(10), 'old:', show(oldIdOrName(x)), ' new:', show(newIdOrName(x)));
```
