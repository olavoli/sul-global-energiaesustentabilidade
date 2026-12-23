# ART-042 — Diagnóstico Windows

Bun1.3.14, Windows, mesma base e lockfile, sem alterações de permissões ou timeouts. Execução integral da branch:1381/1388 aprovados; base:1365/1381 aprovados,16 falhas e1 erro. Os sete testes adicionais são os novos testes de preservação do ART-042.

| Arquivo / teste | Base | Branch | Diagnóstico |
|---|---|---|---|
| `scripts/i18n-cloudflare-experiment/offline-e2e.test.ts` — six synthetic replies assemble and compile complete EN ES without public writes or historical mutations | Falha reproduzida | Falha | Problema de ambiente/fixture; detalhes no JSON. |
| `scripts/i18n-operations/editorial-policy.test.ts` — end-to-end: candidates, build validation, local installation, idempotence and exact rollback | Falha reproduzida | Falha | Separador de caminho Windows: a asserção existente espera barras / e recebe \. |
| `scripts/i18n-operations/meaning.test.ts` — complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy | Falha reproduzida | Falha | Timeout de5000ms; não prova regressão. |
| `scripts/i18n-operations/operations.test.ts` — complete simulated calls persist usage and only create nonpublic pending drafts | Falha reproduzida | Falha | Separador de caminho Windows: a asserção existente espera barras / e recebe \. |
| `scripts/i18n-operations/policy-cycle.test.ts` — actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout | Falha reproduzida | Falha | EPERM na criação de symlink de fixture Windows; não houve mudança de permissões. |
| `scripts/i18n-operations/policy-cycle.test.ts` — standalone offline simulation and cost planner initialize without import cycles or credentials | Falha reproduzida | Falha | EPERM na criação de symlink de fixture Windows; não houve mudança de permissões. |
| `scripts/i18n-operations/state-copy.test.ts` — symlink state is rejected and no unrelated target history is deleted | Falha reproduzida | Falha | EPERM na criação de symlink de fixture Windows; não houve mudança de permissões. |

Reteste dos mesmos seis arquivos: branch71 aprovados/6 falhas/1 erro; base66 aprovados/11 falhas. O teste offline-e2e deixou de falhar na branch; outros timeouts variam. A divergência da lista de artigos com bibliografia manual foi corrigida adicionando apenas o novo slug à expectativa, mantendo todas as verificações anteriores.

O CI Linux do PR final é uma verificação separada. Nenhuma falha Windows foi convertida em aprovação e nenhuma asserção foi removida para mascará-la.
