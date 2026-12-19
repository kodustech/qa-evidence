# #2838 harness: real GithubService.getChangedFilesSinceLastCommit on real GitHub responses

Only octokit is stubbed; it returns the captured `compare/<last>...<head>`, `pulls/4/files` and `pulls/4/commits` responses of https://github.com/kodus-olimpo/claude-2427-trial/pull/4 . The parent run imports github.service.ts from 4d2f557e1e. Harness source: 2838-harness.spec.ts.txt

## S2 (push B, R2): base merge + own commit

lastCommit `9f2a550b07`; main changed orders.ts 34 and 106-107, pricing.ts 50, added shipping.ts; own commit orders.ts 27-28.

### First parent 4d2f557e1e (no flag): 2 file(s)

`src/qa2838/orders.ts` (modified, additions 5, deletions 4)
```diff
@@ -24,14 +24,14 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
-    if (campusId !== undefined && !campusId.trim()) {
-        throw new Error('campusId cannot be blank');
+    if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
+        throw new Error(`Invalid campus code "${campusId}"`);
     }
     return {
         id,
         campusId,
         studentId,
-        lines: lines.map((line) => ({ ...line })),
+        lines: lines.map((line) => ({ ...line, quantity: Math.max(1, line.quantity) })),
         createdAt: new Date(),
         status: 'open',
     };
@@ -109,7 +109,8 @@ export function itemsToRestock(
 ): string[] {
     const counts = new Map<string, number>();
     for (const order of orders) {
-        for (const line of order.lines) {
+        for (let i = 0; i < order.lines.length; i++) {
+            const line = order.lines[i + 1];
             counts.set(line.sku, (counts.get(line.sku) ?? 0) + line.quantity);
         }
     }
```

`src/qa2838/pricing.ts` (modified, additions 1, deletions 1)
```diff
@@ -50,7 +50,7 @@ export function bulkDiscountCents(subtotal: number, lines: number): number {
     if (lines < 5) {
         return 0;
     }
-    return roundCents(subtotal * 0.03);
+    return roundCents(subtotal * 0.03 * lines);
 }
 
 export function finalPriceCents(
```

### Merge 7247d8a332 (review path, no flag): 1 file(s)

`src/qa2838/orders.ts` (modified, additions 5, deletions 4)
```diff
@@ -24,12 +24,12 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
-    if (campusId !== undefined && !campusId.trim()) {
-        throw new Error('campusId cannot be blank');
+    if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
+        throw new Error(`Invalid campus code "${campusId}"`);
     }
     return {
         id,
         campusId,
         studentId,
-        lines: lines.map((line) => ({ ...line })),
+        lines: lines.map((line) => ({ ...line, quantity: Math.max(1, line.quantity) })),
         createdAt: new Date(),
```

### Merge 7247d8a332 with includeAllCompareHunks:true (implementation check): 2 file(s)

`src/qa2838/orders.ts` (modified, additions 5, deletions 4)
```diff
@@ -24,14 +24,14 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
-    if (campusId !== undefined && !campusId.trim()) {
-        throw new Error('campusId cannot be blank');
+    if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
+        throw new Error(`Invalid campus code "${campusId}"`);
     }
     return {
         id,
         campusId,
         studentId,
-        lines: lines.map((line) => ({ ...line })),
+        lines: lines.map((line) => ({ ...line, quantity: Math.max(1, line.quantity) })),
         createdAt: new Date(),
         status: 'open',
     };
@@ -109,7 +109,8 @@ export function itemsToRestock(
 ): string[] {
     const counts = new Map<string, number>();
     for (const order of orders) {
-        for (const line of order.lines) {
+        for (let i = 0; i < order.lines.length; i++) {
+            const line = order.lines[i + 1];
             counts.set(line.sku, (counts.get(line.sku) ?? 0) + line.quantity);
         }
     }
```

`src/qa2838/pricing.ts` (modified, additions 1, deletions 1)
```diff
@@ -50,7 +50,7 @@ export function bulkDiscountCents(subtotal: number, lines: number): number {
     if (lines < 5) {
         return 0;
     }
-    return roundCents(subtotal * 0.03);
+    return roundCents(subtotal * 0.03 * lines);
 }
 
 export function finalPriceCents(
```

Flag output equal to parent: True

## S3 (push C, R3): merge-only push

lastCommit `71f535c548`; main changed orders.ts markPaid (line 80).

### First parent 4d2f557e1e (no flag): 1 file(s)

`src/qa2838/orders.ts` (modified, additions 1, deletions 1)
```diff
@@ -77,7 +77,7 @@ export function repriceOrder(
 }
 
 export function markPaid(order: SchoolStoreOrder): SchoolStoreOrder {
-    if (order.status !== 'open') {
+    if (order.status === 'cancelled') {
         throw new Error(`Order ${order.id} is ${order.status}`);
     }
     return { ...order, status: 'paid' };
```

### Merge 7247d8a332 (review path, no flag): 0 file(s)

(empty list)

### Merge 7247d8a332 with includeAllCompareHunks:true (implementation check): 1 file(s)

`src/qa2838/orders.ts` (modified, additions 1, deletions 1)
```diff
@@ -77,7 +77,7 @@ export function repriceOrder(
 }
 
 export function markPaid(order: SchoolStoreOrder): SchoolStoreOrder {
-    if (order.status !== 'open') {
+    if (order.status === 'cancelled') {
         throw new Error(`Order ${order.id} is ${order.status}`);
     }
     return { ...order, status: 'paid' };
```

Flag output equal to parent: True

## X2/S4 (push D1): own commit that only applies the R1 suggestion

lastCommit `71f535c548`; pricing.ts:10 back to main value; compare from B also spans merge C.

### First parent 4d2f557e1e (no flag): 2 file(s)

`src/qa2838/orders.ts` (modified, additions 1, deletions 1)
```diff
@@ -77,7 +77,7 @@ export function repriceOrder(
 }
 
 export function markPaid(order: SchoolStoreOrder): SchoolStoreOrder {
-    if (order.status !== 'open') {
+    if (order.status === 'cancelled') {
         throw new Error(`Order ${order.id} is ${order.status}`);
     }
     return { ...order, status: 'paid' };
```

`src/qa2838/pricing.ts` (modified, additions 1, deletions 1)
```diff
@@ -7,7 +7,7 @@ const BASE_PRICES_CENTS: Record<string, number> = {
 };
 
 export function roundCents(value: number): number {
-    return Math.round(value * 100) / 100;
+    return Math.round(value);
 }
 
 export function basePriceFor(sku: string): number {
```

### Merge 7247d8a332 (review path, no flag): 0 file(s)

(empty list)

### Merge 7247d8a332 with includeAllCompareHunks:true (implementation check): 2 file(s)

`src/qa2838/orders.ts` (modified, additions 1, deletions 1)
```diff
@@ -77,7 +77,7 @@ export function repriceOrder(
 }
 
 export function markPaid(order: SchoolStoreOrder): SchoolStoreOrder {
-    if (order.status !== 'open') {
+    if (order.status === 'cancelled') {
         throw new Error(`Order ${order.id} is ${order.status}`);
     }
     return { ...order, status: 'paid' };
```

`src/qa2838/pricing.ts` (modified, additions 1, deletions 1)
```diff
@@ -7,7 +7,7 @@ const BASE_PRICES_CENTS: Record<string, number> = {
 };
 
 export function roundCents(value: number): number {
-    return Math.round(value * 100) / 100;
+    return Math.round(value);
 }
 
 export function basePriceFor(sku: string): number {
```

Flag output equal to parent: True

## S4/S9 (push D2, R4): plain own change after two skipped runs

lastCommit `71f535c548`; orders.ts 27-29.

### First parent 4d2f557e1e (no flag): 2 file(s)

`src/qa2838/orders.ts` (modified, additions 4, deletions 1)
```diff
@@ -24,6 +24,9 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
+    if (lines.some((line) => line.quantity > 50)) {
+        throw new Error('Orders above 50 units go through the school office');
+    }
     if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
         throw new Error(`Invalid campus code "${campusId}"`);
     }
@@ -77,7 +80,7 @@ export function repriceOrder(
 }
 
 export function markPaid(order: SchoolStoreOrder): SchoolStoreOrder {
-    if (order.status !== 'open') {
+    if (order.status === 'cancelled') {
         throw new Error(`Order ${order.id} is ${order.status}`);
     }
     return { ...order, status: 'paid' };
```

`src/qa2838/pricing.ts` (modified, additions 1, deletions 1)
```diff
@@ -7,7 +7,7 @@ const BASE_PRICES_CENTS: Record<string, number> = {
 };
 
 export function roundCents(value: number): number {
-    return Math.round(value * 100) / 100;
+    return Math.round(value);
 }
 
 export function basePriceFor(sku: string): number {
```

### Merge 7247d8a332 (review path, no flag): 1 file(s)

`src/qa2838/orders.ts` (modified, additions 4, deletions 1)
```diff
@@ -24,6 +24,9 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
+    if (lines.some((line) => line.quantity > 50)) {
+        throw new Error('Orders above 50 units go through the school office');
+    }
     if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
         throw new Error(`Invalid campus code "${campusId}"`);
     }
```

### Merge 7247d8a332 with includeAllCompareHunks:true (implementation check): 2 file(s)

`src/qa2838/orders.ts` (modified, additions 4, deletions 1)
```diff
@@ -24,6 +24,9 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
+    if (lines.some((line) => line.quantity > 50)) {
+        throw new Error('Orders above 50 units go through the school office');
+    }
     if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
         throw new Error(`Invalid campus code "${campusId}"`);
     }
@@ -77,7 +80,7 @@ export function repriceOrder(
 }
 
 export function markPaid(order: SchoolStoreOrder): SchoolStoreOrder {
-    if (order.status !== 'open') {
+    if (order.status === 'cancelled') {
         throw new Error(`Order ${order.id} is ${order.status}`);
     }
     return { ...order, status: 'paid' };
```

`src/qa2838/pricing.ts` (modified, additions 1, deletions 1)
```diff
@@ -7,7 +7,7 @@ const BASE_PRICES_CENTS: Record<string, number> = {
 };
 
 export function roundCents(value: number): number {
-    return Math.round(value * 100) / 100;
+    return Math.round(value);
 }
 
 export function basePriceFor(sku: string): number {
```

Flag output equal to parent: True

## S9 plain incremental D1..D2 (no merge in range): control

lastCommit `d197066276`; merge must equal parent.

### First parent 4d2f557e1e (no flag): 1 file(s)

`src/qa2838/orders.ts` (modified, additions 3, deletions 0)
```diff
@@ -24,6 +24,9 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
+    if (lines.some((line) => line.quantity > 50)) {
+        throw new Error('Orders above 50 units go through the school office');
+    }
     if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
         throw new Error(`Invalid campus code "${campusId}"`);
     }
```

### Merge 7247d8a332 (review path, no flag): 1 file(s)

`src/qa2838/orders.ts` (modified, additions 3, deletions 0)
```diff
@@ -24,6 +24,9 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
+    if (lines.some((line) => line.quantity > 50)) {
+        throw new Error('Orders above 50 units go through the school office');
+    }
     if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
         throw new Error(`Invalid campus code "${campusId}"`);
     }
```

### Merge 7247d8a332 with includeAllCompareHunks:true (implementation check): 1 file(s)

`src/qa2838/orders.ts` (modified, additions 3, deletions 0)
```diff
@@ -24,6 +24,9 @@ export function createOrder(
     if (!lines.length) {
         throw new Error('An order needs at least one line');
     }
+    if (lines.some((line) => line.quantity > 50)) {
+        throw new Error('Orders above 50 units go through the school office');
+    }
     if (campusId !== undefined && !/^[A-Z]{2,5}$/.test(campusId)) {
         throw new Error(`Invalid campus code "${campusId}"`);
     }
```

Flag output equal to parent: True

## X1 (push E, R5): main edit 3 lines below a PR hunk + own commit

lastCommit `b56cdb4efc`; main: unitPriceFor signature (pricing.ts 34), own: pricing.ts 31.

### First parent 4d2f557e1e (no flag): 1 file(s)

`src/qa2838/pricing.ts` (modified, additions 2, deletions 2)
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

### Merge 7247d8a332 (review path, no flag): 1 file(s)

`src/qa2838/pricing.ts` (modified, additions 2, deletions 2)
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

### Merge 7247d8a332 with includeAllCompareHunks:true (implementation check): 1 file(s)

`src/qa2838/pricing.ts` (modified, additions 2, deletions 2)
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

Flag output equal to parent: True
