// Differential fuzz: random inline-assignment forms, judged by real bash 5.2 (ubuntu:24.04).
const fs = require('fs');
const { execFileSync } = require('child_process');
const seed = Number(process.argv[2]); const N = Number(process.argv[3] || 3500);
let s = seed >>> 0; const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const M = 'abc123';
const words = () => { const n = 1 + Math.floor(rnd() * 3); const w = []; for (let i = 0; i < n; i++) w.push(pick(['a', 'b', 'q', 'x1', M, M, '-', 'z.y'])); return w; };
const text = (sep = ' ') => words().join(rnd() < 0.7 ? sep : '');
function piece(depth, ctx) {
  const kinds = depth >= 3 ? ['bare', 'sq', 'dq'] : ['bare', 'dq', 'sq', 'ansi', 'locale', 'cmd', 'bt', 'brace', 'dqcmd', 'dqbrace'];
  const k = pick(kinds);
  switch (k) {
    case 'bare': return pick(['a', M, 'x', 'v1', 'a\\ ' + M, 'p/q']);
    case 'sq': return `'${text()}'`;
    case 'dq': return `"${dqInner(depth + 1)}"`;
    case 'ansi': return `$'${text().replace(/ /g, pick([' ', "\\' ", ' ']))}'`;
    case 'locale': return `$"${text()}"`;
    case 'cmd': return `$(echo ${args(depth + 1)})`;
    case 'bt': return depth >= 2 ? `\`echo ${text()}\`` : `\`echo ${pick([text(), `"${text()}"`, `'${text()}'`])}\``;
    case 'brace': return `\${X:-${word(depth + 1, true)}}`;
    case 'dqcmd': return `"$(echo ${args(depth + 1)})"`;
    case 'dqbrace': return `"\${X:-${pick([text(), `"${text()}"`, `'${text()}'`, piece(depth + 1)])}}"`;
  }
}
function dqInner(depth) { const n = 1 + Math.floor(rnd() * 2); let o = ''; for (let i = 0; i < n; i++) o += (i ? ' ' : '') + (depth >= 3 || rnd() < 0.5 ? text() : pick([`$(echo ${args(depth + 1)})`, `\`echo ${text()}\``, `\${X:-${text()}}`, `\${X:-"${text()}"}`])); return o; }
function args(depth) { const n = 1 + Math.floor(rnd() * 3); const a = []; for (let i = 0; i < n; i++) a.push(rnd() < 0.5 ? text() : piece(depth)); return a.join(' '); }
function word(depth, inBrace) { const n = 1 + Math.floor(rnd() * 3); let o = ''; for (let i = 0; i < n; i++) o += piece(depth); if (inBrace && rnd() < 0.4) o += ' ' + M; return o; }
const forms = [];
for (let i = 0; i < N; i++) {
  const name = pick(['N', 'N', 'N', 'N[0]', 'N[k]']); const op = pick(['=', '=', '+=']);
  const value = word(1, false);
  forms.push({ name, op, value, command: `${name}${op}${value} __p`, valueCheck: `N=${value} __p` });
}
// bash judge: one container, two runs per form
const PRE = `__p(){ echo PROGOK; declare -p N 2>/dev/null; }; `;
const all = forms.flatMap((f) => [f.command, f.valueCheck]);
const input = all.map((c) => Buffer.from(PRE + c).toString('base64')).join('\n') + '\n';
const script = `while IFS= read -r l; do printf '%s' "$l" | base64 -d > /tmp/c.sh; o=$(cd /tmp && timeout 5 bash /tmp/c.sh 2>&1 </dev/null); printf '%s\\n' "$(printf '%s' "$o" | head -c 600 | base64 -w0)"; done`;
const out = execFileSync('docker', ['run', '--rm', '-i', 'ubuntu:24.04', 'bash', '-c', script], { input, maxBuffer: 1 << 28 }).toString().trim().split('\n').map((b) => Buffer.from(b, 'base64').toString());
const sides = ['merge', 'parent', 'm1', 'm2'];
const fns = Object.fromEntries(sides.map((x) => [x, require(`./${x}.js`).__programOf]));
const kept = []; let rejected = 0;
forms.forEach((f, i) => {
  const run = out[2 * i], val = out[2 * i + 1];
  f.bashRuns = /PROGOK/.test(run) && !/syntax error|unexpected EOF|bad substitution/.test(run);
  f.valueHasMarker = /declare -x N="[^\n]*abc123/.test(val) || /declare -- N="[^\n]*abc123/.test(val);
  if (!f.bashRuns || !f.valueHasMarker) { rejected++; return; }
  for (const x of sides) { f[x] = fns[x](f.command); }
  kept.push(f);
});
const summary = { seed, generated: N, kept: kept.length, rejectedByBash: rejected };
for (const x of sides) {
  summary[x] = { leaks: kept.filter((f) => f[x].includes(M)).length, emptyProgram: kept.filter((f) => f[x] === '').length, rightProgram: kept.filter((f) => f[x] === '__p').length, other: kept.filter((f) => f[x] !== '' && f[x] !== '__p' && !f[x].includes(M)).length };
}
const res = { summary, leaking: Object.fromEntries(sides.map((x) => [x, kept.filter((f) => f[x].includes(M)).map((f) => ({ command: f.command, program: f[x] }))])), otherMerge: kept.filter((f) => f.merge !== '' && f.merge !== '__p' && !f.merge.includes(M)).map((f) => ({ command: f.command, program: f.merge })) };
fs.writeFileSync(`results/s4-fuzz-${seed}.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(summary));
console.log('merge leaking sample', res.leaking.merge.slice(0, 12));
console.log('merge other (non-marker word logged) sample', res.otherMerge.slice(0, 12));
