## Replay of stored live strings: accepted run 6b13225ecc65a8cf6c5317f1 vs edited-command run 6b132296cc65a8cf6c531834
textHash before 17869308bf92 now eaa534971237 -> task edited, exact match only (similar:false)

### merge abc37ee2b
- "AC1: Exports the class grades report as CSV" <- "US001: Exports the class grades report as CSV" | -
- "AC2: Includes each student's final average with two decimals" <- "UC002: Includes each student's final average with two decimals" | -
- "AC3: Sorts students by last name" <- "US003: Sorts students by last name" | -
- "AC4: Teachers can download only their own classes' reports" <- "UC004: Teachers can download only their own classes' reports" | ACCEPTED carried
- "O relatório lista as faltas de cada aluno por mês" <- "HU001: O relatório lista as faltas de cada aluno por mês" | -
- "Aluno sem faltas aparece com zero faltas" <- "CT001: Aluno sem faltas aparece com zero faltas" | -
- "O relatório pode ser filtrado por turma" <- "Requisito Funcional 001: O relatório pode ser filtrado por turma" | -
  acceptances lost: 0; unmatched rows: 0

### parent 7b60885fd
- "AC1: Exports the class grades report as CSV" <- NO MATCH | -
- "AC2: Includes each student's final average with two decimals" <- NO MATCH | -
- "AC3: Sorts students by last name" <- NO MATCH | -
- "AC4: Teachers can download only their own classes' reports" <- NO MATCH | -
- "O relatório lista as faltas de cada aluno por mês" <- NO MATCH | -
- "Aluno sem faltas aparece com zero faltas" <- NO MATCH | -
- "O relatório pode ser filtrado por turma" <- NO MATCH | -
  acceptances lost: 1; unmatched rows: 7

### S8 (dispute sameText = requirementKey(a) === requirementKey(b)) on stored strings
merge: true | parent: false

### S9 ("_was missing_" previousState) on stored strings: labelled row missing before, unlabelled row met now
merge: prior state 'missing' -> previousState: 'missing' -> _was missing_
parent: no prior -> no previousState, no note
