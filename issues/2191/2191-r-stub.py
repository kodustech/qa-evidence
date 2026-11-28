# QA stub for #2191 retest. Mode read per request from ./mode:
# or from the path prefix /m/<mode>/v1 (per-org credential).
#  sec      -> POST carrying the security mission -> 402; others proxied to LiteLLM
#  secperf  -> security or performance mission -> 402; others proxied
#  all402   -> every POST 402 ; all405 -> every POST 405 ; proxy -> everything proxied
# GET /models -> 200. Logs ts, path, status, model, markers, route (never headers/keys).
import hashlib, json, os, sys, time, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
LOG = sys.argv[2]; KEY = os.environ.pop('QA_UPSTREAM_KEY'); UP = os.environ.pop('QA_UPSTREAM_URL').rstrip('/') + '/v1'
SEC = b'Find real, verifiable security vulnerabilities'
PERF = b'Find real, verifiable performance bottlenecks'
HERE = os.path.dirname(os.path.abspath(__file__))
def mode(path=''):
    if path.startswith('/m/'): return path.split('/')[2]
    try: return open(os.path.join(HERE, 'mode')).read().strip()
    except Exception: return 'proxy'
class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def _log(self, status, body, routed, m):
        try: model = json.loads(body or b'{}').get('model')
        except Exception: model = None
        rec = {'ts': time.strftime('%Y-%m-%dT%H:%M:%S', time.gmtime()) + '.%03dZ' % (int(time.time()*1000) % 1000), 'mode': m, 'method': self.command,
               'path': self.path, 'status': status, 'bytes': len(body), 'sha256': hashlib.sha256(body).hexdigest()[:16] if body else None,
               'model': model, 'routed': routed, 'security_marker': SEC in body, 'performance_marker': PERF in body}
        with open(LOG, 'a') as f: f.write(json.dumps(rec) + '\n')
    def _send(self, status, data, ctype='application/json'):
        self.send_response(status); self.send_header('Content-Type', ctype); self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)
    def do_GET(self):
        if self.path.rstrip('/').endswith('/models'):
            self._log(200, b'', 'local', mode(self.path)); return self._send(200, json.dumps({'object': 'list', 'data': [{'id': 'opencode_go/deepseek-v4.1-flash', 'object': 'model'}]}).encode())
        self._log(404, b'', 'local', mode(self.path)); self._send(404, b'{}')
    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0); body = self.rfile.read(n) if n else b''
        m = mode(self.path)
        q = (m == 'all402') or (m in ('sec', 'secperf') and SEC in body) or (m == 'secperf' and PERF in body)
        if q:
            self._log(402, body, 'stub-402', m)
            return self._send(402, json.dumps({'error': {'message': 'Insufficient balance', 'type': 'insufficient_quota', 'code': 'insufficient_balance'}}).encode())
        if m == 'all405':
            self._log(405, body, 'stub-405', m)
            return self._send(405, json.dumps({'error': {'message': 'Method Not Allowed'}}).encode())
        sub = self.path.split('/v1', 1)[1] if '/v1' in self.path else self.path
        req = urllib.request.Request(UP + sub, data=body, method='POST', headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY, 'Accept': self.headers.get('Accept', 'application/json')})
        for k in ('x-opencode-session',):
            if self.headers.get(k): req.add_header(k, self.headers.get(k))
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                data = r.read(); st = r.status; ct = r.headers.get('Content-Type', 'application/json')
        except urllib.error.HTTPError as e:
            data = e.read(); st = e.code; ct = e.headers.get('Content-Type', 'application/json')
        except Exception as e:
            data = json.dumps({'error': {'message': 'upstream error'}}).encode(); st = 502; ct = 'application/json'
        self._log(st, body, 'litellm', m); self._send(st, data, ct)
    def log_message(self, *a): pass
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
