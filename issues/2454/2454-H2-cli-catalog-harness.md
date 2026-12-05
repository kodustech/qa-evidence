# H2 harness: CLI review-settings catalog, merge b3436760c vs first parent 04e9ea0ea

Files copied with `git show <rev>:apps/cli/src/{utils/review-settings-catalog,utils/repo-settings-schema,utils/command-errors,types/errors}.ts`, run with node 25 `--experimental-transform-types` and a resolve hook mapping `.js` to `.ts`.

```
== b3436760c
suggestionControl settings: ["suggestionControl.severityLevelFilter","suggestionControl.applyFiltersToKodyRules"]
resolve(suggestionControl.groupingMode) -> THROW INVALID_INPUT Unknown setting 'suggestionControl.groupingMode'. Run 'kodus config remote keys' to list the settable keys.
resolve(suggestionControl.severityLimits.low) -> THROW INVALID_INPUT Unknown setting 'suggestionControl.severityLimits.low'. Run 'kodus config remote keys' to list the settable keys.
resolve(suggestionControl.limitationType) -> THROW INVALID_INPUT Unknown setting 'suggestionControl.limitationType'. Run 'kodus config remote keys' to list the settable keys.
resolve(suggestionControl.maxSuggestions) -> THROW INVALID_INPUT Unknown setting 'suggestionControl.maxSuggestions'. Run 'kodus config remote keys' to list the settable keys.
resolve(suggestionControl.severityLevelFilter) -> OK suggestionControl.severityLevelFilter
== 04e9ea0ea
suggestionControl settings: ["suggestionControl.groupingMode","suggestionControl.severityLevelFilter","suggestionControl.applyFiltersToKodyRules","suggestionControl.severityLimits.low","suggestionControl.severityLimits.medium","suggestionControl.severityLimits.high","suggestionControl.severityLimits.critical"]
resolve(suggestionControl.groupingMode) -> OK suggestionControl.groupingMode
resolve(suggestionControl.severityLimits.low) -> OK suggestionControl.severityLimits.low
resolve(suggestionControl.limitationType) -> THROW INVALID_INPUT Unknown setting 'suggestionControl.limitationType'. Run 'kodus config remote keys' to list the settable keys.
resolve(suggestionControl.maxSuggestions) -> THROW INVALID_INPUT Unknown setting 'suggestionControl.maxSuggestions'. Run 'kodus config remote keys' to list the settable keys.
resolve(suggestionControl.severityLevelFilter) -> OK suggestionControl.severityLevelFilter
```

## h2-run.mts
```ts
const m = await import(process.argv[2] + '/utils/review-settings-catalog.ts');
const keys = m.REVIEW_SETTINGS.map(s => s.key).filter(k => k.startsWith('suggestionControl'));
console.log('suggestionControl settings:', JSON.stringify(keys));
for (const k of ['suggestionControl.groupingMode','suggestionControl.severityLimits.low','suggestionControl.limitationType','suggestionControl.maxSuggestions','suggestionControl.severityLevelFilter']) {
  try { const d = m.resolveReviewSetting(k); console.log(`resolve(${k}) -> OK ${d.key}`); }
  catch (e) { console.log(`resolve(${k}) -> THROW ${e.code ?? ''} ${e.message}`); }
}
```
