import json, os, signal, subprocess, sys, time, urllib.request, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.join(HERE, '..', '..', 'wt')
REV = sys.argv[1]; ONLY = sys.argv[2:] or None
JEST = os.path.join(WT, 'node_modules', '.bin', 'jest')
def sha(tag): return hashlib.sha1(f'{REV}-{tag}-{time.time()}'.encode()).hexdigest()
ROUNDS = {
 'R1_retry_once': {'procs': [('owned402', 's1', 500)], 'faults': {'s1': 1}},
 'R2_all_fail': {'procs': [('owned402', 's2', 500)], 'faults': {'s2': 99}},
 'R3_same_sha_overlap': {'procs': [('bug400', 's3', 1000), ('success', 's3', 1600)], 'faults': {'s3': 1}},
 'R4_kill_mid_retry': {'procs': [('owned402', 's4', 800), ('owned402', 's5', 800)], 'faults': {'s4': 99, 's5': 1}, 'kill': 0},
 'R5_three_shas': {'procs': [('owned402', 's6', 700), ('success', 's7', 700), ('bug400', 's8', 700)], 'faults': {'s6': 1, 's7': 1, 's8': 1}},
}
res = {}
for name, r in ROUNDS.items():
    if ONLY and name not in ONLY: continue
    shas = {t: sha(t) for _, t, _ in r['procs']}
    port = 18900 + list(ROUNDS).index(name)
    log = os.path.join(HERE, f'{REV}-{name}-server.jsonl'); open(log, 'w').close()
    json.dump({shas[k]: v for k, v in r['faults'].items()}, open(os.path.join(HERE, 'faults.json'), 'w'))
    srv = subprocess.Popen([sys.executable, '-I', os.path.join(HERE, 'fakeforgejo.py'), str(port), log], start_new_session=True)
    time.sleep(0.7)
    ps = []
    for i, (kind, tag, delay) in enumerate(r['procs']):
        out = os.path.join(HERE, f'{REV}-{name}-{i}.json')
        if os.path.exists(out): os.remove(out)
        env = dict(os.environ, QA_KIND=kind, QA_SHA=shas[tag], QA_DELAY_MS=str(delay), QA_OUT=out, QA_PORT=str(port), API_NODE_ENV='test')
        p = subprocess.Popen(['node', JEST, '--runInBand', 'libs/code-review/pipeline/stages/qa2191r.proc.harness.spec.ts'], cwd=WT, env=env, stdout=open(out + '.log', 'w'), stderr=subprocess.STDOUT, start_new_session=True)
        ps.append((p, out, kind, tag))
    killed = None
    if 'kill' in r:
        p, out, _, _ = ps[r['kill']]
        t0 = time.time()
        while time.time() - t0 < 90:
            try:
                ev = json.load(open(out))['events']
                if any(e['ev'] == 'adapter.updateCheckRun' and e.get('conclusion') and e['returned'] is False for e in ev):
                    os.killpg(p.pid, signal.SIGKILL); killed = {'pid': p.pid, 'at': time.strftime('%H:%M:%S', time.gmtime()) + '.%03d' % (int(time.time()*1000) % 1000)}; break
            except Exception: pass
            time.sleep(0.05)
    for p, *_ in ps:
        try: p.wait(timeout=180)
        except subprocess.TimeoutExpired: os.killpg(p.pid, signal.SIGKILL)
    final = {}
    for tag, s in shas.items():
        with urllib.request.urlopen(f'http://127.0.0.1:{port}/api/v1/repos/kodus/claude-athena/commits/{s}/statuses') as f:
            st = json.load(f)
        final[tag] = st[0] if st else None
    os.killpg(srv.pid, signal.SIGTERM)
    procs = []
    for p, out, kind, tag in ps:
        try: d = json.load(open(out))
        except Exception: d = {'missing': True}
        d['exit'] = p.returncode; d['tag'] = tag; procs.append(d)
    server = [json.loads(l) for l in open(log)]
    res[name] = {'killed': killed, 'final_latest_status': final, 'server_log': server, 'procs': procs}
    print(name, 'killed=', killed, 'final=', {k: (v['state'], v['description'], v['ts']) if v else None for k, v in final.items()})
    for d in procs:
        print('   ', d.get('tag'), d.get('kind'), 'pid', d.get('pid'), 'exit', d.get('exit'), [(e['at'][11:23], e['ev'], e.get('conclusion') or '', e.get('returned', '')) for e in d.get('events', []) if e['ev'] != 'start'], [(l['level'], l['message'], l.get('metadata')) for l in d.get('logs', []) if l['level'] == 'error'])
    print('    server:', [(x['ts'], x['sha'], x['state'], x['description'], x['http']) for x in server])
json.dump(res, open(os.path.join(HERE, f'proc-{REV}.json'), 'w'), indent=1)
