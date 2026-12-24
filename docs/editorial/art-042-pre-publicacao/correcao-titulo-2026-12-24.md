# ART-042 — Correção editorial de título e subtítulo

Data editorial: 24/12/2026. Base: `7a3f406f902a2469097b3458d4fa4cbebdc14bfe` (PR #58 publicado).

A solicitação desta conversa autoriza preparar a correção para conferência em PR. Não autoriza merge ou deploy desta correção. Os registros anteriores de aprovação são históricos e não foram reescritos.

| Campo      | Publicado pelo PR #58                                                                | Correção solicitada                                                                  |
| ---------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `title`    | A segunda vida dos metais                                                            | Baterias de lítio: a transição energética está preparada para reciclar o que produz? |
| `subtitle` | Baterias de lítio: a transição energética está preparada para reciclar o que produz? | A segunda vida dos metais                                                            |

## Escopo e preservação

No MDX, somente `title` e `subtitle` mudaram. Slug, canonical, data de publicação (23/12/2026), data de aprovação, estado, autoria, corpo integral, imagens, referências, vídeo, Nota de Transparência e demais metadados permanecem idênticos. Não foi criado `updatedAt` nem alterada uma declaração histórica. O registro JSON desta correção contém os hashes normalizados do MDX antes/depois, do corpo preservado e de sete documentos históricos.

`content:generate` regenera o cadastro oficial; somente o registro do ART-042 em `src/content/generated/articles.ts` muda. Nenhum gerador, componente ou regra de SEO foi modificado.

## Correspondência EN/ES

A validação do catálogo exige que `sourceTitle` corresponda ao título PT-BR atual. Esse vínculo passa a usar o título longo. Os títulos **The second life of metals** e **La segunda vida de los metales**, seus resumos e a decisão original permanecem literalmente preservados. São títulos editoriais localizados existentes, correspondentes à expressão agora usada como subtítulo, sem nova tradução ou inferência. Os cartões continuam identificando o texto completo em PT-BR e apontando diretamente para a mesma URL. Sem a atualização do vínculo, o mecanismo vigente excluiria os cartões por metadados desatualizados.

## Distribuição e SEO

- URL e canonical: `https://sulglobalenergia.com.br/artigo/a-segunda-vida-dos-metais`.
- O H1, cartões PT-BR, breadcrumbs visíveis/JSON-LD, RSS e `Article.headline` passam a usar o título longo pelos componentes existentes.
- O título SEO, Open Graph e Twitter já utilizavam o título longo; seus valores são preservados.
- Descrição SEO, imagem social, idioma, robots, hreflang, sitemap, URLs e política de indexação não são alterados. Não se cria versão integral EN/ES.
- Os registros de aprovação, pesquisa e proveniência anteriores continuam como evidências históricas; o novo registro documenta exclusivamente a correção atual.

## Validação

- 33 testes direcionados aprovados, zero falhas (ART-042, discovery, SEO e preservação da política de tags). Dois testes novos verificam a inversão com preservação integral e sua propagação para RSS/JSON-LD.
- TypeScript, ESLint, content:generate/content:validate, research:validate e content:publish-check aprovados. O gate específico do artigo não apresenta erros ou avisos; os avisos gerais preexistentes de demos/rascunhos permanecem documentados.
- Build de produção, production:check e production:dry-run aprovados, em sequência; nenhuma implantação executada.
- HTML SSR do artefato: HTTP 200, H1/subtítulo corretos, canonical e título SEO/Open Graph corretos, breadcrumbs e Article.headline atualizados. Datas de publicação/modificação continuam em 23/12/2026.
- RSS com o novo título e o mesmo GUID; sitemap com as mesmas 203 URLs. Cartões PT-BR/EN/ES conferidos. Nota de Transparência literal preservada.
- 1440, 768 e 390 px nos temas claro/escuro: seis verificações sem overflow ou imagens quebradas; link do vídeo acessível por teclado; zero erros JavaScript. Capturas locais em .wrangler/art042-title/capturas/ (não integram os assets públicos).
- CI Linux integral e verificações visuais gerais devem estar aprovados no SHA final do PR; seus resultados e links serão registrados na descrição do PR.

A prévia é servida apenas em loopback, com X-Robots-Tag noindex/nofollow/noarchive. As verificações de SEO usam o HTML do build de produção, sem mudar as políticas dos ambientes. Sem merge, deploy, inferências ou alteração em outro artigo.
