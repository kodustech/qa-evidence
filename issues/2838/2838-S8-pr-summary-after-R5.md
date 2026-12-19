<!-- kody-pr-summary:start -->
## Summary
- Adds optional `campusId` support to school store orders. `createOrder` now accepts `campusId`, rejects blank values when provided, and stores it on the created order.
- Updates pricing grade multipliers: grades up to 9 use `1.1`, grades up to 11 use `1.2`, and grades above 11 use the new senior tier multiplier of `1.25`.
- Changes `roundCents` to round values to two decimal places instead of rounding to the nearest whole number.

## Review finding
- Medium: `src/qa2838/pricing.ts:9` — `roundCents` returns fractional cents instead of integer cents.

---

Updated order creation to validate `campusId` as an uppercase campus code of 2–5 letters instead of only checking that it is non-blank. Invalid values now throw an `Invalid campus code "<value>"` error.

Order line quantities are now enforced to a minimum of `1`; non-positive quantities are clamped to `1` when the order is created.

---

This PR adds validation during order creation to enforce a 50-unit threshold. If any order line has a quantity greater than 50, order creation is rejected with the message that orders above 50 units go through the school office.

### Functional impact
- Orders containing a line with more than 50 units can no longer be created through `createOrder`.
- The validation runs after confirming the order has at least one line and before campus-code validation.

### Review notes
- The current check is applied per line rather than to the order's total unit count.
- The `addLine` path is not covered by this order-creation validation.

---

## Summary
Updates the pricing logic in `src/qa2838/pricing.ts` for senior-tier pricing and missing grade-level handling.

## Changes
- Changes the senior-tier grade multiplier from `1.25` to `1.3` for grades above 11.
- Updates `unitPriceFor` so that an omitted `gradeLevel` defaults to `0`, causing calls without a grade to use the base grade tier.

## Review Notes
- The senior-tier multiplier is now `1.3`, while the documented value is `1.25`.
- Omitting `gradeLevel` silently prices the item at the base tier instead of requiring an explicit grade.
<!-- kody-pr-summary:end -->
