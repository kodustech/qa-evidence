"""QA #2731 (retest of PR #3180) enforcing Anthropic Messages stub.

- POST /v1/messages: logs the request shape (tool names, replayed thinking blocks, last user note),
  enforces preserved-thinking binding the way Anthropic documents it (each thinking block is bound to
  system + tools + every message before it; a later request that changes any of them gets the 400),
  then forwards to LiteLLM /v1/messages with model rewritten to DeepSeek (thinking stripped, the
  LiteLLM key added in-process), and adds a signed thinking block to every response.
- GET /v1/models: a static list.
Never logs headers or keys. The key the app sends is fake and is ignored.
"""
import sys, os, json, time, hashlib, threading, urllib.request, urllib.error
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
sys.path.insert(0, os.path.expanduser('~/.claude/skills/qa-validator/scripts'))
DIR = os.path.dirname(os.path.abspath(__file__))
LOG = os.environ.get('STUB_LOG') or os.path.join(DIR, 'requests.jsonl')
UPSTREAM_MODEL = 'opencode_go/deepseek-v4.1-flash'
UP = KEY = None
if os.environ.get('STUB_OFFLINE') != '1':
    import qa
    UP = qa.env('LITE_LLM_URL').rstrip('/') + '/v1'
    KEY = qa.env('LITE_LLM_KEY')
lock = threading.Lock()
seq = [0]


def strip_cc(o):
    if isinstance(o, dict):
        return {k: strip_cc(v) for k, v in o.items() if k != 'cache_control'}
    if isinstance(o, list):
        return [strip_cc(x) for x in o]
    return o


def h(o):
    return hashlib.sha256(json.dumps(strip_cc(o), sort_keys=True, separators=(',', ':')).encode()).hexdigest()[:16]


def sys_of(body):
    s = body.get('system')
    if isinstance(s, str):
        return [{'type': 'text', 'text': s}]
    return s or []


def text_of(c):
    if isinstance(c, str):
        return c
    if isinstance(c, list):
        return ''.join(p.get('text', '') for p in c if isinstance(p, dict) and p.get('type') == 'text')
    return ''


def sig_for(body, n_prefix):
    msgs = body.get('messages') or []
    return 'qa2731stub.' + '.'.join([h(sys_of(body)), h(body.get('tools') or []), h(msgs[:n_prefix])])


ERR_TAIL = ' Remove the block, or set `thinking.block_binding.prefix_mismatch_behavior` to "drop_block". That setting requires the `thinking-binding-controls-2026-08-01` value in the `anthropic-beta` header.'


def check(body):
    """Returns (error_message or None, replayed_count)."""
    msgs = body.get('messages') or []
    n = 0
    for i, m in enumerate(msgs):
        if m.get('role') != 'assistant' or not isinstance(m.get('content'), list):
            continue
        for j, b in enumerate(m['content']):
            if not isinstance(b, dict) or b.get('type') not in ('thinking', 'redacted_thinking'):
                continue
            n += 1
            sig = b.get('signature') or ''
            if not sig.startswith('qa2731stub.'):
                continue
            want = sig.split('.')[1:]
            got = sig_for(body, i).split('.')[1:]
            if want == got:
                continue
            what = []
            if want[0] != got[0]: what.append('The `system` prompt differs from the one this block was created with.')
            if want[1] != got[1]: what.append('The `tools` list differs from the one this block was created with.')
            if want[2] != got[2]: what.append('The messages before this block differ from the ones this block was created with.')
            return (f'messages.{i}.content.{j}: Invalid `signature` in `thinking` block. The block is bound to a different conversation.' + ERR_TAIL + ' ' + ' '.join(what)), n
    return None, n


def upstream_body(body):
    b = json.loads(json.dumps(body))
    b['model'] = UPSTREAM_MODEL
    b.pop('output_config', None); b.pop('context_management', None)
    b['thinking'] = {'type': 'disabled'}
    for m in b.get('messages') or []:
        if isinstance(m.get('content'), list):
            m['content'] = [x for x in m['content'] if not (isinstance(x, dict) and x.get('type') in ('thinking', 'redacted_thinking'))]
            if not m['content']:
                m['content'] = [{'type': 'text', 'text': '.'}]
    return b


def conv_key(body):
    msgs = body.get('messages') or []
    first = msgs[0] if msgs else {}
    return h([sys_of(body), first])[:10]


class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *a):
        pass

    def _send(self, st, obj):
        data = json.dumps(obj).encode() if not isinstance(obj, bytes) else obj
        self.send_response(st); self.send_header('content-type', 'application/json'); self.send_header('content-length', str(len(data))); self.end_headers(); self.wfile.write(data)

    def do_GET(self):
        if self.path.startswith('/mark/'):
            with lock:
                open(LOG, 'a').write(json.dumps({'mark': self.path[6:], 't': round(time.time(), 3)}) + '\n')
            return self._send(200, {'ok': True})
        if '/models' in self.path:
            return self._send(200, {'data': [{'type': 'model', 'id': x, 'display_name': x, 'created_at': '2026-11-01T00:00:00Z'} for x in ('claude-opus-5-5', 'claude-haiku-5-5', UPSTREAM_MODEL)], 'has_more': False, 'first_id': 'claude-opus-5-5', 'last_id': UPSTREAM_MODEL})
        self._send(404, {'error': 'nope'})

    def do_POST(self):
        if 'chat/completions' in self.path:
            return self.do_openai()
        t0 = time.time()
        raw = self.rfile.read(int(self.headers.get('content-length') or 0))
        try:
            body = json.loads(raw)
        except Exception:
            body = {}
        with lock:
            seq[0] += 1; rid = seq[0]
        msgs = body.get('messages') or []
        last = msgs[-1] if msgs else {}
        last_txt = text_of(last.get('content')) if last.get('role') == 'user' else ''
        notes = [text_of(m.get('content'))[:220] for m in msgs if m.get('role') == 'user' and 'You are on step' in text_of(m.get('content'))]
        rec = {'id': rid, 't_recv': round(t0, 3), 'path': self.path, 'conv': conv_key(body), 'model': body.get('model'),
               'sys_head': text_of(sys_of(body))[:70].replace('\n', ' '), 'first_user_head': text_of(msgs[0].get('content'))[:90].replace('\n', ' ') if msgs else '',
               'n_msgs': len(msgs), 'step': sum(1 for m in msgs if m.get('role') == 'assistant') + 1,
               'tools': [t.get('name') for t in body.get('tools') or []], 'tool_choice': body.get('tool_choice'),
               'thinking_param': body.get('thinking'), 'effort': (body.get('output_config') or {}).get('effort'),
               'beta': self.headers.get('anthropic-beta'), 'last_user_note': last_txt[:220] if ('step' in last_txt or len(last_txt) < 220) else last_txt[:80],
               'step_notes_in_history': notes}
        claude = str(body.get('model') or '').startswith('claude-')
        rec['enforced'] = claude
        err, n_think = check(body) if claude else (None, sum(1 for m in msgs if m.get('role') == 'assistant' and isinstance(m.get('content'), list) for b in m['content'] if isinstance(b, dict) and b.get('type') in ('thinking', 'redacted_thinking')))
        rec['replayed_thinking'] = n_think
        if err:
            rec.update(status=400, error=err, t_done=round(time.time(), 3))
            with lock:
                open(LOG, 'a').write(json.dumps(rec) + '\n')
            return self._send(400, {'type': 'error', 'error': {'type': 'invalid_request_error', 'message': err}, 'request_id': f'req_qa2731_{rid}'})
        req = urllib.request.Request(UP + '/messages', data=json.dumps(upstream_body(body)).encode(), method='POST',
                                     headers={'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01'})
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                st, data = r.status, r.read()
        except urllib.error.HTTPError as e:
            st, data = e.code, e.read()
        except Exception as e:
            st, data = 502, json.dumps({'type': 'error', 'error': {'type': 'api_error', 'message': 'stub upstream error: ' + type(e).__name__}}).encode()
        rec['status'] = st
        if st == 200:
            try:
                out = json.loads(data)
                content = [c for c in out.get('content') or [] if c.get('type') not in ('thinking', 'redacted_thinking')]
                sig = sig_for(body, len(msgs))
                out['content'] = ([{'type': 'thinking', 'thinking': 'Stub thinking for QA #2731.', 'signature': sig}] if claude else []) + content
                out['model'] = body.get('model')
                rec['resp_tool_uses'] = [c.get('name') for c in content if c.get('type') == 'tool_use']
                rec['resp_text_len'] = sum(len(c.get('text', '')) for c in content if c.get('type') == 'text')
                rec['stop_reason'] = out.get('stop_reason'); rec['usage'] = {k: (out.get('usage') or {}).get(k) for k in ('input_tokens', 'output_tokens')}
                data = json.dumps(out).encode()
            except Exception as e:
                rec['resp_parse_error'] = type(e).__name__
        else:
            rec['upstream_error'] = data[:300].decode('utf8', 'replace')
        rec['t_done'] = round(time.time(), 3)
        with lock:
            open(LOG, 'a').write(json.dumps(rec) + '\n')
        self._send(st, data)


    def do_openai(self):
        t0 = time.time()
        raw = self.rfile.read(int(self.headers.get('content-length') or 0))
        body = json.loads(raw)
        with lock:
            seq[0] += 1; rid = seq[0]
        msgs = body.get('messages') or []
        sysm = [m for m in msgs if m.get('role') == 'system']
        first_user = next((m for m in msgs if m.get('role') == 'user'), {})
        last = msgs[-1] if msgs else {}
        last_txt = text_of(last.get('content')) if last.get('role') == 'user' else ''
        asst = [m for m in msgs if m.get('role') == 'assistant']
        rec = {'id': rid, 't_recv': round(t0, 3), 'path': self.path, 'proto': 'openai', 'conv': h([sysm[:1], first_user])[:10], 'model': body.get('model'),
               'step': len(asst) + 1, 'tools': [((t.get('function') or {}).get('name')) for t in body.get('tools') or []], 'tool_choice': body.get('tool_choice'),
               'reasoning_effort': body.get('reasoning_effort'), 'thinking_param': body.get('thinking'),
               'asst_with_reasoning_content': sum(1 for m in asst if m.get('reasoning_content') or m.get('reasoning')),
               'asst_with_signature': sum(1 for m in asst if 'signature' in json.dumps(m)),
               'last_user_note': last_txt[:220] if ('step' in last_txt or len(last_txt) < 220) else last_txt[:80], 'enforced': False}
        b = dict(body); b['model'] = UPSTREAM_MODEL; b.pop('thinking', None)
        req = urllib.request.Request(UP + '/chat/completions', data=json.dumps(b).encode(), method='POST',
                                     headers={'content-type': 'application/json', 'authorization': 'Bearer ' + KEY})
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                st, data = r.status, r.read()
        except urllib.error.HTTPError as e:
            st, data = e.code, e.read()
        except Exception as e:
            st, data = 502, json.dumps({'error': {'message': 'stub upstream error: ' + type(e).__name__}}).encode()
        rec['status'] = st
        if st == 200 and not body.get('stream'):
            try:
                out = json.loads(data); out['model'] = body.get('model')
                msg = (out.get('choices') or [{}])[0].get('message') or {}
                rec['resp_tool_uses'] = [((c.get('function') or {}).get('name')) for c in msg.get('tool_calls') or []]
                data = json.dumps(out).encode()
            except Exception as e:
                rec['resp_parse_error'] = type(e).__name__
        elif st != 200:
            rec['upstream_error'] = data[:300].decode('utf8', 'replace')
        rec['t_done'] = round(time.time(), 3)
        with lock:
            open(LOG, 'a').write(json.dumps(rec) + '\n')
        self._send(st, data)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8731
    ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
