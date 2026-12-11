# #1871 S1 — positive control on OpenRouter (Bitbucket claude-athena PR #44)

BYOK: credential `open_router`, model `deepseek/deepseek-v4-flash`, effort low, maxOutputTokens 16384, no fallback. Execution `37059b17` status **success** (13:46:52 → 13:49:43 UTC).
OpenRouter `/credits` total_usage 924.905687559 → 924.915748016 (**$0.0101**).

## Kody comments (raw markdown from the Bitbucket API)

### PR-level

```markdown
## Code Review Completed! 🔥

The code review was successfully completed based on your current configurations.




Kody Guide: Usage and Configuration


Interacting with Kody

- **Request a Review:** Ask Kody to review your PR manually by adding a comment with the `@kody start-review` command at the root of your PR.

- **Validate Business Logic:** Ask Kody to validate your code against business rules by adding a comment with the `@kody -v business-logic` command.

- **Provide Feedback:** Help Kody learn and improve by reacting to its comments with a 👍 for helpful suggestions or a 👎 if improvements are needed.




Current Kody Configuration


Review Options

The following review options are enabled or disabled:

| Options                        | Enabled |
|-------------------------------|---------|
| **Bug** | ✅ |
| **Performance** | ✅ |
| **Security** | ✅ |
| **Business Logic** | ✅ |



**[Access your configuration settings here.](https://qa.web.kodus.io/settings/code-review/global/general)**




<!-- kody-codereview-completed-1796996982979-u6ltdq3iksb -->
```

### qa1871/s1/late-fee.ts:20

```markdown
`kody|code-review` `bug` `severity-level|high`

**Off-by-one in loop condition leading to undefined access**

The off-by-one access to `invoices[invoices.length]` returns `undefined`, crashing every call with a non-empty array. Change `<=` to `<` in the loop condition.

Was this suggestion helpful? Reply with 👍 or 👎 to help Kody learn from this interaction.

```
👍
```

```
👎
```
```

### qa1871/s1/late-fee.ts:20

```markdown
`kody|code-review` **Prompt for LLM**: copy into your coding agent

```text
File qa1871/s1/late-fee.ts, line 20:

Off-by-one in loop condition leading to undefined access

Loop condition `i <= invoices.length` causes an off-by-one error: on the last iteration `i` equals `invoices.length`, so `invoices[i]` is `undefined` and accessing `undefined.paidAt` throws a TypeError at runtime, crashing the function on every call with a non-empty array. Change `<=` to `<`.
```
```

### qa1871/s1/late-fee.ts:13

```markdown
`kody|code-review` `bug` `severity-level|medium`

**Negative late fee for early payment or early check**

A negative `daysLate` gives early payers a credit instead of a zero fee. Clamp to zero with `Math.max(0, ...)` before computing the charge.

Was this suggestion helpful? Reply with 👍 or 👎 to help Kody learn from this interaction.

```
👍
```

```
👎
```
```

### qa1871/s1/late-fee.ts:13

```markdown
`kody|code-review` **Prompt for LLM**: copy into your coding agent

```text
File qa1871/s1/late-fee.ts, lines 13-15:

Negative late fee for early payment or early check

When `paidAt` or `today` is earlier than `dueDate` (early payment or early check), `Math.floor` preserves the negative sign, producing a negative late-fee amount. An early payer receives a monetary credit instead of a zero fee. Clamp `daysLate` to zero before computing the fee: `Math.max(0, Math.floor(...))`.

Suggested code:

const daysLate = Math.max(0, Math.floor((end.getTime() - invoice.dueDate.getTime()) / 86400000));
  // charge per started day
  return Math.round(invoice.amountCents * DAILY_LATE_FEE_RATE * daysLate);
```
```

## Log lines naming the model (observability_logs_ts, org filter, 13:46-13:50 UTC)

```
2026-12-11T13:47:10.472Z GeneralistAgentProvider [AGENT] Generalist finder settings for open_router:deepseek/deepseek-v4-flash: family=deepseek, maxSteps=20, synthesisRescue=true
2026-12-11T13:47:10.472Z CodeReviewAgent [AGENT] kodus-generalist-review-agent context window: 1000000 tokens for open_router:deepseek/deepseek-v4-flash
```

Note: `[LLM-SUCCESS]` is logged at debug level (`libs/llm/model-failover.ts`), so it is not in QA's logs; the model is proven by the agent lines above and the OpenRouter spend.