const { execFileSync } = require('child_process');
const fs = require('fs');
const CMDS = [
  'API_TOKEN=abc123 seq 1 3', 'env -i TOKEN=abc123 seq 1 3', 'TOKEN="abc123 x" seq 1 3', "TOKEN='abc123 x' seq 1 3",
  'TOKEN=abc123\\ x seq 1 3', 'A=1 B=abc123 seq 1 3', 'API_TOKEN+=abc123 seq 1 3', 'ARR[0]=abc123 seq 1 3',
  'TOKEN=$(echo abc123) seq 1 3', 'TOKEN=`echo abc123` seq 1 3', 'env -u FOO TOKEN=abc123 seq 1 3', 'env -- TOKEN=abc123 seq 1 3',
  'env -S "TOKEN=abc123 seq 1 3"', 'env -C / TOKEN=abc123 seq 1 3', 'TOKEN=abc123;seq 1 3', 'export API_TOKEN=abc123; seq 1 3',
  'TOKEN=abc123\nseq 1 3', '(API_TOKEN=abc123 seq 1 3)', 'TOKEN="abc123 seq 1 3', 'time API_TOKEN=abc123 seq 1 3',
  'API_TOKEN=abc123', 'declare API_TOKEN=abc123; seq 1 3', 'TOKEN=abc123 command seq 1 3', 'sudo API_TOKEN=abc123 seq 1 3',
];
const out = { rows: [] };
const sides = process.argv.slice(2);
const fns = Object.fromEntries(sides.map((s) => [s, require(`./${s}.js`).__programOf]));
for (const c of CMDS) {
  let bash; try { bash = execFileSync('/bin/bash', ['-c', c], { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim().split('\n').join(' ').slice(0, 30); } catch (e) { bash = 'ERR ' + String(e.stderr || '').trim().slice(0, 40); }
  const row = { command: c, bashStdout: bash };
  for (const s of sides) { const p = fns[s](c); row[s] = p; row[s + 'Leaks'] = p.includes('abc123'); }
  out.rows.push(row);
}
out.leaks = Object.fromEntries(sides.map((s) => [s, out.rows.filter((r) => r[s + 'Leaks']).map((r) => r.command)]));
fs.writeFileSync('results/s35-matrix.json', JSON.stringify(out, null, 1));
for (const r of out.rows) console.log(JSON.stringify(r.command).padEnd(40), '|', r.bashStdout.padEnd(14), '|', sides.map((s) => `${s}=${JSON.stringify(r[s])}`).join('  '));
console.log('LEAKS', JSON.stringify(out.leaks, null, 1));
