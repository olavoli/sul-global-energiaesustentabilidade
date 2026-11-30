# ART-040 — Repetição da suíte e comparação com a base

Data: 29/11/2026. Sem mudanças em timeouts, fixtures, permissões de symlink ou configurações globais. Sem chamadas pagas; testes de tradução usam transportes fictícios.

| Execução | Aprovados | Falhas | Verificações |
|---|---:|---:|---:|
| Branch ART-040, suíte integral | 1201 | 18 | 10717 |
| Base 070364b, suíte integral | 1208 | 7 | 10621 |
| Testes específicos | 32 | 0 | 573 |

A diferença de quatro testes entre as suítes corresponde ao arquivo novo de regressão do ART-040. Nenhuma falha ocorre nesse arquivo. 6 falhas da branch se repetem nominalmente na base. As demais **não estão diagnosticadas**; identidade de código não é prova suficiente de ausência de regressão por tempo/ambiente. A suíte global permanece reprovada.

| Arquivo | Teste da branch | Resultado da comparação |
|---|---|---|
| scripts/i18n-operations/automatic-safety.test.ts | pending identical publication can recover without replacing artifacts or paying again | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic-safety.test.ts | generated public index accepts technical attestation and excludes outdated automatic editions | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic-safety.test.ts | public routes admit technical editions but not pending or fake-human records | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | complete offline discovery translation validation and publication are idempotent | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | source change schedules updated editions rather than claiming stale translations current | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | a failed publication resumes from complete run without another paid call | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | bounded known-usage retry reserves a second attempt in contingency | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | historical unknown billing remains unknown and fully reserved under explicit covered policy | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | unknown network dispatch is quarantined across restarts without repeating it | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | durable checkpoint failure stops before transport | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | attestation rejects content tampering and never fabricates human approval | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/automatic.test.ts | an unresolved article does not starve the next article | Não reproduzida na execução atual da base. Timeout/instabilidade ainda sem diagnóstico causal; não certificada como preexistente nem como regressão do artigo. |
| scripts/i18n-operations/editorial-policy.test.ts | end-to-end: candidates, build validation, local installation, idempotence and exact rollback | Reproduzida nominalmente na base. |
| scripts/i18n-operations/meaning.test.ts | complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy | Reproduzida nominalmente na base. |
| scripts/i18n-operations/operations.test.ts | complete simulated calls persist usage and only create nonpublic pending drafts | Reproduzida nominalmente na base. |
| scripts/i18n-operations/policy-cycle.test.ts | actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout | Reproduzida nominalmente na base. |
| scripts/i18n-operations/policy-cycle.test.ts | standalone offline simulation and cost planner initialize without import cycles or credentials | Reproduzida nominalmente na base. |
| scripts/i18n-operations/state-copy.test.ts | symlink state is rejected and no unrelated target history is deleted | Reproduzida nominalmente na base. |

## Seis falhas históricas

Os seis nomes e o diagnóstico detalhado estão preservados em `diagnostico-testes-encerramento.md`. Todos se repetiram também nesta nova base: editorial-policy (separador de caminho), meaning (timeout), operations (separador de caminho), duas falhas em policy-cycle (preparação do checkout/symlink) e state-copy (EPERM no symlink). O sétimo erro desta base foi `provider authentication rejection is recorded and cannot be retried automatically`; ele não falhou nesta execução da branch, evidenciando variabilidade adicional.

## Integridade do teste e limitação do diagnóstico

Os arquivos de todos os testes que falharam têm hashes idênticos aos da base (lista no JSON), assim como package.json e bun.lock. Nenhum runtime foi alterado. As falhas adicionais na branch foram predominantemente timeouts de 5 segundos, além de um caso de recuperação de publicação com falha mais tardia. Não foi aumentada a duração permitida nem repetida a suíte até obter resultado verde. A execução integral foi comparada com uma execução integral da base, sem build concorrente nesta última; a primeira execução da branch se sobrepôs parcialmente ao lint/build, de modo que carga concorrente é uma hipótese, não causa comprovada.

O erro de symlink continua reproduzido na base e na branch. O teste tenta criar um link e recebe EPERM; não chega a avaliar integralmente a função protegida. A rejeição assíncrona posterior ao timeout foi documentada na etapa anterior. Nenhuma configuração de Windows foi alterada e o motivo específico da restrição do sistema não foi certificado.

TypeScript, ESLint final, compilação MDX/build de produção, schema do briefing e integridade passaram. O ART-040 continua draft/writing, ausente do repositório público, sitemap e RSS. Não há autorização inferida para ignorar os erros globais.
