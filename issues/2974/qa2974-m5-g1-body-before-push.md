Closes QAT-101

<!-- kody-pr-summary:start -->
## Summary

Adds `qa2974/enroll.ts` with a `Student` interface and a `guardianPhone` helper that finds a student by ID and returns the student guardian's trimmed phone number.

## Functional impact

The new helper currently relies on non-null assertions for both the student lookup and the guardian object. If no student matches the provided ID, or if the matched student has no guardian, the helper will throw a `TypeError` rather than handling the missing data.

## Review notes

Automated review flagged two medium-severity risks in the added file:

- Non-null assertion on a possibly undefined student lookup result.
- Unchecked non-null assertions on optional guardian data, which can cause `TypeError`.
<!-- kody-pr-summary:end -->
