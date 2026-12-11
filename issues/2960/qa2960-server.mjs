// git-http-backend CGI bridge. Path prefix picks the behavior:
//   /v2/<repo>    forwards Git-Protocol (server speaks v2)
//   /v0/<repo>    drops Git-Protocol (plain backend, v0)
//   /auth/<repo>  v2, requires `Authorization: token good`
//   /flaky/<repo> v2, the 2nd and later info/refs GET answer 401 (reset with /reset)
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = process.argv[2];
const port = Number(process.argv[3] || 0);
const execPath = execFileSync('git', ['--exec-path']).toString().trim();
let infoRefs = 0;
const log = [];

const srv = createServer((req, res) => {
    const [full, query = ''] = (req.url || '').split('?');
    if (full === '/reset') { infoRefs = 0; log.length = 0; res.end('ok'); return; }
    if (full === '/log') { res.end(JSON.stringify(log)); return; }
    const m = full.match(/^\/(v2|v0|auth|flaky)(\/.*)$/);
    if (!m) { res.writeHead(404); res.end(); return; }
    const [, mode, path] = m;
    log.push(`${req.method} ${mode} ${path} proto=${req.headers['git-protocol'] || '-'}`);
    if (mode === 'auth' && req.headers['authorization'] !== 'token good') {
        res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="x"' }); res.end('unauthorized'); return;
    }
    if (mode === 'flaky' && path.endsWith('/info/refs')) {
        infoRefs += 1;
        if (infoRefs >= 2) { res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="x"' }); res.end('unauthorized'); return; }
    }
    const env = {
        PATH: process.env.PATH,
        GIT_PROJECT_ROOT: root,
        GIT_HTTP_EXPORT_ALL: '1',
        PATH_INFO: path,
        QUERY_STRING: query,
        REQUEST_METHOD: req.method || 'GET',
        CONTENT_TYPE: req.headers['content-type'] || '',
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_CONFIG_GLOBAL: '/dev/null',
        ...(mode !== 'v0' && req.headers['git-protocol'] ? { GIT_PROTOCOL: String(req.headers['git-protocol']), HTTP_GIT_PROTOCOL: String(req.headers['git-protocol']) } : {}),
    };
    const cgi = spawn(join(execPath, 'git-http-backend'), [], { env });
    req.pipe(cgi.stdin);
    let raw = Buffer.alloc(0);
    cgi.stdout.on('data', (c) => { raw = Buffer.concat([raw, c]); });
    cgi.stdout.on('end', () => {
        const sep = raw.indexOf('\r\n\r\n');
        const head = raw.subarray(0, sep).toString();
        let status = 200;
        for (const line of head.split('\r\n')) {
            const i = line.indexOf(':');
            if (i <= 0) continue;
            const k = line.slice(0, i), v = line.slice(i + 1).trim();
            if (k.toLowerCase() === 'status') status = parseInt(v, 10);
            else res.setHeader(k, v);
        }
        res.writeHead(status);
        res.end(raw.subarray(sep + 4));
    });
});
srv.listen(port, '0.0.0.0', () => console.log(`listening ${srv.address().port}`));
