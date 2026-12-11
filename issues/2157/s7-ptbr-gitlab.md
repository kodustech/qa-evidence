# #2157 S7 — pt-BR review on GitLab (claude-ares MR !3, C#), QA 2026-12-11

Team `language_config` set to `pt-BR` for the review (before: no row, default en-US; restored by deleting the row afterwards, `find-by-key` 404 again). Log: `[AGENT] kodus-generalist-review-agent prompt context: … language=pt-BR`; `[AGENT] Formatted 4/4`; `[AGENT] Shaped 4 … (capped 0, titles rewritten 0, titles cut 0)`, writingGuidelines saved-default.

MR: https://gitlab.com/sartorijr/claude-ares/-/merge_requests/3

| anchor (new_line) | title (as posted) | body words / chars / sentences | line refs in body | Prompt title == title |
|---|---|---|---|---|
| 43 | Inverted expiry comparison allows expired members and blocks valid ones | 30 / 243 / 2 | none | True |
| 58 | async void lambda in List.ForEach makes OpenAllGatesAsync return early | 36 / 262 / 2 | none | True |
| 49 | Check-in does read-modify-write without concurrency control or idempotency | 28 / 216 / 2 | none | True |
| 49 | Visit count is persisted before the turnstile opens, so failed opens still count | 32 / 242 / 2 | none | True |

## Bodies (as posted)

- **Inverted expiry comparison allows expired members and blocks valid ones** — A comparação invertida faz `now < member.MembershipExpiresAt` recusar membros com assinatura válida e liberar os expirados no `else`, bloqueando check-ins legítimos. A condição deve ser `member.IsSuspended || now > member.MembershipExpiresAt`.
- **async void lambda in List.ForEach makes OpenAllGatesAsync return early** — O lambda `async` vira `async void` em `List<T>.ForEach`, então `OpenAllGatesAsync` retorna antes de qualquer `_turnstile.OpenAsync` concluir e exceções escapam sem observação. Trocar por `foreach` com `await` para que o método só retorne após abrir cada catraca.
- **Check-in does read-modify-write without concurrency control or idempotency** — Dois check-ins simultâneos passam na validação e contam só uma visita, abrindo a catraca duas vezes. Adicione atualização atômica de `member.VisitsThisMonth` e idempotência por cartão antes de `_turnstile.OpenAsync`.
- **Visit count is persisted before the turnstile opens, so failed opens still count** — Se `_turnstile.OpenAsync` falhar, o incremento de `member.VisitsThisMonth` já foi enviado por `SaveAsync`, registrando uma entrada que não ocorreu. Mova `OpenAsync` para antes do incremento/save ou reverta a contagem quando a abertura falhar.

Every title is in English while the body and the Prompt for LLM text are in Portuguese. Defect lines in the fixture: 43 (`now < member.MembershipExpiresAt`), 58 (`ForEach(async …)`), 49-50 (read-modify-write); every comment is anchored on its defect line here (each range starts on it).