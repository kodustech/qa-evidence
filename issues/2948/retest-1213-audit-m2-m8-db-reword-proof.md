# #2948 retest, after audit: direct DB proof that a cron-produced reword was not written (M2, M8)

Read-only PG reads of the run rows (sha1/8 of the justification texts, first 8 chars of keys only). Raw: `retest-1213-audit-m2-m8-db-reword-proof.json`.

## GitHub kodus-olimpo/claude-1663-retry#7, run b0193e8f
- Stage (review 12:18): `approvalDecision` P6 `unavailable`/`instruction-unavailable`, text **4a2a57c4**, evidenceKey **d5716c10**.
- Cron pass 1 (12:20:04 call, recheck written 12:20:06 because no recheck existed yet): P6 text **c31e3ee7** under the same evidenceKey **d5716c10**. So the model reworded the same evidence between the stage and the cron.
- Passes 2-7 (12:24-12:48): recheck decidedAt 12:20:06, P6 text c31e3ee7, key d5716c10, run updatedAt 12:20:06 and dataExecution md5 7d8755c117 identical on every snapshot (per-pass rows in the JSON, `cron_passes_1_to_8`).
- The eligibility map of this run was later replaced by the M4-M6 edits (now one key, 1aa3e233), so the map text at pass 1 can only be read from the Codeberg run below.

## Codeberg kodus/claude-athena#35, run b7c7b9b5 (untouched since 12:32:07)
- Stage (review 12:30): `approvalDecision` P6 text **bfb62e44**, evidenceKey **87cbaeab**; `approvalPolicyEligibility[87cbaeab]` = `unavailable`, text **bfb62e44** (still the stage text today).
- Cron pass 1 (12:32): recheck P6 text **522a7e58** under the same key **87cbaeab**. The cron got a reworded answer and the eligibility-map guard did not write it (the map keeps bfb62e44), while the recheck was written once because none existed.
- Passes 2-7 (12:36-12:56): run updatedAt 12:32:07, md5 f470e0f74b identical.
