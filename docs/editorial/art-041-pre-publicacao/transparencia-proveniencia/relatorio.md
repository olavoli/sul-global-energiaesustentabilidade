# ART-041 — Nota de Transparência e proveniência

Atualização em 16/12/2026, branch `codex/art-041-integracao`, worktree isolada informada pelo responsável.

## Alterações

- `aiDisclosure`: substituído literalmente pelos dois parágrafos aprovados nesta conversa, com redação, pontuação e ferramentas preservadas. Cópia literal em `nota-aprovada.txt`.
- `cover.credit` e `credit` dos dois `<Figure>`: identificam Sul Global Energia e Sustentabilidade como responsável pela produção, preservando Nano Banana 3.0, Microsoft PowerPoint (PPTX) e ChatGPT nas contribuições correspondentes.
- `imageRequirements.origin` e `imageRequirements.credit` do briefing: produção interna declarada, com referência à evidência. Inventário `imagens.json` vincula cada PNG à mesma declaração.
- Evidência em `declaracao-producao-interna.json`: autoria da declaração registrada somente pela função conhecida de responsável editorial. Não foi inventado um signatário nominal, licença, data de geração ou autorização de publicação.
- Sincronizados os metadados da prévia e o índice gerado. `AiEditorialCredit`, componentes e estrutura da rota não foram alterados.

## Preservações e limites

Conferência antes/depois confirma que os únicos campos alterados do frontmatter são `aiDisclosure` e `cover.credit`. No corpo MDX somente os dois atributos `credit` foram atualizados; texto científico, 20 referências e URLs, autoria, título, pontos-chave, destaque e posições das imagens continuam idênticos. Os três PNGs têm SHA-256 idêntico ao original.

Produção interna é evidência de proveniência fornecida pelo responsável, não comprovação de licença contratual. Condições dos serviços utilizados e eventuais direitos de terceiros/logotipo continuam pendentes. Capa e figuras mantêm `license: unknown`; não se inferiu titularidade ou exclusividade. `conflictsOfInterestEvaluated: false`, `researchStatus: fact-checking`, `status: draft` e `draftStage: writing` preservados. Sem `approvedAt`/`publishedAt`, merge ou deploy.

## Validações desta rodada

- 52 testes aprovados, 0 falhas, 461 asserções em 7 arquivos.
- Geração e validação de conteúdo aprovadas; avisos de licença desconhecida mantidos.
- Nota confrontada literalmente com o texto aprovado; teste cobre também créditos, licença pendente e conflitos não avaliados.
- `git diff --check` sem erros.
- `content:publish-check` e `research:validate` continuam bloqueados pelos controles documentais/editoriais existentes. A declaração de produção não encerra esses gates.

TypeScript, ESLint e build completos não foram repetidos nesta mudança de nota/créditos; os resultados anteriores permanecem históricos, sem alegação de nova execução.

Diff desta rodada: [alteracoes.patch](alteracoes.patch). Resultados estruturados: [validacoes.json](validacoes.json). A declaração de produção atualiza a proveniência dos documentos anteriores; as exigências remanescentes de direitos e avaliação de conflitos continuam válidas.
