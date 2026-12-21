# S14: real recentReviewsCheck (apps/api/src/doctor/checks/reviews.checks.ts) with 4 runs per kind, parent 2d7c1466cb vs merge 3fe3689b81
## parent
~~~~~json
{
 "4 runs RULE_JUDGED_ON_DIFF": [
  {
   "check": "reviews.other_losses",
   "status": "info",
   "title": "4 of 4 reviews recorded other losses (RULE_JUDGED_ON_DIFF).",
   "fix": "Open the review timeline of those pull requests in the dashboard for the details."
  }
 ],
 "4 runs RULE_CONTEXT_UNAVAILABLE": [
  {
   "check": "reviews.kody_rules",
   "status": "warn",
   "title": "4 of 4 reviews did not apply every Kody Rule.",
   "fix": "Rules that need the repository fail without it (see the sandbox line); otherwise check the worker logs for \"PARTIAL judge-shard failure\".",
   "impact": "The rules that were skipped could not flag anything on those pull requests."
  }
 ]
}
~~~~~
## merge
~~~~~json
{
 "4 runs RULE_JUDGED_ON_DIFF": [
  {
   "check": "reviews.kody_rules_on_diff",
   "status": "info",
   "title": "4 of 4 reviews judged some Kody Rules that look up symbol references on the diff alone.",
   "fix": "Nothing to configure: the review records which rules and files in its details.",
   "impact": "Where the change named no definition to search for, those rules saw no other uses of the code it touches."
  }
 ],
 "4 runs RULE_CONTEXT_UNAVAILABLE": [
  {
   "check": "reviews.kody_rules",
   "status": "warn",
   "title": "4 of 4 reviews did not apply every Kody Rule.",
   "fix": "The review's details name why each rule was skipped: the Git host refused Kodus's credentials (reconnect the Git integration) or its network (see the sandbox line), or the repository could not be read. Otherwise check the worker logs for \"PARTIAL judge-shard failure\".",
   "impact": "The rules that were skipped could not flag anything on those pull requests."
  }
 ]
}
~~~~~
