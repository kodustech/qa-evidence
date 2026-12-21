# X1 local: real extractor + retrieveForShard, parent vs merge, git grep over the local fixture (R5 = changed C# method under auto-properties, R6 = control with nothing nameable above it)
## r5 parent
~~~~~json
[
 {
  "file": "Members/Member.cs",
  "extractorNames": [
   "Member",
   "Renew"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Member",
   "Renew"
  ],
  "slices": [
   "repository occurrences of `Member`",
   "repository occurrences of `Renew`"
  ],
  "warns": []
 }
]
~~~~~
## r5 merge
~~~~~json
[
 {
  "file": "Members/Member.cs",
  "extractorNames": [
   "Member",
   "LastName",
   "RenewsOn",
   "Renew"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Member",
   "LastName",
   "RenewsOn"
  ],
  "slices": [
   "repository occurrences of `Member`",
   "repository occurrences of `LastName`",
   "repository occurrences of `RenewsOn`"
  ],
  "warns": []
 }
]
~~~~~
## r6 parent
~~~~~json
[
 {
  "file": "Plans/Plan.cs",
  "extractorNames": [
   "Plan",
   "Extend"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Plan",
   "Extend"
  ],
  "slices": [
   "repository occurrences of `Plan`",
   "repository occurrences of `Extend`"
  ],
  "warns": []
 }
]
~~~~~
## r6 merge
~~~~~json
[
 {
  "file": "Plans/Plan.cs",
  "extractorNames": [
   "Plan",
   "Extend"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Plan",
   "Extend"
  ],
  "slices": [
   "repository occurrences of `Plan`",
   "repository occurrences of `Extend`"
  ],
  "warns": []
 }
]
~~~~~

## R7 (second run) parent / merge
### parent
~~~~~json
[
 {
  "file": "Orders/Order.cs",
  "extractorNames": [
   "Order",
   "Cancel"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Order",
   "Cancel"
  ],
  "slices": [
   "repository occurrences of `Order`",
   "repository occurrences of `Cancel`"
  ],
  "warns": []
 }
]
~~~~~
### merge
~~~~~json
[
 {
  "file": "Orders/Order.cs",
  "extractorNames": [
   "Order",
   "PlacedAt",
   "Status",
   "Cancel",
   "CancelReason",
   "RefundRequested"
  ],
  "unmet": [],
  "noSymbolToSearch": false,
  "greps": [
   "Order",
   "PlacedAt",
   "Status"
  ],
  "slices": [
   "repository occurrences of `Order`",
   "repository occurrences of `PlacedAt`",
   "repository occurrences of `Status`"
  ],
  "warns": []
 }
]
~~~~~
