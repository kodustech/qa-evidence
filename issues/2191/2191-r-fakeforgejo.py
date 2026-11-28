# Local stand-in for the Codeberg commit-status API (#2191 retest; FORGEJO_TOKEN unavailable).
# POST /api/v1/repos/<o>/<r>/statuses/<sha> records {ts, sha, state, description}; GET .../commits/<sha>/statuses
# returns them newest first. faults.json {sha: n} -> the first n NON-pending POSTs for that sha get HTTP 503.
import json, os, sys, time, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
HERE = os.path.dirname(os.path.abspath(__file__)); LOG = sys.argv[2]
lock = threading.Lock(); seen = {}; store = {}
def now(): t = time.time(); return time.strftime('%H:%M:%S', time.gmtime(t)) + '.%03d' % (int(t*1000) % 1000)
class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def _send(self, st, obj):
        b = json.dumps(obj).encode(); self.send_response(st); self.send_header('Content-Type','application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0); body = json.loads(self.rfile.read(n) or b'{}')
        sha = self.path.rstrip('/').split('/')[-1]
        try: faults = json.load(open(os.path.join(HERE, 'faults.json')))
        except Exception: faults = {}
        with lock:
            rec = {'ts': now(), 'sha': sha[:8], 'state': body.get('state'), 'description': body.get('description')}
            if body.get('state') != 'pending':
                seen[sha] = seen.get(sha, 0) + 1
                if seen[sha] <= int(faults.get(sha, faults.get(sha[:8], 0))):
                    rec['http'] = 503
                    open(LOG, 'a').write(json.dumps(rec) + '\n')
                    return self._send(503, {'message': 'Service Unavailable (injected)'})
            rec['http'] = 201; store.setdefault(sha, []).append(rec)
            open(LOG, 'a').write(json.dumps(rec) + '\n')
        self._send(201, {'id': len(store[sha]), 'state': body.get('state')})
    def do_GET(self):
        parts = self.path.split('?')[0].rstrip('/').split('/')
        sha = parts[-2] if parts[-1] == 'statuses' else parts[-1]
        with lock: self._send(200, list(reversed(store.get(sha, []))))
    def log_message(self, *a): pass
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
