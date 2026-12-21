# X0: real extractModifiedFunctionNames + retrieveForShard (bundled from git show at 3fe3689b81 and its first parent 2d7c1466cb), lookup = git grep over a local checkout of the R1 fixture, patches = git diff of R1

## parent
[
 {
  "file": "src/orders/order.service.spec.ts",
  "extractorNames": [],
  "unmet": [
   "Update every caller when a function signature changes"
  ],
  "noSymbolToSearch": false,
  "greps": [],
  "slices": [],
  "warns": [
   "[rule-context] could not retrieve symbol-references for src/orders/order.service.spec.ts; the rules that need it will not be judged: the hunk adds a definition the symbol extractor cannot name cause=-"
  ]
 },
 {
  "file": "src/orders/order.service.ts",
  "extractorNames": [
   "OrderService"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "OrderService"
  ],
  "slices": [
   "repository occurrences of `OrderService`"
  ],
  "warns": []
 },
 {
  "file": "src/pricing/format.ts",
  "extractorNames": [],
  "unmet": [
   "Update every caller when a function signature changes"
  ],
  "noSymbolToSearch": false,
  "greps": [],
  "slices": [],
  "warns": [
   "[rule-context] could not retrieve symbol-references for src/pricing/format.ts; the rules that need it will not be judged: the hunk adds a definition the symbol extractor cannot name cause=-"
  ]
 }
]

## merge
[
 {
  "file": "src/orders/order.service.spec.ts",
  "extractorNames": [],
  "unmet": [],
  "noSymbolToSearch": true,
  "greps": [],
  "slices": [],
  "warns": []
 },
 {
  "file": "src/orders/order.service.ts",
  "extractorNames": [
   "OrderService",
   "applyDiscount"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "OrderService",
   "applyDiscount"
  ],
  "slices": [
   "repository occurrences of `OrderService`",
   "repository occurrences of `applyDiscount`"
  ],
  "warns": []
 },
 {
  "file": "src/pricing/format.ts",
  "extractorNames": [
   "formatPrice"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "formatPrice"
  ],
  "slices": [
   "repository occurrences of `formatPrice`"
  ],
  "warns": []
 }
]
