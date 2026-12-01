# Homologação técnica — verbetes EN/ES

## Escopo

Schema aceita pt-BR, en e es, sem defaults novos. Chaves PT e seus hashes permanecem; EN/ES usam en--SLUG-PT e es--SLUG-PT. CLI existente aceita --locale. Registros, aprovação, autorização, journals, validação e relatórios são isolados por essa chave. Endereços públicos vêm das edições existentes da taxonomia. Não há rotas novas, cadastro científico publicado ou workflow paralelo.

Renderização e referências são localizadas; artigos são obtidos pelo catálogo atual, respeitando resumos e idiomas reais. Apenas verbetes aprovados do idioma exato são buscados. Título/descrição/OG podem usar o texto aprovado; canonical, hreflang, robots e sitemap não mudam. PT não herda metadados internacionais.

## Verificações

Suíte direcionada final do workflow: **181 testes aprovados, zero falhas, 5804 asserções, 19 arquivos**. Os 16 testes internacionais incluem os dez casos científicos e as duas simulações completas por idioma.

- Dez casos reais do pacote: schema, fontes, hashes, aprovação por idioma, alteração posterior, geração e renderização. Simulações de duas interações EN/ES usam adaptadores sintéticos e diretórios temporários; nenhuma operação GitHub/Cloudflare real é chamada.
- Sete verbetes PT, textos, fontes e hashes idênticos; digest do catálogo: 1a47692d166f7b82e4ffbe01b22d053d3957608677222f1357c330e048856648.
- 107 tags publicadas PT: 40 indexáveis e 67 noindex. EN e ES mantêm 107 temas com artigos, 39 indexáveis e 68 noindex cada. Comparação de metadados dos 107 temas EN/ES preserva canonical, hreflang e robots, inclusive simulando aprovação das dez propostas.
- TypeScript e ESLint finais aprovados. Build de produção aprovado. Geração não alterou os índices públicos.
- 40 testes de navegador aprovados: dez propostas em quatro larguras (1440, 768, 390, 360 px). Conferem definição literal, duas ou três fontes conforme o registro, cartões automáticos, foco/teclado, imagens decodificadas e ausência de overflow. Capturas anexadas ao relatório Playwright, sem aprovação editorial humana de screenshots.
- A primeira execução integral Windows: 1306 aprovados, 14 falhas e um erro; 1320 testes. Não se declara aprovação integral local. A comparação dos nove arquivos afetados foi sequencial: base 107/7 com um erro; branch 87/27 com três erros (114 testes em cada). Timeouts, caminhos Windows e symlink/EPERM aparecem na base e na branch. Não se alteraram timeouts, permissões, fixtures, asserções ou configurações para obter aprovação.
- A diferença de contagens Windows não é prova de regressão nem de ausência de regressão; o quadro abaixo mantém a distinção por teste. CI Linux integral quality e visual no SHA final é obrigatório para a homologação.

## Comparação individual Windows

| Teste | Arquivo | Integral branch | Subconjunto base | Subconjunto branch | Evidência de falha na branch |
|---|---|---|---|---|---|
| two articles share atomic reservation with no double counting and independent drafts | scripts/i18n-operations/batch.test.ts | pass | pass | fail | Timeout de 5000 ms |
| supervised pause resumes pending articles without redispatching completed work | scripts/i18n-operations/batch.test.ts | pass | pass | fail | Timeout de 5000 ms |
| authentication 401 stops the batch, retains all reserves and forbids retry | scripts/i18n-operations/batch.test.ts | pass | pass | fail | Timeout de 5000 ms |
| authentication 403 stops the batch, retains all reserves and forbids retry | scripts/i18n-operations/batch.test.ts | pass | pass | fail | Timeout de 5000 ms |
| new unexpected ledger records stop resume | scripts/i18n-operations/batch.test.ts | pass | pass | fail | Timeout de 5000 ms |
| crash before first dispatch can resume using existing allocations without a second reservation | scripts/i18n-operations/batch.test.ts | fail | pass | fail | Timeout de 5000 ms |
| foreign valid ledger event after pause stops resumed batch | scripts/i18n-operations/batch.test.ts | pass | pass | fail | Timeout de 5000 ms |
| batch is deterministic; unresolved article is isolated without blocking valid editions | scripts/i18n-operations/editorial-policy.test.ts | pass | pass | fail | Timeout de 5000 ms |
| end-to-end: candidates, build validation, local installation, idempotence and exact rollback | scripts/i18n-operations/editorial-policy.test.ts | fail | fail | fail | Timeout de 5000 ms |
| authorization, stale plans and forged candidate payloads are rejected | scripts/i18n-operations/editorial-policy.test.ts | pass | pass | fail | Timeout de 5000 ms |
| source-based lookup and installation preserve existing translated slugs and canonicals | scripts/i18n-operations/editorial-policy.test.ts | pass | pass | fail | Timeout de 5000 ms |
| free meaning execution records reserve/dispatch/usage and resumes without duplicate requests | scripts/i18n-operations/meaning.test.ts | pass | pass | fail | Timeout de 5000 ms |
| a network failure is retained and never retried; no zero billing fabricated | scripts/i18n-operations/meaning.test.ts | pass | pass | fail | Timeout de 5000 ms |
| complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy | scripts/i18n-operations/meaning.test.ts | fail | fail | fail | Timeout de 5000 ms |
| provider authentication rejection is recorded and cannot be retried automatically | scripts/i18n-operations/meaning.test.ts | pass | pass | fail | Timeout de 5000 ms |
| concurrent meaning executions cannot duplicate a dispatch | scripts/i18n-operations/meaning.test.ts | pass | pass | fail | Timeout de 5000 ms |
| financial authorization is exact, separate, and contingency-specific | scripts/i18n-operations/operations.test.ts | pass | pass | fail | Timeout de 5000 ms |
| complete simulated calls persist usage and only create nonpublic pending drafts | scripts/i18n-operations/operations.test.ts | fail | fail | fail | Timeout de 5000 ms |
| interrupted provider requires reconciliation, preserves full reserve, no retry or output | scripts/i18n-operations/operations.test.ts | pass | pass | fail | Timeout de 5000 ms |
| failed decoding still accounts reported usage before reconciliation | scripts/i18n-operations/operations.test.ts | pass | pass | fail | Timeout de 5000 ms |
| source or code change invalidates the exact plan before any dispatch | scripts/i18n-operations/operations.test.ts | pass | pass | fail | Timeout de 5000 ms |
| request failure records safe diagnostics and blocks duplicate dispatch without reconciliation | scripts/i18n-operations/operations.test.ts | pass | pass | fail | Timeout de 5000 ms |
| cycle publishes existing validated drafts in simulation, isolates missing sources and skips CURRENT editions | scripts/i18n-operations/policy-cycle.test.ts | fail | pass | fail | Timeout de 5000 ms |
| hosted cycle refuses external execution without explicit enablement and verified history | scripts/i18n-operations/policy-cycle.test.ts | fail | pass | pass | — |
| actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout | scripts/i18n-operations/policy-cycle.test.ts | fail | fail | fail | Timeout de 5000 ms |
| fresh mocked translations are staged once and resumed from private checkpoints under the daily quota | scripts/i18n-operations/policy-cycle.test.ts | fail | fail | fail | Timeout de 5000 ms |
| standalone offline simulation and cost planner initialize without import cycles or credentials | scripts/i18n-operations/policy-cycle.test.ts | fail | fail | fail | Timeout de 5000 ms |
| automatic production receives a protected D1 identifier and read-only smoke configuration | scripts/i18n-operations/production-workflow.test.ts | fail | pass | pass | — |
| existing ledger/head and nested artifacts must be overwritten byte-for-byte | scripts/i18n-operations/state-copy.test.ts | fail | pass | pass | — |
| symlink state is rejected and no unrelated target history is deleted | scripts/i18n-operations/state-copy.test.ts | fail | fail | fail | Windows: symlink/EPERM |
| curadoria pública e ativação segura > 26 apply altera somente arquivo de catálogo informado | scripts/newsroom/newsroom-curation.test.ts | fail | pass | pass | — |
| cliente real funciona no workerd com fetch nativo e injetado, sem saída externa | src/lib/newsletter/kit-client.workerd.test.ts | fail | pass | pass | — |

## Pacote científico e decisão

As dez definições e fontes foram preservadas literalmente. A normalização pelo schema oficial alterou a ordem de campos dos objetos de revisão e os hashes preliminares, antes de qualquer aprovação humana. A tabela antes/depois está em revisao-editorial.md. revisoes-e-evidencias.json contém os hashes oficiais e os preliminares para rastreabilidade. propostas-autorizacao.json reutiliza decisionTemplate oficial, com placeholders explícitos e sem assinatura. Não é autorização de execução.

Os dez textos continuam prototype e editorialReviewedAt null, fora do cadastro público. A publicação futura exige a aprovação científica específica e autorização válida; pode haver uma declaração humana que abranja explicitamente o pacote, mas os registros e gates permanecem individuais por tema/idioma. Lote automático não foi adicionado. A regra de baseline produção=main permanece; eventual regularização técnica exige escopo autorizado, sem contornar o gate.

## Preservação e limites

Nenhum artigo, tradução, taxonomia, registro aprovado, índice gerado, binding, secret, política de indexação, arquivo de produção ou workflow CI foi alterado. Sem migração, inferência paga, merge ou deploy. O PR contém infraestrutura, testes, documentação e propostas não públicas para revisão; não publica os dez textos.
