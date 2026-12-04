# Round 3 replay on stored PR #80 strings (merge abc37ee2b vs parent 7b60885fd)

runs: 6b1333e6108838fb0bf0a805 (labelled, filter missing) → 6b133421108838fb0bf0a87c (issue unlabelled, dispute) → 6b13364d108838fb0bf0aae1 (labelled again, fix pushed)
textHash: 351674c774bc → 83098338b099 → 351674c774bc (each re-check is on an edited task: exact path only)

## S8 sameText(disputed text from run 1, each run-2 row) → which row gets `disputed`
- merge: ["O relatório de frequência pode ser filtrado por turma"]
- parent: []

## S9 matchPrevious(run 3, run 2, {similar:false}) → previousState for the filter row
- merge: indexes [0,1,2,3,4]; filter row prior = "missing" → previousState 'missing'
- parent: indexes [null,null,null,null,null]; filter row prior = none → no previousState, all rows unmatched → reply would say result changed regardless
