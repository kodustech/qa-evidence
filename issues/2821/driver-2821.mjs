const m = await import('./carry-merge.ts'), p = await import('./carry-parent.ts');
const out = [];
const log = (s='') => { out.push(s); };
const fmt = (x) => JSON.stringify(x);
const both = (fn) => [fn(m), fn(p)];
function row(label, fn) { const [a,b] = both(fn); log(`| ${label} | ${fmt(a)} | ${fmt(b)} | ${fmt(a)===fmt(b)?'same':'DIFF'} |`); return [a,b]; }
const hdr = (t) => { log(''); log(`### ${t}`); log(''); log('| input | merge (abc37ee2b) | parent (7b60885fd) | |'); log('|---|---|---|---|'); };

hdr('Sanity: RF001 must strip on both');
row('RF001: X vs X matchPrevious', (x)=>x.matchPrevious(['X does Y'],['RF001: X does Y'],{similar:false}));

hdr('S1: withoutLabel / requirementKey / exact matchPrevious');
const T = 'Exports the report as CSV';
for (const l of ['US-001:','UC-001:','HU-001:','CT001:','Requisito Funcional 001:','requisito funcional 2 -','US1:','UC 2:','REQUISITO FUNCIONAL 001:','- [ ] US-001:','**HU-001:**']) {
  const s = `${l} ${T}`;
  row(`key("${s}")`, (x)=>x.requirementKey(s));
  row(`match([X],[${l} X],exact)`, (x)=>x.matchPrevious([T],[s],{similar:false}));
  row(`match([${l} X],[X],exact)`, (x)=>x.matchPrevious([s],[T],{similar:false}));
}

hdr('S2: similar path (task unchanged), reworded tail');
const A='Exports the class grades report as CSV', A2='Exports the class grades report as a CSV file';
for (const l of ['US-001:','UC-001:','HU-001:','CT001:','Requisito Funcional 001:']) {
  row(`signs("${l} ${A}")`, (x)=>x.signs(`${l} ${A}`));
  row(`similar([A],[${l} A])`, (x)=>x.matchPrevious([A],[`${l} ${A}`],{similar:true}));
  row(`similar([A reworded],[${l} A])`, (x)=>x.matchPrevious([A2],[`${l} ${A}`],{similar:true}));
}

hdr('S3: old labels + controls');
for (const s of ['AC1: X done','AC-1: X done','AC 3: X done','RF001: X done','RF100: X done','Critério de aceite 1: X done','Cenário 2: X done','Requisito 4. X done','1. X done','2) X done','001. X done','[R3] X done',
  '10 items per page','100. Users','AC 220 volts input','US 110 volts outlet','CT 64 slices per scan','US-101 Highway must be shown','UC Berkeley campus list','us 2 teachers can edit','US 2: teachers can edit','ct scanner must work','Usuário 1: pode exportar','Huge files are rejected','Use case listing']) {
  row(`withoutLabel("${s}")`, (x)=>x.withoutLabel(s));
}

hdr('S4: US-1 / US-2 collision (Kody review on #2839)');
row('key(US-1 route is shown on the map)', (x)=>x.requirementKey('US-1 route is shown on the map'));
row('key(US-2 route is shown on the map)', (x)=>x.requirementKey('US-2 route is shown on the map'));
row('match swapped exact', (x)=>x.matchPrevious(['US-2 route is shown on the map','US-1 route is shown on the map'],['US-1 route is shown on the map','US-2 route is shown on the map'],{similar:false}));
row('key(CT2 scanner is calibrated)', (x)=>x.requirementKey('CT2 scanner is calibrated'));
row('match CT2 vs CT3 scanner exact', (x)=>x.matchPrevious(['CT3 scanner is calibrated'],['CT2 scanner is calibrated'],{similar:false}));
row('control AC1 vs AC2 same text (pre-existing)', (x)=>x.matchPrevious(['AC2: X done'],['AC1: X done'],{similar:false}));

hdr('S5: ReDoS timing (ms)');
const N=100000;
for (const [name,s] of [['Requisito+spaces+x','Requisito'+' '.repeat(N)+'x'],['requisito+spaces+funcionalx','requisito'+' '.repeat(N)+'funcionalx'],['US+spaces+-x','US'+' '.repeat(N)+'-x'],['spaces+requisito funcional',' '.repeat(N)+'requisito funcional'],['requisito funcional+spaces+1x','requisito funcional'+' '.repeat(N)+'1x'],['US-'+'spaces','US-'+' '.repeat(N)+'1'+' '.repeat(N)+'x']]) {
  const t = (x)=>{ const a=performance.now(); for(let i=0;i<5;i++) x.withoutLabel(s); return +((performance.now()-a)/5).toFixed(2); };
  row(name, t);
}

hdr('S12: forms outside the PR scope');
for (const s of ['1. US-001: X done','User Story 1: X done','História de Usuário 1: X done','Caso de Uso 1: X done','Caso de Teste 1: X done','TC-001: X done','Requisito Não Funcional 001: X done','RF-001 – X done','HU‑001: X done','US-001 - X done','UC-001 – X done','US 001: X done','UC01 X done','HU 1 X done']) {
  row(`withoutLabel("${s}")`, (x)=>x.withoutLabel(s));
}
console.log(out.join('\n'));
if (process.argv[2]) {
  const extra = await import(process.argv[2]); await extra.default(m,p,log=>console.log(log));
}
