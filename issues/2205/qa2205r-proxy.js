// QA #2205 recording proxy: forwards /v1/* to LiteLLM adding the real key locally; logs per request
// the provider's usage.prompt_tokens / completion_tokens, o200k count of messages+tools, max_tokens, agent hint.
const http = require('http'); const https = require('https'); const fs = require('fs');
const { getEncoding } = require('js-tiktoken');
const enc = getEncoding('o200k_base');
const UP = new URL(process.env.UPSTREAM); const KEY = process.env.UPKEY; delete process.env.UPKEY;
const LOG = process.env.PLOG; let seq = 0;
const text = (c) => typeof c === 'string' ? c : Array.isArray(c) ? c.map(p => p.text || p.content || '').join('') : c == null ? '' : JSON.stringify(c);
function usageOf(buf, stream) {
  const s = buf.toString();
  try {
    if (!stream) { const j = JSON.parse(s); return j.usage || null; }
    let u = null; for (const line of s.split('\n')) { if (!line.startsWith('data:')) continue; const d = line.slice(5).trim(); if (d === '[DONE]') continue; try { const j = JSON.parse(d); if (j.usage) u = j.usage; } catch {} }
    return u;
  } catch { return null; }
}
http.createServer((req, res) => {
  const chunks = []; req.on('data', d => chunks.push(d)); req.on('end', () => {
    let body = Buffer.concat(chunks); const id = ++seq; const t0 = Date.now();
    let tag = null; const mm = req.url.match(/^\/(gh|gl)(\/.*)$/); if (mm) { tag = mm[1]; req.url = mm[2]; }
    let e = { id, tag, t: new Date().toISOString(), method: req.method, path: req.url };
    if (req.method === 'POST' && body.length) {
      try {
        const j = JSON.parse(body.toString()); const msgs = j.messages || [];
        const sys = msgs.filter(m => m.role === 'system').map(m => text(m.content)).join('\n');
        const firstUser = msgs.find(m => m.role === 'user');
        e = { ...e, model: j.model, stream: !!j.stream, max_tokens: j.max_tokens ?? j.max_completion_tokens ?? null, reasoning_effort: j.reasoning_effort ?? null,
          n_messages: msgs.length, n_tools: (j.tools || []).length,
          o200k_messages: enc.encode(msgs.map(m => text(m.content) + (m.tool_calls ? JSON.stringify(m.tool_calls) : '')).join('\n')).length,
          o200k_tools: enc.encode(JSON.stringify(j.tools || [])).length,
          system_head: sys.slice(0, 160), first_user_head: firstUser ? text(firstUser.content).slice(0, 120) : null };
      } catch (err) { e.parseError = String(err).slice(0, 100); }
    }
    const opts = { method: req.method, hostname: UP.hostname, port: UP.port || 443, path: UP.pathname.replace(/\/$/, '') + req.url,
      headers: { 'content-type': req.headers['content-type'] || 'application/json', authorization: 'Bearer ' + KEY, 'content-length': body.length, accept: req.headers['accept'] || '*/*' } };
    for (const h of Object.keys(req.headers)) if (/^x-/i.test(h)) opts.headers[h] = req.headers[h];
    const up = https.request(opts, (ur) => { e.status = ur.statusCode; const hh = { ...ur.headers }; delete hh['content-length']; res.writeHead(ur.statusCode, hh);
      const rc = []; ur.on('data', d => { rc.push(d); res.write(d); });
      ur.on('end', () => { res.end(); const u = usageOf(Buffer.concat(rc), e.stream); if (u) { e.prompt_tokens = u.prompt_tokens; e.completion_tokens = u.completion_tokens; e.cached = u.prompt_tokens_details?.cached_tokens; }
        if (e.status >= 400) e.err_body = Buffer.concat(rc).toString().slice(0, 300); e.ms = Date.now() - t0; fs.appendFileSync(LOG, JSON.stringify(e) + '\n'); }); });
    up.on('error', (er) => { e.status = 'upstream_error'; e.err = String(er).slice(0, 100); fs.appendFileSync(LOG, JSON.stringify(e) + '\n'); res.writeHead(502); res.end(); });
    up.end(body);
  });
}).listen(8788, '127.0.0.1', () => console.log('proxy on 8788'));
