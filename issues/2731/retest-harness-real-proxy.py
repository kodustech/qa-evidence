"""QA #2731 retest (PR #3180) enforcing proxy to the REAL Anthropic API (paid, owner OK, cap $1).
Adds `anthropic-beta: thinking-binding-controls-2026-08-01` and
`thinking.block_binding.prefix_mismatch_behavior: "error"` to every request (so preserved-thinking
enforcement is on regardless of account), adds the key in-process, logs the request shape and usage,
and refuses to forward once the running total reaches the guard. Never logs headers or keys."""
import sys, os, json, time, threading, urllib.request, urllib.error
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
sys.path.insert(0, os.path.expanduser('~/.claude/skills/qa-validator/scripts'))
import qa
DIR = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(DIR, 'real.jsonl'); SPEND = os.path.join(DIR, 'real-spend.json')
GUARD = float(os.environ.get('GUARD_USD', '1.00'))
KEY = qa.env('ANTHROPIC_API_KEY_BENCH_FABLE')
# per MTok: input, cache write 5m (1.25x), cache read (0.1x), output
PRICES = {'claude-haiku-5-5': (0.10, 0.125, 0.01, 0.50), 'claude-opus-5-5': (4.0, 5.0, 0.20, 20.0)}
lock = threading.Lock(); seq = [0]
sys.path.insert(0, DIR)
from stub import text_of, conv_key, sys_of  # noqa


def spent():
    try: return json.load(open(SPEND))['usd']
    except Exception: return 0.0


class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def _send(self, st, data):
        self.send_response(st); self.send_header('content-type', 'application/json'); self.send_header('content-length', str(len(data))); self.end_headers(); self.wfile.write(data)
    def do_GET(self):
        if self.path.startswith('/mark/'):
            with lock: open(LOG, 'a').write(json.dumps({'mark': self.path[6:], 't': round(time.time(), 3)}) + '\n')
            return self._send(200, b'{}')
        self._send(404, b'{}')
    def do_POST(self):
        t0 = time.time(); raw = self.rfile.read(int(self.headers.get('content-length') or 0)); body = json.loads(raw)
        with lock: seq[0] += 1; rid = seq[0]
        msgs = body.get('messages') or []; last = msgs[-1] if msgs else {}
        lt = text_of(last.get('content')) if last.get('role') == 'user' else ''
        n_think = sum(1 for m in msgs if m.get('role') == 'assistant' and isinstance(m.get('content'), list) for b in m['content'] if isinstance(b, dict) and b.get('type') in ('thinking', 'redacted_thinking'))
        th = body.get('thinking') or {}
        sent_thinking = body.get('thinking')
        if th.get('type') in ('adaptive', 'enabled'):
            body['thinking'] = dict(th, block_binding={'prefix_mismatch_behavior': 'error'})
        elif not th and str(body.get('model', '')).startswith(('claude-opus-5-5', 'claude-haiku-5-5')):
            # app sent no thinking param: on Opus 5.5 / Haiku 5.5 omitting it runs adaptive (thinking on by default),
            # so the explicit equivalent is added only to carry block_binding (enforcement forced on)
            body['thinking'] = {'type': 'adaptive', 'block_binding': {'prefix_mismatch_behavior': 'error'}}
        rec = {'id': rid, 't_recv': round(t0, 3), 'conv': conv_key(body), 'model': body.get('model'), 'sys_head': text_of(sys_of(body))[:60].replace('\n', ' '),
               'step': sum(1 for m in msgs if m.get('role') == 'assistant') + 1, 'tools': [t.get('name') for t in body.get('tools') or []],
               'replayed_thinking': n_think, 'thinking_sent_by_app': sent_thinking, 'thinking_param': body.get('thinking'), 'effort': (body.get('output_config') or {}).get('effort'),
               'last_user_note': lt[:200] if 'step' in lt else ''}
        if spent() >= GUARD:
            rec.update(status=529, budget_stop=True)
            with lock: open(LOG, 'a').write(json.dumps(rec) + '\n')
            return self._send(529, json.dumps({'type': 'error', 'error': {'type': 'overloaded_error', 'message': 'qa2731 budget guard'}}).encode())
        beta = [b for b in (self.headers.get('anthropic-beta') or '').split(',') if b.strip()] + ['thinking-binding-controls-2026-08-01']
        req = urllib.request.Request('https://api.anthropic.com/v1/messages', data=json.dumps(body).encode(), method='POST',
                                     headers={'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': self.headers.get('anthropic-version') or '2023-06-01', 'anthropic-beta': ','.join(beta)})
        try:
            with urllib.request.urlopen(req, timeout=600) as r: st, data = r.status, r.read()
        except urllib.error.HTTPError as e: st, data = e.code, e.read()
        except Exception as e: st, data = 502, json.dumps({'type': 'error', 'error': {'type': 'api_error', 'message': 'proxy: ' + type(e).__name__}}).encode()
        rec['status'] = st
        try:
            out = json.loads(data)
            if st == 200:
                u = out.get('usage') or {}
                rec['usage'] = {k: u.get(k) for k in ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens')}
                rec['resp_types'] = [c.get('type') for c in out.get('content') or []]
                rec['resp_tool_uses'] = [c.get('name') for c in out.get('content') or [] if c.get('type') == 'tool_use']
                rec['stop_reason'] = out.get('stop_reason')
                p = PRICES.get(body.get('model'))
                if p:
                    usd = ((u.get('input_tokens') or 0) * p[0] + (u.get('cache_creation_input_tokens') or 0) * p[1] + (u.get('cache_read_input_tokens') or 0) * p[2] + (u.get('output_tokens') or 0) * p[3]) / 1e6
                    with lock:
                        tot = spent() + usd; json.dump({'usd': tot}, open(SPEND, 'w'))
                    rec['usd'] = round(usd, 5); rec['usd_total'] = round(tot, 5)
            else:
                rec['error'] = (out.get('error') or {}).get('message', '')[:500]
        except Exception as e:
            rec['parse_error'] = type(e).__name__
        rec['t_done'] = round(time.time(), 3)
        with lock: open(LOG, 'a').write(json.dumps(rec) + '\n')
        self._send(st, data)


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8733), H).serve_forever()
