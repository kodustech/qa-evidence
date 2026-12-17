sartorijr92 

@kody start-review

---

sartorijr92 

## BYOK Configuration Required! 🔑

Your plan requires a Bring Your Own Key (BYOK) configuration to perform code reviews.

Please configure your API keys in [AI Providers](https://app.kodus.io/byok).

<!-- kody-codereview -->

---

sartorijr92 

@kody start-review

---

sartorijr92 

## Code Review Completed! 🔥

The code review was successfully completed based on your current configurations.



<details>
<summary>Kody Guide: Usage and Configuration</summary>

<details>
<summary>Interacting with Kody</summary>

- **Request a Review:** Ask Kody to review your PR manually by adding a comment with the `@kody start-review` command at the root of your PR.

- **Validate Business Logic:** Ask Kody to validate your code against business rules by adding a comment with the `@kody -v business-logic` command.

- **Provide Feedback:** Help Kody learn and improve by reacting to its comments with a 👍 for helpful suggestions or a 👎 if improvements are needed.

</details>

<details>
<summary>Current Kody Configuration</summary>

<details>
<summary>Review Options</summary>

The following review options are enabled or disabled:

| Options                        | Enabled |
|-------------------------------|---------|
| **Bug** | ✅ |
| **Performance** | ✅ |
| **Security** | ✅ |
| **Business Logic** | ✅ |

</details>

**[Access your configuration settings here.](https://qa.web.kodus.io/settings/code-review/global/general)**

</details>
</details>

<!-- kody-codereview-completed-1797531951866-7klr6z5xocw -->
<!-- kody-codereview -->
&#8203;

---

sartorijr92 src/lateFee.ts

![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE)


**Late fee uses Math.max, making the 10% cap a minimum charge**

`Math.max` turns 10% of the invoice amount into a minimum charge, so every unpaid invoice, even one not yet due or a day late, is charged 0.1 * amountCents. Switch to `Math.min(fee, invoice.amountCents * 0.1)` to enforce the stated 10% ceiling.



<details>
<summary>Prompt for LLM</summary>

````text
File src/lateFee.ts, line 11:

Late fee uses Math.max, making the 10% cap a minimum charge

`Math.max` makes 10% of the invoice amount a minimum fee rather than a cap, so every unpaid invoice — including ones not yet due (days <= 0) or only one day late (0.1%) — is charged 0.1 * amountCents. It must be `Math.min(fee, invoice.amountCents * 0.1)` to enforce the stated 10% ceiling.

Suggested code:

return Math.min(Math.max(fee, 0), invoice.amountCents * 0.1);
````

</details>


<sub>Talk to Kody by mentioning @kody</sub>


<sub>Was this suggestion helpful? React with 👍 or 👎 to help Kody learn from this interaction.</sub>

<!-- kody-codereview -->&#8203;
&#8203;

---

sartorijr92 src/lateFee.ts

![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE)


**Late fee days not clamped to zero before fee calculation**

An invoice whose `dueDate` is after `today` yields negative `days` and therefore a negative `fee`, a credit hidden only by the `Math.max` bug and exposed once the cap is fixed. Clamp `days` with `Math.max(0, days)` before computing the fee.



<details>
<summary>Prompt for LLM</summary>

````text
File src/lateFee.ts, lines 9-10:

Late fee days not clamped to zero before fee calculation

`days` is not clamped at 0, so for an invoice whose `dueDate` is after `today` it is negative and `fee` is negative (a credit) — currently hidden by the `Math.max` bug, but once the cap is corrected it miscalculates early invoices. Clamp with `Math.max(0, days)` before computing the fee.

Suggested code:

const days = Math.max(0, Math.floor((today.getTime() - invoice.dueDate.getTime()) / DAY_MS));
const fee = invoice.amountCents * DAILY_RATE * days;
````

</details>


<sub>Talk to Kody by mentioning @kody</sub>


<sub>Was this suggestion helpful? React with 👍 or 👎 to help Kody learn from this interaction.</sub>

<!-- kody-codereview -->&#8203;
&#8203;

---

sartorijr92 src/lateFee.ts

![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE)


**averageFee returns NaN for empty invoice arrays**

An empty array makes `averageFee` divide by zero, returning `NaN` that propagates into any caller aggregating fees. Return 0 early when `invoices` is empty.



<details>
<summary>Prompt for LLM</summary>

````text
File src/lateFee.ts, lines 14-16:

averageFee returns NaN for empty invoice arrays

`averageFee` divides by `invoices.length` without checking for an empty array, so `averageFee([], today)` returns `Math.round(0 / 0)` = `NaN`, which propagates into any caller aggregating fees. Return 0 early when the array is empty.
````

</details>


<sub>Talk to Kody by mentioning @kody</sub>


<sub>Was this suggestion helpful? React with 👍 or 👎 to help Kody learn from this interaction.</sub>

<!-- kody-codereview -->&#8203;
&#8203;