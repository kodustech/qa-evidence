# X0 for R3 (S5): Java / C# / Python shapes, real extractor + retrieveForShard at parent vs merge, git grep over the local fixture
## parent
[
 {
  "file": "Memberships/Membership.cs",
  "extractorNames": [
   "Membership",
   "ChangeFee"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Membership",
   "ChangeFee"
  ],
  "slices": [
   "repository occurrences of `Membership`",
   "repository occurrences of `ChangeFee`"
  ],
  "warns": []
 },
 {
  "file": "app/jobs.py",
  "extractorNames": [
   "OrderSyncJob"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "OrderSyncJob"
  ],
  "slices": [
   "repository occurrences of `OrderSyncJob`"
  ],
  "warns": []
 },
 {
  "file": "billing/InvoiceCalculator.java",
  "extractorNames": [
   "InvoiceCalculator"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "InvoiceCalculator"
  ],
  "slices": [
   "repository occurrences of `InvoiceCalculator`"
  ],
  "warns": []
 }
]
## merge
[
 {
  "file": "Memberships/Membership.cs",
  "extractorNames": [
   "Membership",
   "MemberName",
   "MonthlyFee",
   "ChangeFee",
   "RenewsOn"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Membership",
   "MemberName",
   "MonthlyFee"
  ],
  "slices": [
   "repository occurrences of `Membership`",
   "repository occurrences of `MemberName`",
   "repository occurrences of `MonthlyFee`"
  ],
  "warns": []
 },
 {
  "file": "app/jobs.py",
  "extractorNames": [
   "OrderSyncJob",
   "sync_orders"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "OrderSyncJob",
   "sync_orders"
  ],
  "slices": [
   "repository occurrences of `OrderSyncJob`",
   "repository occurrences of `sync_orders`"
  ],
  "warns": []
 },
 {
  "file": "billing/InvoiceCalculator.java",
  "extractorNames": [
   "InvoiceCalculator",
   "recalc"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "InvoiceCalculator",
   "recalc"
  ],
  "slices": [
   "repository occurrences of `InvoiceCalculator`",
   "repository occurrences of `recalc`"
  ],
  "warns": []
 }
]
