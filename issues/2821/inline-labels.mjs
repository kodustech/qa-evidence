const m = await import('./carry-merge.ts'), p = await import('./carry-parent.ts');
const keyRe = /(?<![A-Za-z0-9_])([A-Za-z][A-Za-z0-9_]*)-(\d+)(?![A-Za-z0-9_])/;
for (const s of ['US001: Exports the class grades report as CSV','UC004: Teachers can download only their own classes\' reports','HU001: O relatório lista as faltas de cada aluno por mês','CT001: Aluno sem faltas aparece com zero faltas','Requisito Funcional 001: O relatório pode ser filtrado por turma','AC4: Teachers can download only their own classes\' reports'])
  console.log(JSON.stringify(s), '| merge:', JSON.stringify(m.requirementKey(s)), '| parent:', JSON.stringify(p.requirementKey(s)), '| reads as task key:', keyRe.test(s));
