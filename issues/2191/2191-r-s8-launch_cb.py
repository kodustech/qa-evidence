import json, os, signal, subprocess, sys, time, secrets
sys.path.insert(0, os.path.expanduser('~/.claude/skills/qa-validator/scripts')); import qa
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.join(HERE, '..', '..', 'wt')
JEST = os.path.join(WT, 'node_modules', '.bin', 'jest')
ROUND = sys.argv[1]; shas = json.load(open(os.path.join(HERE, 'cb-shas.json')))
kinds = (['owned402'] * 6 + ['success'] * 3 + ['bug400'] * 3)
tok = qa.env('FORGEJO_TOKEN'); ck = secrets.token_hex(32)
fj = qa.provider('forgejo', 'kodus/claude-athena')
before = {sha: len([x for x in fj.api('GET', f'/repos/kodus/claude-athena/commits/{sha}/statuses?limit=50')[1] if x['context'] == 'Kodus Code Review']) for sha in shas}
ps = []
for i, (kind, sha) in enumerate(zip(kinds, shas)):
    out = os.path.join(HERE, f'cb-{ROUND}-{i}.json')
    env = dict(os.environ, QA_KIND=kind, QA_SHA=sha, QA_DELAY_MS=str(500 + 100 * (i % 4)), QA_OUT=out, QA_FJ_TOKEN=tok, API_CRYPTO_KEY=ck, API_NODE_ENV='test')
    ps.append((subprocess.Popen(['node', JEST, '--runInBand', 'libs/code-review/pipeline/stages/qa2191r.proc.codeberg.harness.spec.ts'], cwd=WT, env=env, stdout=open(out + '.log', 'w'), stderr=subprocess.STDOUT, start_new_session=True), out, kind, sha))
for p, *_ in ps: p.wait(timeout=300)
want = {'owned402': ('success', 'Code Review Skipped'), 'success': ('success', 'Code Review Complete'), 'bug400': ('failure', 'Code Review Failed')}
rows = []
for p, out, kind, sha in ps:
    try: d = json.load(open(out))
    except Exception: d = {'events': [], 'logs': [], 'missing': True}
    att = [e for e in d['events'] if e['ev'] == 'adapter.updateCheckRun' and e.get('conclusion')]
    st = fj.api('GET', f'/repos/kodus/claude-athena/commits/{sha}/statuses?limit=50')[1]
    mine = [(x['created_at'], x['status'], x['description']) for x in st if x['context'] == 'Kodus Code Review']
    latest = mine[0] if mine else None
    rows.append({'sha': sha[:8], 'kind': kind, 'pid': d.get('pid'), 'exit': p.returncode,
                 'start': next((e['at'] for e in d['events'] if e['ev'] == 'start'), None), 'finished': next((e['at'] for e in d['events'] if e['ev'] == 'finished'), None),
                 'final_attempts': [(a['at'][11:23], a['returned']) for a in att],
                 'adapter_errors': [l for l in d['logs'] if l['level'] == 'adapter-error'],
                 'finalize_error_logs': [l for l in d['logs'] if l['level'] == 'error'],
                 'codeberg_latest': latest, 'codeberg_all_newest_first': mine,
                 'new_statuses': len(mine) - before[sha], 'lost_final_write': not (latest and (latest[1], latest[2]) == want[kind] and len(mine) - before[sha] >= 2)})
json.dump(rows, open(os.path.join(HERE, f'cb-{ROUND}.json'), 'w'), indent=1)
for r in rows: print(r['sha'], r['kind'], r['pid'], r['start'][11:23] if r['start'] else None, r['finished'][11:23] if r['finished'] else None, r['final_attempts'], r['codeberg_latest'], 'LOST' if r['lost_final_write'] else 'ok', [a.get('status') for a in r['adapter_errors']])
print('lost', sum(r['lost_final_write'] for r in rows), 'of', len(rows))
