import json, os, signal, subprocess, sys, time, secrets, urllib.request
sys.path.insert(0, os.path.expanduser('~/.claude/skills/qa-validator/scripts')); import qa
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.join(HERE, '..', '..', 'wt')
JEST = os.path.join(WT, 'node_modules', '.bin', 'jest'); SPEC = 'libs/code-review/pipeline/stages/qa2191r.watchdog.harness.spec.ts'
fj = qa.provider('forgejo', 'kodus/claude-athena')
fj.commit('qa2191r/h-proc-cb', {'qa2191r/h/watchdog.txt': f'watchdog {time.time()}\n'}, 'qa2191r watchdog commit', base='main')
sha = fj.api('GET', '/repos/kodus/claude-athena/branches/qa2191r/h-proc-cb')[1]['commit']['id']
ck = secrets.token_hex(32); tok = qa.env('FORGEJO_TOKEN'); port = 18920
log = os.path.join(HERE, 'wd-server.jsonl'); open(log, 'w').close()
json.dump({sha: 99}, open(os.path.join(HERE, 'faults.json'), 'w'))
srv = subprocess.Popen([sys.executable, '-I', os.path.join(HERE, 'fakeforgejo.py'), str(port), log], start_new_session=True); time.sleep(0.7)
base = dict(os.environ, TZ='UTC', QA_STATE=os.path.join(HERE, 'wd-state.json'), QA_PG_PORT='55491', API_CRYPTO_KEY=ck, API_NODE_ENV='test', QA_SHA=sha)
wout = os.path.join(HERE, 'wd-worker.json')
for x in (wout, base['QA_STATE'] + '.exec'):
    if os.path.exists(x): os.remove(x)
w = subprocess.Popen(['node', JEST, '--runInBand', SPEC], cwd=WT, env=dict(base, QA_MODE='worker', QA_OUT=wout, QA_PORT=str(port)), stdout=open(wout + '.log', 'w'), stderr=subprocess.STDOUT, start_new_session=True)
killed = None; t0 = time.time()
while time.time() - t0 < 120:
    try:
        ev = json.load(open(wout))['events']
        if any(e['ev'] == 'adapter.updateCheckRun' and e.get('conclusion') and e['returned'] is False for e in ev):
            os.killpg(w.pid, signal.SIGKILL); killed = time.strftime('%H:%M:%S', time.gmtime()) + '.%03d' % (int(time.time()*1000) % 1000); break
    except Exception: pass
    time.sleep(0.05)
w.wait(); os.killpg(srv.pid, signal.SIGTERM)
exe = open(base['QA_STATE'] + '.exec').read()
row = lambda: subprocess.run(['docker', 'exec', 'qa2191r-pg', 'psql', '-U', 'qa', '-d', 'qa', '-Atc', f"""select status, "updatedAt", "dataExecution"->'checkRun' from automation_execution where uuid='{exe}'"""], capture_output=True, text=True).stdout.strip()
res = {'sha': sha, 'killed_at': killed, 'worker_exit': w.returncode, 'worker': json.load(open(wout)), 'stand_in_server': [json.loads(l) for l in open(log)], 'row_after_kill': row()}
for skew in ('14', '16'):
    out = os.path.join(HERE, f'wd-watchdog-{skew}.json')
    p = subprocess.run(['node', JEST, '--runInBand', SPEC], cwd=WT, env=dict(base, QA_MODE='watchdog', QA_OUT=out, QA_SKEW_MIN=skew, QA_FJ_TOKEN=tok), capture_output=True, text=True)
    res[f'watchdog_skew_{skew}'] = json.load(open(out)) if os.path.exists(out) else {'error': p.stdout[-1500:] + p.stderr[-1500:]}
    res[f'row_after_watchdog_{skew}'] = row()
    st = fj.api('GET', f'/repos/kodus/claude-athena/commits/{sha}/statuses?limit=50&sort=oldest')[1]
    res[f'codeberg_after_{skew}'] = [(x['id'], x['status'], x['description'], x['created_at']) for x in st]
json.dump(res, open(os.path.join(HERE, 'wd-result.json'), 'w'), indent=1)
print('killed', killed, 'exit', w.returncode)
print('worker events', [(e['at'][11:23], e['ev'], e.get('conclusion', ''), e.get('returned', '')) for e in res['worker']['events']])
print('row after kill', res['row_after_kill'])
for skew in ('14', '16'):
    d = res[f'watchdog_skew_{skew}']
    print('skew', skew, 'row', res[f'row_after_watchdog_{skew}'][:60], 'events', d.get('events'), 'codeberg', res[f'codeberg_after_{skew}'], 'logs', [(l['level'], l['message']) for l in d.get('watchdogLogs', [])], d.get('error', '')[:600])
