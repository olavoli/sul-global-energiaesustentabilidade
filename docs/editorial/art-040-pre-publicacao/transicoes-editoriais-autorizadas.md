# ART-040 — Transições editoriais autorizadas

O responsável editorial confirmou a avaliação de conflitos e declarou não haver conflitos a informar. O resultado está em conflictsOfInterestEvaluated=true e no texto de editorialRisks do briefing. A data da avaliação humana não foi informada; não foi criada.

Antes das transições, os checks quality e visual do commit b09460143b1f752c122d03af42b54e4a495b5d82 concluíram com sucesso: https://github.com/olavoli/sul-global-energiaesustentabilidade/actions/runs/46339527950. A suíte CI Linux teve 1.219 testes aprovados e zero falhas; build e smokes também passaram. Falhas Windows permanecem documentadas e não foram mascaradas.

Com base nessa evidência e nas autorizações humanas já registradas, foi encerrado o impedimento técnico do briefing. evaluateResearch retornou zero bloqueadores, permitindo researchStatus ready-for-writing e draftStage review-ready. As transições draft → review → approved foram executadas pelas funções oficiais prepareStatusChange/persistStatusChange do repositório.

Estado editorial: **approved**. approvedAt: **2026-11-29**, data-calendário da operação em America/Sao_Paulo, não data inventada da avaliação humana. publishedAt: ausente. publishCheck em contexto oficial retornou zero bloqueadores editoriais; isso não autoriza publicação ou deploy.

O corpo MDX, as 25 referências, créditos, quatro imagens e Nota de Transparência foram preservados. O teste específico do ART-040 foi ajustado apenas para o novo estado administrativo aprovado e passou a exigir approvedAt; continua exigindo publishedAt ausente e exclusão do artigo do catálogo público. Nenhum teste de i18n/Miniflare, fixture, timeout ou permissão foi alterado.

Após as transições, 57 testes selecionados passaram, com zero falhas e 636 verificações. O commit administrativo resultante deve ter quality e visual aprovados antes de ser tratado como release pronto; o resultado anterior nunca é atribuído automaticamente a outro SHA. Os checks do SHA atual podem ser conferidos no [PR #40](https://github.com/olavoli/sul-global-energiaesustentabilidade/pull/40).

O PR permanece em rascunho e não será integrado nesta etapa. Nenhum published, merge, deploy ou envio social foi executado. A publicação do ART-040 requer autorização expressa posterior.
