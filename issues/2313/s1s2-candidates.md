# #2313 S1/S2: companion candidates, merge cde368b84a vs first parent 8398d59d45

Real `retrieveForShard` from `rule-context.retriever.ts` at each commit (transpiled with the repo's own TypeScript, nothing installed). The file is `modified`, the rule declares `contextNeed.need: sibling-file`; the lookup records every `exists()` call in order and answers false, so the list below is exactly what the retriever asks the sandbox. `[]` = no slice (treated as a test file / no extension).

## S1: layouts and boundaries

| file | merge (n) | merge candidates | parent (n) |
|---|---|---|---|
| `app/main.py` | 8 | `app/main.spec.py`<br>`app/main.test.py`<br>`app/main_test.py`<br>`app/__tests__/main.py`<br>`app/test_main.py`<br>`app/tests/test_main.py`<br>`tests/app/test_main.py`<br>`tests/test_main.py` | 4 |
| `qa2313/mirror2313.py` | 8 | `qa2313/mirror2313.spec.py`<br>`qa2313/mirror2313.test.py`<br>`qa2313/mirror2313_test.py`<br>`qa2313/__tests__/mirror2313.py`<br>`qa2313/test_mirror2313.py`<br>`qa2313/tests/test_mirror2313.py`<br>`tests/qa2313/test_mirror2313.py`<br>`tests/test_mirror2313.py` | 4 |
| `main.py` | 6 | `main.spec.py`<br>`main.test.py`<br>`main_test.py`<br>`__tests__/main.py`<br>`test_main.py`<br>`tests/test_main.py` | 4 |
| `a/b/c.py` | 8 | `a/b/c.spec.py`<br>`a/b/c.test.py`<br>`a/b/c_test.py`<br>`a/b/__tests__/c.py`<br>`a/b/test_c.py`<br>`a/b/tests/test_c.py`<br>`tests/a/b/test_c.py`<br>`tests/test_c.py` | 4 |
| `/app/main.py` | 8 | `/app/main.spec.py`<br>`/app/main.test.py`<br>`/app/main_test.py`<br>`/app/__tests__/main.py`<br>`/app/test_main.py`<br>`/app/tests/test_main.py`<br>`/tests/app/test_main.py`<br>`/tests/test_main.py` | 4 |
| `src/contests/x.py` | 8 | `src/contests/x.spec.py`<br>`src/contests/x.test.py`<br>`src/contests/x_test.py`<br>`src/contests/__tests__/x.py`<br>`src/contests/test_x.py`<br>`src/contests/tests/test_x.py`<br>`tests/src/contests/test_x.py`<br>`tests/test_x.py` | 4 |
| `tests/helpers.py` | 4 | `tests/helpers.spec.py`<br>`tests/helpers.test.py`<br>`tests/helpers_test.py`<br>`tests/__tests__/helpers.py` | 4 |
| `app/tests/util.py` | 4 | `app/tests/util.spec.py`<br>`app/tests/util.test.py`<br>`app/tests/util_test.py`<br>`app/tests/__tests__/util.py` | 4 |
| `app/main.ts` | 4 | `app/main.spec.ts`<br>`app/main.test.ts`<br>`app/main_test.ts`<br>`app/__tests__/main.ts` | 4 |
| `app/main` | 0 | [] | 0 |

## S2: pytest test files and near-misses

| file | merge (n) | merge candidates | parent (n) |
|---|---|---|---|
| `tests/test_main.py` | 0 | [] | 4 |
| `app/test_main.py` | 0 | [] | 4 |
| `test_main.py` | 0 | [] | 4 |
| `app/conftest.py` | 0 | [] | 4 |
| `conftest.py` | 0 | [] | 4 |
| `app/latest_main.py` | 8 | `app/latest_main.spec.py`<br>`app/latest_main.test.py`<br>`app/latest_main_test.py`<br>`app/__tests__/latest_main.py`<br>`app/test_latest_main.py`<br>`app/tests/test_latest_main.py`<br>`tests/app/test_latest_main.py`<br>`tests/test_latest_main.py` | 4 |
| `app/contest_main.py` | 8 | `app/contest_main.spec.py`<br>`app/contest_main.test.py`<br>`app/contest_main_test.py`<br>`app/__tests__/contest_main.py`<br>`app/test_contest_main.py`<br>`app/tests/test_contest_main.py`<br>`tests/app/test_contest_main.py`<br>`tests/test_contest_main.py` | 4 |
| `app/test_main.pyi` | 4 | `app/test_main.spec.pyi`<br>`app/test_main.test.pyi`<br>`app/test_main_test.pyi`<br>`app/__tests__/test_main.pyi` | 4 |

Parent candidates are always the same four (`<base>.spec<ext>`, `.test<ext>`, `_test<ext>`, `__tests__/<base><ext>`), or none for a file with no extension.

Harness: `harness/build.js` (transpile at a sha), `harness/s1s2.js`. Raw output: `s1s2.out.json`.