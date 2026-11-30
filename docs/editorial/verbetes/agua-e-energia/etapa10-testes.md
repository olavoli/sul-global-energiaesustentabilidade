# Etapa 10 — diagnóstico técnico

A suíte integral foi executada: 1.198 aprovados, 32 falhas, um erro adicional; 1.230 testes / 143 arquivos. Não está integralmente aprovada no Windows. A primeira execução coincidiu com build/typecheck, possível fator de contenção, sem atribuição causal definitiva. A repetição posterior dos arquivos afetados apresentou 119 aprovados e dez falhas em 129 testes / dez arquivos. Não houve alteração de timeout, fixture, permissões ou asserções para mascarar falhas.

Base rastreada limpa e de mesmo SHA e dependências: e9975d7, árvore tag-verbetes-etapa5. Seus arquivos de código rastreados estão limpos; documentos locais não rastreados não foram alterados. A tentativa integral na base reproduziu falhas de caminhos/symlink e timeout, mas terminou com GetQueuedCompletionStatusEx (735) ERROR_ABANDONED_WAIT_0 após kit-client.workerd.test.ts. Portanto, não há resumo integral aprovado da base. O erro nativo é evidência ambiental; sua causa raiz não foi estabelecida.

As falhas determinísticas de separadores de caminho e EPERM estão presentes na base. Os timeouts variam entre execuções. O teste source change schedules... passou isoladamente na branch e apresentou timeout em outra execução isolada da base. Os testes interrupted provider... e failure to persist diagnostics... passaram juntos isoladamente (2/2). As fixtures de automatic-fixtures.test.ts copiam um conjunto explícito de arquivos que não inclui os novos arquivos do verbete. Scripts, runtime, package.json e bun.lock não foram alterados. Não foi identificada regressão relacionada ao verbete; não se declara diagnóstico completo da instabilidade.

## Matriz nominal

| Arquivo / teste | Integral branch | Base | Repetição | Diagnóstico |
|---|---|---|---|---|
| scripts\i18n-cloudflare-experiment\offline-e2e.test.ts — six synthetic replies assemble and compile complete EN ES without public writes or historical mutations | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-cloudflare-experiment\offline-e2e.test.ts — offline quality failure unchanged never implies publication approval | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\automatic.test.ts — source change schedules updated editions rather than claiming stale translations current | fail | pass | fail | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\automatic.test.ts — a failed publication resumes from complete run without another paid call | fail | pass | fail | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\automatic.test.ts — bounded known-usage retry reserves a second attempt in contingency | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\batch.test.ts — two articles share atomic reservation with no double counting and independent drafts | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\batch.test.ts — supervised pause resumes pending articles without redispatching completed work | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\batch.test.ts — authentication 403 stops the batch, retains all reserves and forbids retry | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\batch.test.ts — network interruption never records fabricated zero usage | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\batch.test.ts — historical reconciled dispatch with unknown billing blocks new batch before network | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\batch.test.ts — article ceiling includes previous reservations | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\editorial-policy.test.ts — end-to-end: candidates, build validation, local installation, idempotence and exact rollback | fail | fail | fail | Windows path separator assertion |
| scripts\i18n-operations\editorial-policy.test.ts — source-based lookup and installation preserve existing translated slugs and canonicals | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\free-only.test.ts — simulated free EN ES uses existing financial reservations and creates only pending drafts | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\free-only.test.ts — free preflight blocks paid account without dispatch or financial writes | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\free-only.test.ts — accounting becomes uncertain between calls: no second inference | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\free-only.test.ts — free execution lock excludes concurrent execution | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\free-only.test.ts — exhaustion discovered between calls prevents further dispatch | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\free-provider-limit.test.ts — single EN validates before any ES call; provider responses remain private and pending | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\free-provider-limit.test.ts — missing neurons remain unknown; valid tokens and structures can still complete on Free | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\meaning.test.ts — meaning planning and prompt require all quote pairs without rewriting MDX | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\meaning.test.ts — meaning parser rejects duplicate/missing IDs, incomplete JSON and uncertain final evidence | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\meaning.test.ts — free meaning execution records reserve/dispatch/usage and resumes without duplicate requests | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\meaning.test.ts — a network failure is retained and never retried; no zero billing fabricated | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\meaning.test.ts — free quota exhaustion stops before HTTP | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\meaning.test.ts — meaning reservations cannot exceed the accumulated article budget | fail | pass | pass | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\meaning.test.ts — complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy | fail | fail | fail | timeout instability; no fixture or runtime changes |
| scripts\i18n-operations\operations.test.ts — complete simulated calls persist usage and only create nonpublic pending drafts | fail | fail | fail | Windows path separator assertion |
| scripts\i18n-operations\operations.test.ts — failure to persist diagnostics never replaces provider error or rewrites uncertain checkpoint | fail | pass | pass | passed isolated (2/2); cross-test instability, root cause not established |
| scripts\i18n-operations\policy-cycle.test.ts — actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout | fail | fail | fail | Windows symlink EPERM |
| scripts\i18n-operations\policy-cycle.test.ts — standalone offline simulation and cost planner initialize without import cycles or credentials | fail | fail | fail | Windows symlink EPERM |
| scripts\i18n-operations\state-copy.test.ts — symlink state is rejected and no unrelated target history is deleted | fail | fail | fail | Windows symlink EPERM |
| scripts\i18n-operations\operations.test.ts — interrupted provider requires reconciliation, preserves full reserve, no retry or output | pass | pass | fail | passed isolated (2/2); cross-test instability, root cause not established |
| scripts\i18n-operations\policy-cycle.test.ts — fresh mocked translations are staged once and resumed from private checkpoints under the daily quota | pass | pass | fail | timeout instability; no fixture or runtime changes |

## Controles satisfatórios

- 68 testes específicos/regressão, zero falhas, 4.325 asserções, 11 arquivos. Hash aprovado, sete fontes e quatro verbetes anteriores preservados.
- TypeScript, ESLint e build de produção aprovados. Geração editorial: zero erros, 27 avisos preexistentes de outros conteúdos.
- Renderização em 1440/768/390: sem overflow ou erro JavaScript; índice responsivo e foco de teclado; aprovação visível, sem aviso de protótipo.
- HTTP 200 local, robots index/follow, canonical original, presença no sitemap e alternates sem alteração. A regressão completa das 107 tags verifica também hreflang/x-default e EN/ES.
- Sem alterações em artigos, regras SEO ou quatro textos existentes.

O CI Linux quality e visual no SHA final do PR é obrigatório e será informado no relatório ao responsável. Nenhum resultado parcial Windows substitui esse gate. Não executar merge ou deploy nesta etapa.
