# X1: base lines within a PR hunk's context are still reviewed as the PR's own change

Seen twice live on https://github.com/kodus-olimpo/claude-2427-trial/pull/4 (backend b17930d1dc, merge 7247d8a332 deployed).

| run | base (main) change brought in by the merge | how GitHub's PR diff shows it (`pulls/4/files`) | how the incremental patch Kody reviewed shows it | Kody's comment |
|---|---|---|---|---|
| R2, execution db330f5b, head 71f535c548 | orders.ts:34 `lines: lines.map((line) => ({ ...line, quantity: Math.max(1, line.quantity) }))` (main commit 61aa004) | context line `' '` prefix (unchanged) | `+` line in the stored patch (Mongo `pullRequests.files[orders.ts].patch`) | 4988430843 "createOrder silently clamps non-positive line quantities to 1" |
| R5, execution 5da2f66e, head 41d2c032db | pricing.ts:34 `export function unitPriceFor(sku: string, gradeLevel = 0)` (main commit, "default grade") | context line `' '` prefix (unchanged) | `+` line (harness output below) | 4988492775 "Default gradeLevel silently prices omitted grades at base tier" |

The appended PR summary also describes both base changes as part of this PR: "Order line quantities are now enforced to a minimum of `1`..." (after R2) and "Updates `unitPriceFor` so that an omitted `gradeLevel` defaults to `0`" (after R5). See 2838-S8-pr-summary-after-R5.md.

Cause seen in the harness: `keepHunksWithin` keeps every compare line whose new-file position falls inside a PR hunk's range, and that range includes the PR hunk's 3 context lines. This is the behaviour the plan noted under S5; the parent did the same. A base change sitting in those context lines stays a `+`/`-` line of the incremental patch.

Merge output for push E (pricing.ts):
```diff
@@ -28,7 +28,7 @@ export function gradeMultiplier(gradeLevel: number): number {
     if (gradeLevel <= 11) {
         return 1.2;
     }
-    return 1.25;
+    return 1.3;
 }
 
-export function unitPriceFor(sku: string, gradeLevel: number): number {
+export function unitPriceFor(sku: string, gradeLevel = 0): number {
```
First parent output for push E (same base line, plus one more context line):
```diff
@@ -28,10 +28,10 @@ export function gradeMultiplier(gradeLevel: number): number {
     if (gradeLevel <= 11) {
         return 1.2;
     }
-    return 1.25;
+    return 1.3;
 }
 
-export function unitPriceFor(sku: string, gradeLevel: number): number {
+export function unitPriceFor(sku: string, gradeLevel = 0): number {
     return roundCents(basePriceFor(sku) * gradeMultiplier(gradeLevel));
 }
 
```
GitHub accepts a comment on such a line (it is in the PR diff as context), so nothing is rejected and the banner does not show. Same at the first parent: yes, the parent returned the whole compare hunk, which also carries these lines as `+`.
