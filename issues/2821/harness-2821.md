# #2821 local harness: carry-over.ts at merge abc37ee2b vs first parent 7b60885fd

Pure functions (matchPrevious, signs, withoutLabel, requirementKey and helpers) extracted with `git show <sha>:libs/agents/business-validation/carry-over.ts | sed` and run on Node 25 (native TS stripping). Driver: driver-2821.mjs. 'DIFF' = merge and parent disagree. matchPrevious returns, per current requirement, the index of the earlier one (null = no match).

### Sanity: RF001 must strip on both

| input | merge (abc37ee2b) | parent (7b60885fd) | |
|---|---|---|---|
| RF001: X vs X matchPrevious | [0] | [0] | same |

### S1: withoutLabel / requirementKey / exact matchPrevious

| input | merge (abc37ee2b) | parent (7b60885fd) | |
|---|---|---|---|
| key("US-001: Exports the report as CSV") | "exports the report as csv" | "us-001: exports the report as csv" | DIFF |
| match([X],[US-001: X],exact) | [0] | [null] | DIFF |
| match([US-001: X],[X],exact) | [0] | [null] | DIFF |
| key("UC-001: Exports the report as CSV") | "exports the report as csv" | "uc-001: exports the report as csv" | DIFF |
| match([X],[UC-001: X],exact) | [0] | [null] | DIFF |
| match([UC-001: X],[X],exact) | [0] | [null] | DIFF |
| key("HU-001: Exports the report as CSV") | "exports the report as csv" | "hu-001: exports the report as csv" | DIFF |
| match([X],[HU-001: X],exact) | [0] | [null] | DIFF |
| match([HU-001: X],[X],exact) | [0] | [null] | DIFF |
| key("CT001: Exports the report as CSV") | "exports the report as csv" | "ct001: exports the report as csv" | DIFF |
| match([X],[CT001: X],exact) | [0] | [null] | DIFF |
| match([CT001: X],[X],exact) | [0] | [null] | DIFF |
| key("Requisito Funcional 001: Exports the report as CSV") | "exports the report as csv" | "requisito funcional 001: exports the report as csv" | DIFF |
| match([X],[Requisito Funcional 001: X],exact) | [0] | [null] | DIFF |
| match([Requisito Funcional 001: X],[X],exact) | [0] | [null] | DIFF |
| key("requisito funcional 2 - Exports the report as CSV") | "exports the report as csv" | "requisito funcional 2 - exports the report as csv" | DIFF |
| match([X],[requisito funcional 2 - X],exact) | [0] | [null] | DIFF |
| match([requisito funcional 2 - X],[X],exact) | [0] | [null] | DIFF |
| key("US1: Exports the report as CSV") | "exports the report as csv" | "us1: exports the report as csv" | DIFF |
| match([X],[US1: X],exact) | [0] | [null] | DIFF |
| match([US1: X],[X],exact) | [0] | [null] | DIFF |
| key("UC 2: Exports the report as CSV") | "exports the report as csv" | "uc 2: exports the report as csv" | DIFF |
| match([X],[UC 2: X],exact) | [0] | [null] | DIFF |
| match([UC 2: X],[X],exact) | [0] | [null] | DIFF |
| key("REQUISITO FUNCIONAL 001: Exports the report as CSV") | "exports the report as csv" | "requisito funcional 001: exports the report as csv" | DIFF |
| match([X],[REQUISITO FUNCIONAL 001: X],exact) | [0] | [null] | DIFF |
| match([REQUISITO FUNCIONAL 001: X],[X],exact) | [0] | [null] | DIFF |
| key("- [ ] US-001: Exports the report as CSV") | "exports the report as csv" | "us-001: exports the report as csv" | DIFF |
| match([X],[- [ ] US-001: X],exact) | [0] | [null] | DIFF |
| match([- [ ] US-001: X],[X],exact) | [0] | [null] | DIFF |
| key("**HU-001:** Exports the report as CSV") | "exports the report as csv" | "hu-001: exports the report as csv" | DIFF |
| match([X],[**HU-001:** X],exact) | [0] | [null] | DIFF |
| match([**HU-001:** X],[X],exact) | [0] | [null] | DIFF |

### S2: similar path (task unchanged), reworded tail

| input | merge (abc37ee2b) | parent (7b60885fd) | |
|---|---|---|---|
| signs("US-001: Exports the class grades report as CSV") | "" | "001" | DIFF |
| similar([A],[US-001: A]) | [0] | [null] | DIFF |
| similar([A reworded],[US-001: A]) | [0] | [null] | DIFF |
| signs("UC-001: Exports the class grades report as CSV") | "" | "001" | DIFF |
| similar([A],[UC-001: A]) | [0] | [null] | DIFF |
| similar([A reworded],[UC-001: A]) | [0] | [null] | DIFF |
| signs("HU-001: Exports the class grades report as CSV") | "" | "001" | DIFF |
| similar([A],[HU-001: A]) | [0] | [null] | DIFF |
| similar([A reworded],[HU-001: A]) | [0] | [null] | DIFF |
| signs("CT001: Exports the class grades report as CSV") | "" | "001" | DIFF |
| similar([A],[CT001: A]) | [0] | [null] | DIFF |
| similar([A reworded],[CT001: A]) | [0] | [null] | DIFF |
| signs("Requisito Funcional 001: Exports the class grades report as CSV") | "" | "001" | DIFF |
| similar([A],[Requisito Funcional 001: A]) | [0] | [null] | DIFF |
| similar([A reworded],[Requisito Funcional 001: A]) | [0] | [null] | DIFF |

### S3: old labels + controls

| input | merge (abc37ee2b) | parent (7b60885fd) | |
|---|---|---|---|
| withoutLabel("AC1: X done") | "X done" | "X done" | same |
| withoutLabel("AC-1: X done") | "X done" | "X done" | same |
| withoutLabel("AC 3: X done") | "X done" | "X done" | same |
| withoutLabel("RF001: X done") | "X done" | "X done" | same |
| withoutLabel("RF100: X done") | "X done" | "X done" | same |
| withoutLabel("Critério de aceite 1: X done") | "X done" | "X done" | same |
| withoutLabel("Cenário 2: X done") | "X done" | "X done" | same |
| withoutLabel("Requisito 4. X done") | "X done" | "X done" | same |
| withoutLabel("1. X done") | "X done" | "X done" | same |
| withoutLabel("2) X done") | "X done" | "X done" | same |
| withoutLabel("001. X done") | "X done" | "X done" | same |
| withoutLabel("[R3] X done") | "X done" | "X done" | same |
| withoutLabel("10 items per page") | "10 items per page" | "10 items per page" | same |
| withoutLabel("100. Users") | "100. Users" | "100. Users" | same |
| withoutLabel("AC 220 volts input") | "AC 220 volts input" | "AC 220 volts input" | same |
| withoutLabel("US 110 volts outlet") | "US 110 volts outlet" | "US 110 volts outlet" | same |
| withoutLabel("CT 64 slices per scan") | "CT 64 slices per scan" | "CT 64 slices per scan" | same |
| withoutLabel("US-101 Highway must be shown") | "US-101 Highway must be shown" | "US-101 Highway must be shown" | same |
| withoutLabel("UC Berkeley campus list") | "UC Berkeley campus list" | "UC Berkeley campus list" | same |
| withoutLabel("us 2 teachers can edit") | "us 2 teachers can edit" | "us 2 teachers can edit" | same |
| withoutLabel("US 2: teachers can edit") | "teachers can edit" | "US 2: teachers can edit" | DIFF |
| withoutLabel("ct scanner must work") | "ct scanner must work" | "ct scanner must work" | same |
| withoutLabel("Usuário 1: pode exportar") | "Usuário 1: pode exportar" | "Usuário 1: pode exportar" | same |
| withoutLabel("Huge files are rejected") | "Huge files are rejected" | "Huge files are rejected" | same |
| withoutLabel("Use case listing") | "Use case listing" | "Use case listing" | same |

### S4: US-1 / US-2 collision (Kody review on #2839)

| input | merge (abc37ee2b) | parent (7b60885fd) | |
|---|---|---|---|
| key(US-1 route is shown on the map) | "route is shown on the map" | "us-1 route is shown on the map" | DIFF |
| key(US-2 route is shown on the map) | "route is shown on the map" | "us-2 route is shown on the map" | DIFF |
| match swapped exact | [0,1] | [1,0] | DIFF |
| key(CT2 scanner is calibrated) | "scanner is calibrated" | "ct2 scanner is calibrated" | DIFF |
| match CT2 vs CT3 scanner exact | [0] | [null] | DIFF |
| control AC1 vs AC2 same text (pre-existing) | [0] | [0] | same |

### S5: ReDoS timing (ms)

| input | merge (abc37ee2b) | parent (7b60885fd) | |
|---|---|---|---|
| Requisito+spaces+x | 0.47 | 0.21 | DIFF |
| requisito+spaces+funcionalx | 0.4 | 0.18 | DIFF |
| US+spaces+-x | 0.19 | 0 | DIFF |
| spaces+requisito funcional | 0.17 | 0.17 | same |
| requisito funcional+spaces+1x | 0.2 | 0 | DIFF |
| US-spaces | 0.31 | 0.01 | DIFF |

### S12: forms outside the PR scope

| input | merge (abc37ee2b) | parent (7b60885fd) | |
|---|---|---|---|
| withoutLabel("1. US-001: X done") | "US-001: X done" | "US-001: X done" | same |
| withoutLabel("User Story 1: X done") | "User Story 1: X done" | "User Story 1: X done" | same |
| withoutLabel("História de Usuário 1: X done") | "História de Usuário 1: X done" | "História de Usuário 1: X done" | same |
| withoutLabel("Caso de Uso 1: X done") | "Caso de Uso 1: X done" | "Caso de Uso 1: X done" | same |
| withoutLabel("Caso de Teste 1: X done") | "Caso de Teste 1: X done" | "Caso de Teste 1: X done" | same |
| withoutLabel("TC-001: X done") | "TC-001: X done" | "TC-001: X done" | same |
| withoutLabel("Requisito Não Funcional 001: X done") | "Requisito Não Funcional 001: X done" | "Requisito Não Funcional 001: X done" | same |
| withoutLabel("RF-001 – X done") | "X done" | "X done" | same |
| withoutLabel("HU‑001: X done") | "HU‑001: X done" | "HU‑001: X done" | same |
| withoutLabel("US-001 - X done") | "X done" | "US-001 - X done" | DIFF |
| withoutLabel("UC-001 – X done") | "X done" | "UC-001 – X done" | DIFF |
| withoutLabel("US 001: X done") | "X done" | "US 001: X done" | DIFF |
| withoutLabel("UC01 X done") | "X done" | "UC01 X done" | DIFF |
| withoutLabel("HU 1 X done") | "HU 1 X done" | "HU 1 X done" | same |
