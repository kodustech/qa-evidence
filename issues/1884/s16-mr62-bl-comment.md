<!-- kody-business-logic -->
## Kody · Business Logic

**1234 · Lunch card payments at the cafeteria**
To fix: 1 missing requirement
<sub>Task read 2026-12-07 01:50 UTC · at `6c286b5`</sub>

| | Requirement | In this PR |
|---|---|---|
| ✅ **MET** | POST /lunch-cards/:code/charge with a mealOrderId deducts the meal price from the card balance; the balance never goes below zero (not enough balance: 422, nothing deducted). <sub>AC01</sub> | `src/lunch-cards/lunch-cards.controller.ts:10`, `src/lunch-cards/lunch-cards.service.ts:24`, `src/lunch-cards/lunch-cards.service.ts:28` · The endpoint looks up the card and the meal order, refuses with 422 when the balance is lower than the meal price (so the balance can reach exactly zero but never below), and only then deducts the price and saves. The refusal happens before any save and inside a transaction, so nothing is deducted. |
| ❌ **MISSING** | A card whose expiresAt is in the past is refused with 422 and the balance is unchanged. <sub>AC02</sub> | `src/lunch-cards/lunch-cards.service.ts:24` · The entity stores an expiresAt date, but the charge logic never compares it to the current time; only card existence, order existence and balance are checked. An expired card can therefore be charged without any 422. · **Do:** Before deducting, compare the card's expiresAt with the current time and throw an UnprocessableEntityException (422) when it is in the past, without saving the card, so the balance stays unchanged. |
| ✅ **MET** | Every charge writes a LunchCardCharge row with the meal order id, the amount charged and the remaining balance. <sub>AC03</sub> | `src/lunch-cards/lunch-card.entity.ts:22`, `src/lunch-cards/lunch-cards.service.ts:32` · Each successful charge inserts a LunchCardCharge row inside the same transaction, with the meal order id, the amount charged and the remaining balance after the deduction. |

<sub>Disagree with a line? Reply here and mention @kody. Fixed it? Comment `@kody -v business-logic` and this comment is updated.</sub>