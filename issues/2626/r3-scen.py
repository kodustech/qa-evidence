#!/usr/bin/env python3
"""QA #2626 retest orchestrator. usage: scen.py <scenario> <rev> [variant]. Writes out-<scenario>-<variant>-<rev>.json."""
import json, os, subprocess, sys, threading, time, uuid, shutil, queue, re

W = os.path.dirname(os.path.abspath(__file__))
ENVBASE = dict(TS_NODE_TRANSPILE_ONLY='1', TS_NODE_SWC='1', TS_NODE_PROJECT='tsconfig.json', API_CRYPTO_KEY='00' * 32)


def now():
    t = time.time(); return time.strftime('%Y-%m-%dT%H:%M:%S', time.gmtime(t)) + '.%03dZ' % (int(t * 1000) % 1000)


class Run:
    def __init__(self, scen, rev, variant):
        self.scen, self.rev, self.variant = scen, rev, variant
        self.id = uuid.uuid4().hex[:6]
        self.dir = os.path.join(W, 'runs', f'{scen}-{variant}-{rev}-{self.id}')
        os.makedirs(self.dir)
        self.db = f'q{scen.lower()}_{rev}_{self.id}'.replace('-', '_')
        self.repo = str(uuid.uuid4())
        self.fixture = os.path.join(self.dir, 'origin')
        out = subprocess.run([os.path.join(W, 'mkfixture.sh'), self.fixture], capture_output=True, text=True).stdout.strip()
        self.shas = dict(kv.split('=') for kv in out.split())
        self.log = []
        self.procs = []
        global CUR; CUR = self
        tree = os.path.join(W, rev, 'harness'); shutil.rmtree(tree, ignore_errors=True); shutil.copytree(os.path.join(W, 'harness'), tree)

    def env(self, **kw):
        e = dict(os.environ, **ENVBASE, REV='fix', RUN_DIR=self.dir, DB=self.db, REPO_ID=self.repo, FIXTURE=self.fixture)
        e.update({k: str(v) for k, v in kw.items()})
        return e

    def node(self, role, actor, wait=True, stdin=False, **kw):
        cmd = ['node', '-r', 'ts-node/register', '-r', 'tsconfig-paths/register', 'harness/worker.ts']
        p = subprocess.Popen(cmd, cwd=os.path.join(W, self.rev), env=self.env(ROLE=role, ACTOR=actor, **kw), stdin=subprocess.PIPE if stdin else subprocess.DEVNULL,
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
        p.actor = actor; p.q = queue.Queue(); p.out = []
        def rd():
            for line in p.stdout:
                p.out.append(line)
                if line[:1] in '§¶':
                    try:
                        ev = json.loads(line[1:]); ev['_src'] = line[0]; self.log.append(ev); p.q.put(ev)
                    except Exception:
                        pass
                elif 'HARNESS ERROR' in line or 'Error' in line[:40]:
                    self.log.append({'_src': '!', 't': now(), 'actor': actor, 'kind': 'stderr', 'line': line[:300]})
        threading.Thread(target=rd, daemon=True).start()
        self.procs.append(p)
        if wait:
            p.wait(timeout=180); time.sleep(0.2)
            return ''.join(p.out)
        return p

    def actor(self, role, actor, **kw):
        p = self.node(role, actor, wait=False, stdin=True, **kw)
        self.wait_ev(lambda e: e.get('actor') == actor and e.get('kind') == 'ready', 90)
        return p

    def call(self, p, timeout=60, **c):
        c['id'] = uuid.uuid4().hex[:8]; p.stdin.write(json.dumps(c) + '\n'); p.stdin.flush()
        return self.wait_ev(lambda e: e.get('id') == c['id'] and e.get('actor') == p.actor and e.get('_src') == '§', timeout)

    def wait_ev(self, pred, timeout=60):
        end = time.time() + timeout
        while time.time() < end:
            for ev in list(self.log):
                if pred(ev): return ev
            time.sleep(0.05)
        raise TimeoutError('wait_ev timed out')

    def worker(self, actor, **kw):
        p = self.node('worker', actor, wait=False, **kw)
        self.wait_ev(lambda e: e.get('actor') == actor and e.get('kind') == 'ready', 90)
        return p

    def setup(self, status='pending', sha=None, platform='GITHUB'):
        out = self.node('setup', 'setup', REPO_STATUS=status, REPO_SHA=sha or '', PLATFORM=platform)
        assert 'setup.done' in out, out[-1500:]

    def enqueue(self, jobtype, **kw):
        out = self.node('enqueue', 'enq', JOBTYPE=jobtype, **kw)
        m = re.search(r'JOBID=(\S+)', out); assert m, out[-1500:]
        return m.group(1)

    def merge(self, pr, **kw):
        out = self.node('merge', f'merge{pr}', PR=pr, **kw)
        m = [json.loads(l[1:]) for l in out.splitlines() if l.startswith('§') and 'merge.result' in l]
        assert m, out[-1500:]
        return m[0]['result']

    def move_main(self, tag):
        subprocess.run(['git', '-C', self.fixture, 'update-ref', 'refs/heads/main', tag], check=True)
        self.log.append({'_src': '§', 't': now(), 'actor': 'orch', 'kind': 'fixture.main', 'to': tag, 'sha': self.shas[tag][:10]})

    def go(self, actor, point):
        os.makedirs(os.path.join(self.dir, 'bar'), exist_ok=True)
        open(os.path.join(self.dir, 'bar', f'{actor}.{point}.go'), 'w').write(now())
        self.log.append({'_src': '§', 't': now(), 'actor': 'orch', 'kind': 'go', 'target': actor, 'point': point})

    def reached(self, actor, point, timeout=120):
        f = os.path.join(self.dir, 'bar', f'{actor}.{point}.reached'); end = time.time() + timeout
        while time.time() < end:
            if os.path.exists(f): return True
            time.sleep(0.05)
        raise TimeoutError(f'{actor}.{point}')

    def psql(self, sql, db=None):
        return subprocess.run(['docker', 'exec', 'q2626-pg', 'psql', '-U', 'postgres', '-d', db or self.db, '-tA', '-F', '\t', '-c', sql], capture_output=True, text=True).stdout.strip()

    def mongo(self, js):
        r = subprocess.run(['docker', 'exec', 'q2626-mongo', 'mongosh', '--quiet', self.db, '--eval', js], capture_output=True, text=True)
        return r.stdout.strip()

    def job(self, jid):
        return self.psql(f"select status, \"errorClassification\", left(coalesce(\"lastError\",''),90), \"currentStage\", metadata->>'attemptId', \"completedAt\" from kodus_workflow.workflow_jobs where uuid='{jid}'")

    def jobs(self):
        return self.psql("select uuid, \"workflowType\", status, left(coalesce(\"lastError\",''),70), coalesce(payload->>'newSha',''), coalesce(payload->>'changedFiles','') from kodus_workflow.workflow_jobs order by \"createdAt\"").splitlines()

    def repo_row(self):
        cols = 'ast_graph_status, ast_graph_sha, ast_graph_node_count, ast_graph_edge_count'
        cols += ', ast_graph_merged_during_build'
        r = self.psql(f"select {cols} from repositories where uuid='{self.repo}'")
        inv = {v: k for k, v in self.shas.items()}
        return re.sub(r'[0-9a-f]{40}', lambda m: inv.get(m.group(0), m.group(0)[:10]), r)

    def graph(self):
        n = self.psql(f"select qualified_name from ast_nodes where repo_id='{self.repo}' order by 1").splitlines()
        e = self.psql(f"select count(*) from ast_edges where repo_id='{self.repo}'")
        return {'nodes': n, 'edges': int(e or 0)}

    def leases(self):
        return self.mongo("JSON.stringify(db.sandbox_leases.find({},{_id:1,leaseCount:1,sandboxId:1,state:1,cleanupStatus:1,killAt:1}).toArray())")

    def sandboxes(self):
        d = os.path.join(self.dir, 'e2b')
        return {f: open(os.path.join(d, f)).read() for f in sorted(os.listdir(d))} if os.path.isdir(d) else {}

    def timeline(self, pat=None):
        out = []
        for ev in sorted(self.log, key=lambda e: e.get('t', '')):
            if ev['_src'] == '¶':
                s = f"{ev['t']} {ev.get('actor')}#{ev.get('pid','')} {ev.get('level')} {ev.get('message','')[:220]}" + (f" !! {ev['err']}" if ev.get('err') else '')
            elif ev['_src'] == '!':
                s = f"{ev['t']} {ev.get('actor')} STDERR {ev.get('line','')[:220]}"
            else:
                k = ev.get('kind'); rest = {x: ev[x] for x in ev if x not in ('t', 'pid', 'rev', 'kind', '_src', 'actor')}
                s = f"{ev['t']} {ev.get('actor')}#{ev.get('pid','')} § {k} " + json.dumps(rest)[:260]
            if pat is None or re.search(pat, s): out.append(s)
        return out

    def finish(self, **res):
        time.sleep(0.5)
        for p in self.procs:
            try: p.kill()
            except Exception: pass
        res = dict(scenario=self.scen, rev=self.rev, variant=self.variant, run=os.path.basename(self.dir), shas={k: v[:10] for k, v in self.shas.items()}, **res,
                   repo_row=self.repo_row(), jobs=self.jobs(), leases_left=self.leases(), sandboxes=self.sandboxes(), timeline=self.timeline())
        f = os.path.join(W, f'out-{self.scen}-{self.variant}-{self.rev}.json')
        json.dump(res, open(f, 'w'), indent=1, default=str)
        print(f'== {self.scen} {self.variant} {self.rev}: repo={res["repo_row"]} sandboxes={res["sandboxes"]} leases={res["leases_left"]}')
        for j in res['jobs']: print('   job', j)
        for k, v in res.items():
            if k not in ('timeline', 'jobs', 'sandboxes', 'leases_left', 'repo_row', 'shas'): print('  ', k, '=', json.dumps(v, default=str)[:400])
        return res


def until(fn, timeout=120, every=0.3):
    end = time.time() + timeout
    while time.time() < end:
        v = fn()
        if v: return v
        time.sleep(every)
    return None


def baseline(r, platform='GITHUB'):
    """Real full build at F through a worker: the stored graph comes from the real parser."""
    r.setup('pending', platform=platform)
    w = r.worker('W0')
    j = r.enqueue('full', PLATFORM=platform)
    ok = until(lambda: r.job(j).startswith('COMPLETED'), 90)
    until(lambda: any(e.get('actor') == 'W0' and 'single-use sandbox immediately' in e.get('message', '') for e in r.log), 30)
    w.kill(); time.sleep(0.3)
    assert ok, ('baseline failed', r.job(j), r.timeline()[-30:])
    r.log.append({'_src': '§', 't': now(), 'actor': 'orch', 'kind': 'baseline.done', 'repo': r.repo_row()})
    return j


def ev(r, actor, kind):
    return [e for e in r.log if e.get('actor') == actor and e.get('kind') == kind]


# ---------------- scenarios ----------------
def S1(rev, variant='timeout'):
    """X3: same-jobId retry that times out while waiting on the old sandbox's cleanup."""
    r = Run('S1', rev, variant)
    baseline(r)
    r.move_main('I')
    changed = subprocess.run(['git', '-C', r.fixture, 'diff', '--name-only', 'F', 'I'], capture_output=True, text=True).stdout.split()
    j = r.enqueue('incr', CHANGED=json.dumps(changed), NEWSHA='I')
    # W1: parse fails 503 after acquire (RETRYABLE); its immediate kill fails, so the claim + killAt stay. Exits after one delivery.
    w1 = r.worker('W1', FAIL_PARSE_TIMES=1, KILL='fail', EXIT_AFTER=1, QUEUES='AST_GRAPH_INCREMENTAL', RETRY_DELAY_MS=300)
    r.wait_ev(lambda e: e.get('actor') == 'W1' and e.get('kind') == 'worker.exit', 90)
    leases_after_w1 = r.leases()
    # W2: gets the retry, waits on "cleanup in progress"; scaled router deadline 6 s.
    w2 = r.worker('W2', KILL='ok', QUEUES='AST_GRAPH_INCREMENTAL', QA_INCR_TIMEOUT_MS=6000, RETRY_DELAY_MS=4000)
    r.wait_ev(lambda e: e.get('actor') == 'W2' and e.get('kind') == 'consumer.threw', 60)
    t_timeout = now()
    time.sleep(1.5)
    # cron (kills ok) removes the old sandbox and its lease -> the doc the abandoned acquire was waiting on disappears
    c = r.actor('cron', 'C', KILL='ok')
    r.call(c, cmd='idle', timeout=60)
    time.sleep(3)
    created_after_timeout = [e for e in r.log if e.get('kind') == 'provider.create.start' and e.get('actor') == 'W2' and e['t'] > t_timeout]
    # next retry (delay 4 s) runs on W2
    done = until(lambda: r.job(j).startswith('COMPLETED'), 60)
    time.sleep(3)
    r.call(c, cmd='idle', timeout=60)
    return r.finish(job_row=r.job(j), leases_after_w1=leases_after_w1, w2_timeout_at=t_timeout,
                    creates_by_w2_after_timeout=[e['t'] + ' ' + e['id'] for e in created_after_timeout], completed=bool(done), graph=r.graph())


def S2(rev, variant='full'):
    """M16(c): cancelled while the sandbox is being created."""
    r = Run('S2', rev, variant)
    if variant == 'incr':
        baseline(r); r.move_main('I')
        changed = subprocess.run(['git', '-C', r.fixture, 'diff', '--name-only', 'F', 'I'], capture_output=True, text=True).stdout.split()
        j = r.enqueue('incr', CHANGED=json.dumps(changed), NEWSHA='I')
    else:
        r.setup('pending'); j = r.enqueue('full')
    w = r.worker('W1', HOOKS='create', QA_BUILD_TIMEOUT_MS=4000, QA_INCR_TIMEOUT_MS=4000, RETRY_DELAY_MS=60000)
    r.reached('W1', 'create', 60)
    r.wait_ev(lambda e: e.get('actor') == 'W1' and e.get('kind') == 'consumer.threw', 30)
    job_at_timeout = r.job(j)
    time.sleep(1)
    r.go('W1', 'create')  # the create resolves after the job already returned
    time.sleep(6)
    return r.finish(job_row=r.job(j), job_at_timeout=job_at_timeout, graph=r.graph())


def S3(rev, variant='full-save'):
    """M15: abort while the graph save is blocked (real Postgres lock) or before markCompleted."""
    r = Run('S3', rev, variant)
    if variant.startswith('full'):
        r.setup('pending'); j = r.enqueue('full')
    else:
        baseline(r); r.move_main('I')
        changed = subprocess.run(['git', '-C', r.fixture, 'diff', '--name-only', 'F', 'I'], capture_output=True, text=True).stdout.split()
        j = r.enqueue('incr', CHANGED=json.dumps(changed), NEWSHA='I')
    before_graph = r.graph(); before_repo = r.repo_row()
    locker = None
    if variant.endswith('save'):
        locker = subprocess.Popen(['docker', 'exec', '-i', 'q2626-pg', 'psql', '-U', 'postgres', '-d', r.db], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        locker.stdin.write('BEGIN; LOCK TABLE ast_nodes IN SHARE MODE; SELECT 1;\n'); locker.stdin.flush(); time.sleep(1)
        r.log.append({'_src': '§', 't': now(), 'actor': 'orch', 'kind': 'pg.lock', 'table': 'ast_nodes', 'mode': 'SHARE'})
    w = r.worker('W1', HOOKS='markCompleted' if variant.endswith('complete') else '', QA_BUILD_TIMEOUT_MS=7000, QA_INCR_TIMEOUT_MS=7000, RETRY_DELAY_MS=60000)
    if variant.endswith('complete'):
        r.reached('W1', 'markCompleted', 60)
    r.wait_ev(lambda e: e.get('actor') == 'W1' and e.get('kind') == 'consumer.threw', 40)
    job_at_abort = r.job(j); repo_at_abort = r.repo_row()
    time.sleep(1)
    if locker:
        locker.stdin.write('COMMIT;\n'); locker.stdin.flush(); time.sleep(0.5); locker.stdin.close()
        r.log.append({'_src': '§', 't': now(), 'actor': 'orch', 'kind': 'pg.unlock'})
    else:
        r.go('W1', 'markCompleted')
    time.sleep(6)
    hist = r.psql(f"select status from kodus_workflow.workflow_jobs where uuid='{j}'")
    return r.finish(job_row=r.job(j), job_at_abort=job_at_abort, repo_at_abort=repo_at_abort, repo_before=before_repo,
                    graph_before=before_graph, graph_after=r.graph(), final_status=hist)


def S4(rev, variant='stale'):
    """M27: cron with a stale snapshot vs a retry's fresh lease on the same key."""
    r = Run('S4', rev, variant)
    r.setup('pending')
    key = f'11111111-1111-4111-8111-111111111111:{r.repo}:graph:{uuid.uuid4()}'
    A = r.actor('lease', 'A', HOOKS='beforeKill')
    B = r.actor('lease', 'B')
    C = r.actor('cron', 'C', HOOKS='staleSnapshot')
    a = r.call(A, cmd='acquire', key=key)
    # A releases: claim + killAt=now, then pauses before its kill
    rel = uuid.uuid4().hex[:8]; A.stdin.write(json.dumps(dict(cmd='release', leaseId=a['leaseId'], idleMs=0, id=rel)) + '\n'); A.stdin.flush()
    r.reached('A', 'beforeKill', 30)
    # cron reads the due doc (A's) and pauses
    cid = uuid.uuid4().hex[:8]; C.stdin.write(json.dumps(dict(cmd='idle', id=cid)) + '\n'); C.stdin.flush()
    r.reached('C', 'afterSnapshot', 30)
    r.go('A', 'beforeKill')
    r.wait_ev(lambda e: e.get('id') == rel and e.get('actor') == 'A', 30)
    leases_after_A = r.leases()
    b = r.call(B, cmd='acquire', key=key)
    leases_after_B = r.leases()
    r.go('C', 'afterSnapshot')
    r.wait_ev(lambda e: e.get('id') == cid and e.get('actor') == 'C', 30)
    leases_after_C = r.leases()
    b_state_after_C = r.sandboxes().get(b['sandboxId'])
    r.call(B, cmd='release', leaseId=b['leaseId'], idleMs=0)
    time.sleep(1)
    return r.finish(A=a, B=b, leases_after_A=leases_after_A, leases_after_B=leases_after_B, leases_after_C=leases_after_C, b_state_after_cron=b_state_after_C)


def S7(rev, variant='azure'):
    """X1: Azure-shaped merge paths through the real merge use case, real git diff and parser."""
    r = Run('S7', rev, variant)
    baseline(r, platform='AZURE_REPOS')
    r.move_main('I')
    w = r.worker('W1')
    res = r.merge(1, AZURE_PATHS='1', PLATFORM='AZURE_REPOS')
    ok = until(lambda: any(l.split('\t')[1] == 'AST_GRAPH_INCREMENTAL' and l.split('\t')[2] in ('COMPLETED', 'FAILED') for l in r.jobs()), 60)
    time.sleep(1)
    g = r.graph()
    return r.finish(merge_result=res, graph=g, has_new=[n for n in g['nodes'] if 'tuitionDue' in n or 'applyScholarship' in n], has_old=[n for n in g['nodes'] if 'totalTuition' in n or 'archiveStudent' in n])


def S9(rev, variant='one'):
    """#2786/#2797: merges during a full build are deferred and caught up."""
    r = Run('S9', rev, variant)
    r.setup('pending')
    gate = 'parse'
    if variant == 'ancestor': r.move_main('J')  # merge I and a later commit J both land before the build clones
    w = r.worker('W1', HOOKS=gate, FAIL_PARSE_TIMES=0, RETRY_DELAY_MS=500, E2B_THROW='0' if variant.endswith('nothrow') else '1')
    j = r.enqueue('full')
    r.reached('W1', gate, 60)
    results = []
    if variant == 'ancestor':
        # the merge I webhook is processed while the build runs (status building), but the build cloned J (I's child): I is outside a depth-1 clone
        results.append(r.merge(1))
    if variant in ('one', 'fail', 'one-throw'):
        r.move_main('I'); results.append(r.merge(1))
    elif variant == 'two':
        r.move_main('I'); results.append(r.merge(1)); r.move_main('J'); results.append(r.merge(2))
    elif variant == 'unknown':
        r.move_main('I'); results.append(r.merge(1, NEWSHA='none')); r.move_main('J'); results.append(r.merge(2, NEWSHA='none'))
    repo_during = r.repo_row()
    if variant == 'fail':
        # the build fails RETRYABLE at parse after the merge was deferred, then its retry runs
        open(os.path.join(r.dir, 'failnext'), 'w').write('1')
    r.go('W1', gate)
    until(lambda: len([l for l in r.jobs() if l.split('\t')[2] in ('COMPLETED', 'FAILED')]) >= (1 if rev == 'before' or rev.endswith('m_exit') else 2) and not any(l.split('\t')[2] in ('PENDING', 'PROCESSING') for l in r.jobs()), 90)
    time.sleep(2)
    g = r.graph()
    return r.finish(merge_results=results, repo_during_build=repo_during, graph=g)


def S11(rev, variant='full+incr'):
    """Concurrency: a full rebuild and an incremental on one repo in two worker processes at once."""
    r = Run('S11', rev, variant)
    baseline(r)
    r.move_main('I')
    changed = subprocess.run(['git', '-C', r.fixture, 'diff', '--name-only', 'F', 'I'], capture_output=True, text=True).stdout.split()
    w1 = r.worker('W1', QUEUES='AST_GRAPH_BUILD', HOOKS='parse')
    w2 = r.worker('W2', QUEUES='AST_GRAPH_INCREMENTAL', HOOKS='parse')
    jf = r.enqueue('full'); ji = r.enqueue('incr', CHANGED=json.dumps(changed), NEWSHA='I')
    r.reached('W1', 'parse', 60); r.reached('W2', 'parse', 60)
    both_parsing = now()
    r.go('W1', 'parse'); r.go('W2', 'parse')
    until(lambda: all(r.job(x).split('\t')[0] in ('COMPLETED', 'FAILED') for x in (jf, ji)), 90)
    time.sleep(2)
    g = r.graph()
    return r.finish(both_parsing_at=both_parsing, full_job=r.job(jf), incr_job=r.job(ji), graph=g)


def S12(rev, variant='sigterm-create'):
    """SIGTERM while a graph job's sandbox is being created."""
    r = Run('S12', rev, variant)
    r.setup('pending'); j = r.enqueue('full')
    w1 = r.worker('W1', HOOKS='create')
    r.reached('W1', 'create', 60)
    w1.terminate(); t_term = now()
    time.sleep(1.5)
    r.go('W1', 'create')
    try: w1.wait(timeout=60)
    except Exception: pass
    exited = w1.poll()
    leases_after_exit = r.leases(); sbx_after_exit = r.sandboxes()
    w2 = r.worker('W2')
    done = until(lambda: r.job(j).startswith('COMPLETED'), 60)
    time.sleep(2)
    return r.finish(sigterm_at=t_term, w1_exit_code=exited, leases_after_w1_exit=leases_after_exit, sandboxes_after_w1_exit=sbx_after_exit, job_row=r.job(j), completed=bool(done))


def internals(r, w):
    import signal as _s
    n = len([e for e in r.log if e.get('kind') == 'internals' and e.get('actor') == w.actor])
    w.send_signal(_s.SIGUSR2)
    return r.wait_ev(lambda e: e.get('kind') == 'internals' and e.get('actor') == w.actor and len([x for x in r.log if x.get('kind') == 'internals' and x.get('actor') == w.actor]) > n, 20)


def C1(rev, variant='older-last'):
    """Two incrementals for one repo in ONE worker at prefetch 5 (SAC + prefetch 5, rabbitmq.module.ts:187-193)."""
    r = Run('C1', rev, variant)
    baseline(r)
    diff = lambda a, b: subprocess.run(['git', '-C', r.fixture, 'diff', '--name-only', a, b], capture_output=True, text=True).stdout.split()
    w = r.worker('W1', QUEUES='AST_GRAPH_INCREMENTAL', PREFETCH=5, PARSE_GATES=2, RETRY_DELAY_MS=500)
    r.move_main('I'); ja = r.enqueue('incr', CHANGED=json.dumps(diff('F', 'I')), NEWSHA='I')
    r.reached('W1', 'parse-1', 60)
    r.move_main('J'); jb = r.enqueue('incr', CHANGED=json.dumps(diff('I', 'J')), NEWSHA='J')
    r.reached('W1', 'parse-2', 60)
    both = now()
    first, second = ('parse-2', 'parse-1') if variant == 'older-last' else ('parse-1', 'parse-2')
    r.go('W1', first); time.sleep(3); r.go('W1', second)
    until(lambda: all(r.job(x).split('\t')[0] in ('COMPLETED',) for x in (ja, jb)), 90)
    time.sleep(3)
    snap = internals(r, w)
    g = r.graph()
    return r.finish(both_at_parse=both, job_I=r.job(ja), job_J=r.job(jb), graph=g, internals=snap)


def S1s(rev, variant='single-worker'):
    """X3 in ONE worker at prefetch 5: the timed-out retry is redelivered to the same process."""
    r = Run('S1s', rev, variant)
    baseline(r)
    r.move_main('I')
    changed = subprocess.run(['git', '-C', r.fixture, 'diff', '--name-only', 'F', 'I'], capture_output=True, text=True).stdout.split()
    w = r.worker('W1', QUEUES='AST_GRAPH_INCREMENTAL', PREFETCH=5, FAIL_PARSE_TIMES=1, KILL_FAIL_TIMES=1, QA_INCR_TIMEOUT_MS=6000, RETRY_DELAY_MS=4000)
    j = r.enqueue('incr', CHANGED=json.dumps(changed), NEWSHA='I')
    r.wait_ev(lambda e: e.get('actor') == 'W1' and e.get('kind') == 'consumer.threw' and 'timeout' in e.get('err', ''), 90)
    t_timeout = now()
    time.sleep(1.5)
    c = r.actor('cron', 'C', KILL='ok')
    r.call(c, cmd='idle', timeout=60)
    done = until(lambda: r.job(j).startswith('COMPLETED'), 90)
    time.sleep(3)
    r.call(c, cmd='idle', timeout=60)
    snap = internals(r, w)
    creates_after = [e['t'] + ' ' + e['id'] for e in r.log if e.get('kind') == 'provider.create.start' and e.get('actor') == 'W1' and e['t'] > t_timeout]
    return r.finish(job_row=r.job(j), timeout_at=t_timeout, creates_after_timeout=creates_after, completed=bool(done), graph=r.graph(), internals=snap)


def S2s(rev, variant='single-worker'):
    """M16(c) in ONE worker at prefetch 5: the retry arrives in the same process while the abandoned create is still pending."""
    r = Run('S2s', rev, variant)
    baseline(r)
    tip = 'J' if variant == 'sync2' else 'I'  # sync2: main two commits past the stored graph commit
    r.move_main(tip)
    changed = subprocess.run(['git', '-C', r.fixture, 'diff', '--name-only', 'F', tip], capture_output=True, text=True).stdout.split()
    if variant.startswith('sync'):
        w = r.worker('W1', QUEUES='AST_GRAPH_INCREMENTAL', PREFETCH=5, HOOKS='create', QA_INCR_TIMEOUT_MS=4000, RETRY_DELAY_MS=300, CONNECT_DELAY_MS=500)
        j = r.enqueue('incr', CHANGED=json.dumps(changed), NEWSHA=tip)
    elif variant.startswith('full'):
        w = r.worker('W1', QUEUES='AST_GRAPH_BUILD', PREFETCH=5, HOOKS='create', QA_BUILD_TIMEOUT_MS=4000, RETRY_DELAY_MS=300, KILL_FAIL_TIMES=1 if variant == 'full-killfail' else 0)
        j = r.enqueue('full')
    else:
        w = r.worker('W1', QUEUES='AST_GRAPH_INCREMENTAL', PREFETCH=5, HOOKS='create', QA_INCR_TIMEOUT_MS=4000, RETRY_DELAY_MS=300)
        j = r.enqueue('incr', CHANGED=json.dumps(changed), NEWSHA='I')
    r.reached('W1', 'create', 60)
    r.wait_ev(lambda e: e.get('actor') == 'W1' and e.get('kind') == 'consumer.threw', 30)
    r.wait_ev(lambda e: e.get('actor') == 'W1' and e.get('kind') == 'amqp.delivery' and e.get('retry', 0) >= 1, 30)
    retry_at = now()
    time.sleep(2)
    r.go('W1', 'create')
    done = until(lambda: r.job(j).startswith('COMPLETED'), 90)
    time.sleep(3)
    snap = internals(r, w)
    before_cron = dict(leases=r.leases(), sandboxes=r.sandboxes(), t=now())
    c = r.actor('cron', 'C', KILL='ok'); r.call(c, cmd='idle', timeout=60); time.sleep(1)
    return r.finish(job_row=r.job(j), retry_delivered_at=retry_at, completed=bool(done), graph=r.graph(), internals=snap, before_first_cron_tick=before_cron)


if __name__ == '__main__':
    fn = globals()[sys.argv[1]]
    try:
        fn(sys.argv[2], *(sys.argv[3:4]))
    except Exception as ex:
        import traceback; traceback.print_exc()
        r = CUR
        f = os.path.join(W, f'fail-{r.scen}-{r.variant}-{r.rev}.json')
        json.dump(dict(error=repr(ex), repo_row=r.repo_row(), jobs=r.jobs(), leases=r.leases(), sandboxes=r.sandboxes(), timeline=r.timeline()), open(f, 'w'), indent=1)
        for l in r.timeline():
            if '§ exec ' not in l: print('  T', l[:240])
        for p in r.procs:
            try: p.kill()
            except Exception: pass
