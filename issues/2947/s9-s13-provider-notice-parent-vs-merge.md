# S9-S13, S11, S15 (provider + notice): real KodyRulesAgentProvider.execute (only runStructuredReviewCall stubbed to answer no violations), real buildRepoLookup, buildRuleContextUnavailableWarning, dedupReviewWarnings and CommentManagerService.resolveSkippedRulesNotice; parent 2d7c1466cb vs merge 3fe3689b81

## parent

~~~~~json
[
 {
  "name": "S10a partial: grep answers \"Error:\" on src/b.ts",
  "threw": false,
  "warnings": [],
  "notice": null
 },
 {
  "name": "S10b partial: grep throws on src/c.ts, lookup still available",
  "threw": false,
  "warnings": [],
  "notice": null
 },
 {
  "name": "S11a all skipped: lookup unavailable, cause repository_access, leaky reason",
  "threw": "AgentDegradedError",
  "message": "Kody Rules could not be evaluated: all 1 rule(s) need repository context this review could not retrieve (fatal: Authentication failed for 'https://x-access-token:ghs_FAKE123@github.com/acme-owner/secret-repo.git/'), so none was applied to this PR. Skipped: Update every caller when a function signature changes.",
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the repository context they need could not be retrieved: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S11b all skipped: real buildRepoLookup(undefined, _, {cause: repository_access})",
  "threw": "AgentDegradedError",
  "message": "Kody Rules could not be evaluated: all 1 rule(s) need repository context this review could not retrieve (no sandbox handle), so none was applied to this PR. Skipped: Update every caller when a function signature changes.",
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the repository context they need could not be retrieved: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S11c one rule skipped (repository_access) next to a diff-only rule",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the repository context they need could not be retrieved: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S12a buildRepoLookup(undefined) (no sandbox, no cause)",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the repository context they need could not be retrieved: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S12b buildRepoLookup({type:null})",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the repository context they need could not be retrieved: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S12c repo-lookup log",
  "message": "[repo-lookup] disabled for the rest of this review — a read of a known changed file came back empty",
  "metadata": {
   "file": "src/a.ts"
  }
 },
 {
  "name": "S12c lookup disabled by the probe (empty read of a changed file)",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the repository context they need could not be retrieved: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S13a odd titles + shared title, partial skip on src/b.ts",
  "threw": false,
  "warnings": [],
  "notice": null
 },
 {
  "name": "S13b 27 of 30 files",
  "detail": "1 Kody Rule(s) were not evaluated because the repository context they need could not be retrieved: Big rule",
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Big rule\n\n</details>\n"
 },
 {
  "name": "S11d two emitters, mixed causes, deduped then rendered",
  "deduped": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_failed",
    "ruleTitles": [
     "Shared rule",
     "Only failed"
    ],
    "detail": "x, y"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 2 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Shared rule\n- Only failed\n\n</details>\n"
 },
 {
  "name": "S15 old stored warning",
  "notice": "\n\n<details>\n<summary>⚠️ 2 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Legacy rule A\n- Legacy rule B\n\n</details>\n",
  "noticePtBR": "\n\n<details>\n<summary>⚠️ 2 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- Legacy rule A\n- Legacy rule B\n\n</details>\n"
 },
 {
  "name": "S10/S11 pt-BR notice of a cause warning",
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff, and the review could not retrieve it, so they were not judged on this pull request:\n\n- R\n\n</details>\n"
 },
 {
  "name": "judge calls (stub)",
  "count": 21
 }
]
~~~~~

## merge

~~~~~json
[
 {
  "name": "S10a partial: grep answers \"Error:\" on src/b.ts",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_failed",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "ruleSkippedFiles": {
     "Update every caller when a function signature changes": {
      "skipped": 1,
      "of": 3,
      "files": [
       "src/b.ts"
      ]
     }
    },
    "detail": "1 Kody Rule(s) were not evaluated because reading the repository failed during this review: Update every caller when a function signature changes (not evaluated on 1 of 3 files: src/b.ts)"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Reading the repository failed during this review. Comment `@kody review` to try again. If the same rules are skipped again, contact Kodus support.**\n\n- Update every caller when a function signature changes (not evaluated on 1 of 3 files)\n\n</details>\n"
 },
 {
  "name": "S10b partial: grep throws on src/c.ts, lookup still available",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_failed",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "ruleSkippedFiles": {
     "Update every caller when a function signature changes": {
      "skipped": 1,
      "of": 3,
      "files": [
       "src/c.ts"
      ]
     }
    },
    "detail": "1 Kody Rule(s) were not evaluated because reading the repository failed during this review: Update every caller when a function signature changes (not evaluated on 1 of 3 files: src/c.ts)"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Reading the repository failed during this review. Comment `@kody review` to try again. If the same rules are skipped again, contact Kodus support.**\n\n- Update every caller when a function signature changes (not evaluated on 1 of 3 files)\n\n</details>\n"
 },
 {
  "name": "S11a all skipped: lookup unavailable, cause repository_access, leaky reason",
  "threw": "AgentDegradedError",
  "message": "Kody Rules could not be evaluated: all 1 rule(s) need repository context this review could not retrieve (the Git host refused Kodus's credentials for this repository), so none was applied to this PR. Skipped: Update every caller when a function signature changes.",
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "repository_access",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the Git host refused Kodus's credentials for this repository: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Your Git host refused Kodus's credentials for this repository. Check that the Git integration is still connected and that its token can read the repository's contents, then comment `@kody review`.**\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S11b all skipped: real buildRepoLookup(undefined, _, {cause: repository_access})",
  "threw": "AgentDegradedError",
  "message": "Kody Rules could not be evaluated: all 1 rule(s) need repository context this review could not retrieve (the Git host refused Kodus's credentials for this repository), so none was applied to this PR. Skipped: Update every caller when a function signature changes.",
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "repository_access",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the Git host refused Kodus's credentials for this repository: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Your Git host refused Kodus's credentials for this repository. Check that the Git integration is still connected and that its token can read the repository's contents, then comment `@kody review`.**\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S11c one rule skipped (repository_access) next to a diff-only rule",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "repository_access",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because the Git host refused Kodus's credentials for this repository: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Your Git host refused Kodus's credentials for this repository. Check that the Git integration is still connected and that its token can read the repository's contents, then comment `@kody review`.**\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S12a buildRepoLookup(undefined) (no sandbox, no cause)",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "sandbox_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because no copy of the repository could be prepared for this review: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Kodus could not prepare a copy of the repository for this review. Comment `@kody review` to try again.**\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S12b buildRepoLookup({type:null})",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "sandbox_unavailable",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because no copy of the repository could be prepared for this review: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Kodus could not prepare a copy of the repository for this review. Comment `@kody review` to try again.**\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S12c repo-lookup log",
  "message": "[repo-lookup] disabled for the rest of this review — a read of a known changed file came back empty",
  "metadata": {
   "file": "src/a.ts",
   "cause": "lookup_failed"
  }
 },
 {
  "name": "S12c lookup disabled by the probe (empty read of a changed file)",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_failed",
    "ruleTitles": [
     "Update every caller when a function signature changes"
    ],
    "detail": "1 Kody Rule(s) were not evaluated because reading the repository failed during this review: Update every caller when a function signature changes"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Reading the repository failed during this review. Comment `@kody review` to try again. If the same rules are skipped again, contact Kodus support.**\n\n- Update every caller when a function signature changes\n\n</details>\n"
 },
 {
  "name": "S13a odd titles + shared title, partial skip on src/b.ts",
  "threw": false,
  "warnings": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_failed",
    "ruleTitles": [
     "Keep $& and {{count}} literal",
     "Callers updated",
     "Callers updated"
    ],
    "ruleSkippedFiles": {
     "Keep $& and {{count}} literal": {
      "skipped": 1,
      "of": 3,
      "files": [
       "src/b.ts"
      ]
     }
    },
    "detail": "3 Kody Rule(s) were not evaluated because reading the repository failed during this review: Keep $& and {{count}} literal (not evaluated on 1 of 3 files: src/b.ts), Callers updated, Callers updated"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 2 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Reading the repository failed during this review. Comment `@kody review` to try again. If the same rules are skipped again, contact Kodus support.**\n\n- Keep $& and {{count}} literal (not evaluated on 1 of 3 files)\n- Callers updated\n\n</details>\n"
 },
 {
  "name": "S13b 27 of 30 files",
  "storedFiles": 20,
  "skipped": 27,
  "detail": "1 Kody Rule(s) were not evaluated because reading the repository failed during this review: Big rule (not evaluated on 27 of 30 files: src/f00.ts, src/f01.ts, src/f02.ts, src/f03.ts, src/f04.ts and 22 more)",
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Reading the repository failed during this review. Comment `@kody review` to try again. If the same rules are skipped again, contact Kodus support.**\n\n- Big rule (not evaluated on 27 of 30 files)\n\n</details>\n"
 },
 {
  "name": "S11d two emitters, mixed causes, deduped then rendered",
  "deduped": [
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "lookup_failed",
    "ruleTitles": [
     "Shared rule",
     "Only failed"
    ],
    "detail": "x"
   },
   {
    "kind": "RULE_CONTEXT_UNAVAILABLE",
    "reason": "repository_access",
    "ruleTitles": [
     "Shared rule"
    ],
    "detail": "y"
   }
  ],
  "notice": "\n\n<details>\n<summary>⚠️ 2 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Your Git host refused Kodus's credentials for this repository. Check that the Git integration is still connected and that its token can read the repository's contents, then comment `@kody review`.**\n\n- Shared rule\n\n**Reading the repository failed during this review. Comment `@kody review` to try again. If the same rules are skipped again, contact Kodus support.**\n\n- Only failed\n\n</details>\n"
 },
 {
  "name": "S15 old stored warning",
  "notice": "\n\n<details>\n<summary>⚠️ 2 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n- Legacy rule A\n- Legacy rule B\n\n</details>\n",
  "noticePtBR": "\n\n<details>\n<summary>⚠️ 2 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n- Legacy rule A\n- Legacy rule B\n\n</details>\n"
 },
 {
  "name": "S10/S11 pt-BR notice of a cause warning",
  "notice": "\n\n<details>\n<summary>⚠️ 1 Kody Rule(s) were not evaluated</summary>\n\nThese rules declare that they need repository context beyond this diff. The review could not retrieve it, so they were not judged on this pull request; a rule shown with a file count was judged on its other files:\n\n**Your Git host refused Kodus's credentials for this repository. Check that the Git integration is still connected and that its token can read the repository's contents, then comment `@kody review`.**\n\n- R (not evaluated on 1 of 3 files)\n\n</details>\n"
 },
 {
  "name": "judge calls (stub)",
  "count": 21
 }
]
~~~~~
