const fs = require('fs');
const { runBash } = require('./bashrun');
const spec = fs.readFileSync('<kodus-ai checkout>/libs/sandbox/infrastructure/providers/e2b-sandbox.service.spec.ts', 'utf8');
const m = spec.match(/it\.each<\[string, string\]>\((\[[\s\S]*?\n\s*\])\)\('logs no value of/);
const specRows = eval(m[1]).map(([c, p]) => ({ src: 'spec', command: c, specProgram: p }));
const big = 'x'.repeat(200 * 1024);
const probes = [
  'TOKEN=x\rabc123 seq', 'TOKEN=x abc123 seq', 'TOKEN=$(case a in a) abc123;; esac) seq', 'TOKEN=$(case a in a) echo abc123;; esac) seq',
  'TOKEN=$(echo "$(echo "a abc123 b")") seq', 'TOKEN=$(a $(b $(c abc123 d))) seq', 'TOKEN=$"a abc123 b" seq', 'TOKEN=$((1 + abc123)) seq',
  'TOKEN=x\\ abc123 seq', 'A[$(echo "1 abc123")]=v seq', 'TOKEN=a"b abc123 c"d seq', 'env -u FOO -C / TOKEN="a abc123 b" seq',
  'env --unset=FOO TOKEN=abc123 seq', `TOKEN=abc123 cat <<'EOF'\n${big}\nEOF`, `TOKEN="a abc123 b" seq <<'EOF'\n${big}\nEOF`,
].map((c) => ({ src: 'plan-probe', command: c }));
// X1: executor probes (nested constructs the parser closes early)
const extra = [
  'TOKEN="${X:-"a abc123 b"}" seq', 'TOKEN="${X:-"a abc123"} b" seq', 'API_TOKEN="${API_TOKEN:-"sk live abc123"}" seq',
  'TOKEN=${X:-$(echo a } abc123)} seq', 'TOKEN=${X:-`echo a } abc123 b`} seq', 'TOKEN=$(echo a\\) abc123) seq',
  'TOKEN=$(echo a \\( abc123) seq', 'TOKEN="$(echo a\\) abc123)" seq', 'TOKEN=${X:-a\\} abc123} seq', "TOKEN=${X:-'a } abc123'} seq",
  'TOKEN=$(echo $( (echo a abc123) )) seq', 'TOKEN="${X:-$(echo "a abc123")}" seq', 'TOKEN="${X:-a abc123}" seq',
  'TOKEN=$(printf "%s" "${X:-a abc123}") seq', 'TOKEN=$(cat <<<"a abc123") seq', 'TOKEN=$( # c\necho a abc123) seq',
  'TOKEN=$(echo a # ) abc123\n) seq', 'TOKEN=$(echo `echo a ) abc123`) seq', 'TOKEN="`echo a\\` abc123`" seq',
  'TOKEN="$(echo \'a ) abc123\')" seq', "TOKEN=\"$(echo 'a \" abc123')\" seq", 'TOKEN=${X:-${Y:-"a abc123 b"}} seq',
  'TOKEN="${X:-${Y:-a abc123}}" seq', 'TOKEN="${X:-\'a abc123\'}" seq', 'TOKEN="${X/a/"b abc123"}" seq',
  'TOKEN=$(echo "a abc123" # x\n) seq', 'TOKEN=$\'a\\x20abc123\' seq', 'TOKEN=abc123\tseq', 'TOKEN=$(echo a\tabc123) seq',
  'TOKEN=${X:-a\tabc123} seq',
].map((c) => ({ src: 'X1', command: c }));
const rows = [...specRows, ...probes, ...extra];
const sides = ['merge', 'parent', 'm1', 'm2'];
const fns = Object.fromEntries(sides.map((s) => [s, require(`./${s}.js`).__programOf]));
const bash = runBash(rows.map((r) => r.command));
rows.forEach((r, i) => {
  const b = bash[i];
  r.bashRunsProgram = /PROGOK/.test(b.out) || /^1\n2\n3/.test(b.out);
  r.bashValueHasMarker = /(TOKEN|API_TOKEN|ARR|A|B|N)=.*abc123/.test(b.out.replace(/declare -[a-zA-Z]+ /g, ''));
  r.bashOut = b.out.length > 300 ? b.out.slice(0, 300) + '…' : b.out;
  for (const s of sides) { const t0 = process.hrtime.bigint(); r[s] = fns[s](r.command); r[s + 'Ms'] = Number(process.hrtime.bigint() - t0) / 1e6; r[s + 'Leaks'] = r[s].includes('abc123'); }
  if (r.specProgram !== undefined) r.specMatches = r.merge === r.specProgram;
  if (r.command.length > 1000) r.command = r.command.slice(0, 60) + `…(${r.command.length} chars)`;
});
const leaks = Object.fromEntries(sides.map((s) => [s, rows.filter((r) => r[s + 'Leaks']).map((r) => ({ command: r.command, program: r[s], bashRunsProgram: r.bashRunsProgram, bashValueHasMarker: r.bashValueHasMarker }))]));
const out = { bash: 'ubuntu:24.04 GNU bash 5.2.21', counts: { spec: specRows.length, probes: probes.length, x1: extra.length }, leaks, rows };
fs.writeFileSync('results/s3-matrix.json', JSON.stringify(out, null, 1));
for (const r of rows) console.log(r.src.padEnd(10), JSON.stringify(r.command).slice(0, 52).padEnd(52), r.bashRunsProgram ? 'RUN' : '---', r.bashValueHasMarker ? 'VAL' : '   ', sides.map((s) => `${s}=${JSON.stringify(r[s])}${r[s + 'Leaks'] ? '!!' : ''}`).join(' '), r.specMatches === false ? 'SPEC-MISMATCH' : '');
console.log('LEAK COUNTS', Object.fromEntries(sides.map((s) => [s, leaks[s].length])));
console.log('MERGE LEAKS', JSON.stringify(leaks.merge, null, 1));
