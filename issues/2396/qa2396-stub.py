# Fake git host for #2396 link-error scenarios. Mode = first path segment.
import json, time, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
LOG = sys.argv[2]
class H(BaseHTTPRequestHandler):
    def _send(self, code, body, headers=None):
        b = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header('content-type', 'application/json')
        for k, v in (headers or {}).items(): self.send_header(k, v)
        self.send_header('content-length', str(len(b)))
        self.end_headers(); self.wfile.write(b)
    def handle_req(self):
        parts = self.path.split('?')[0].strip('/').split('/')
        mode, rest = parts[0], '/' + '/'.join(parts[1:])
        with open(LOG, 'a') as f:
            f.write(json.dumps({'t': time.strftime('%H:%M:%S'), 'm': self.command, 'mode': mode, 'path': rest, 'hasAuth': bool(self.headers.get('authorization'))}) + '\n')
        if mode == 'gh-orgsnull':
            if rest.endswith('/user'): return self._send(200, {'login': 'stub-user', 'id': 1, 'type': 'User'})
            if rest.endswith('/user/orgs'): return self._send(200, b'null')
        if mode in ('gh-401', 'gl-401', 'fj-401'): return self._send(401, {'message': 'Bad credentials'})
        if mode in ('gh-404', 'gl-404', 'fj-404'): return self._send(404, {'message': 'Not Found'})
        if mode in ('gh-403', 'gl-403'): return self._send(403, {'message': 'Forbidden'})
        if mode == 'gh-ratelimit':
            return self._send(403, {'message': 'API rate limit exceeded for user.'}, {'x-ratelimit-remaining': '0', 'x-ratelimit-limit': '5000', 'x-ratelimit-reset': str(int(time.time()) + 2)})
        if mode in ('gh-500', 'gl-500', 'fj-500'): return self._send(500, {'message': 'Internal stub error'})
        return self._send(404, {'message': 'stub: unknown route'})
    do_GET = do_POST = do_PUT = do_PATCH = handle_req
    def log_message(self, *a): pass
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
