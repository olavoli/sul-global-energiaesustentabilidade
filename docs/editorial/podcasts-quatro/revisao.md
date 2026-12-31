# Podcasts — quatro episódios para revisão

Esta proposta acrescenta dois episódios à rota existente `/podcasts`, sem criar outra URL, alterar artigos ou publicar em produção.

## Conferência oficial

Metadados verificados em 31/12/2026 por YouTube oEmbed e pelo HTML oficial de cada vídeo: `publishDate` coincide com a meta `datePublished`. Os quatro vídeos pertencem a **Sul Global Energia e Sustentabilidade**, `https://www.youtube.com/@sulges2050`, canal `UC7MFulJfmb8WkVnRTd_y0Yg`.

| Ordem | Episódio                                                                                                                | Data/hora oficial com offset | Data exibida, Brasília |
| ----- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------- |
| 1     | [Farmácia Popular](https://www.youtube.com/watch?v=aU_8Qua7Aw4)                                                         | 2026-12-28T07:51:17-08:00    | 28/12/2026             |
| 2     | [Baterias e Espinosa](https://www.youtube.com/watch?v=IXh8ncgX73M)                                                      | 2026-12-21T12:33:06-08:00    | 21/12/2026             |
| 3     | [Franz Kafka e os perigos do progresso: ciência, poder e algoritmos](https://www.youtube.com/watch?v=kO-TpbqkJVM)       | 2026-12-17T17:24:12-08:00    | 17/12/2026             |
| 4     | [Agrivoltaica: É possível colher alimentos e eletricidade na mesma terra?](https://www.youtube.com/watch?v=sZTdz-64ihU) | 2026-12-11T21:40:14-08:00    | 12/12/2026             |

O catálogo é ordenado por instante de publicação, não por posição manual ou data sem fuso. A data de agrivoltaica muda de dia em Brasília; isso não representa divergência no registro oficial. A interface usa `<time>` com o timestamp completo e formatação determinística em `America/Sao_Paulo`.

Os títulos oficiais dos dois episódios novos são preservados literalmente. Mantidos os títulos editoriais já utilizados para Farmácia Popular e Baruch; seus títulos literais no YouTube e timestamps constam em [evidencias.json](evidencias.json). Não se alteraram títulos ou metadados dos artigos.

## Resumos propostos

**Kafka — Literatura, tecnologia e sociedade**

Uma leitura de Franz Kafka sobre industrialização, burocracia e dignidade humana. O episódio aproxima literatura, ciência e o poder dos algoritmos para discutir os limites éticos do progresso tecnológico.

Não foi localizado artigo publicado específico sobre Kafka entre os 43 artigos. A associação é opcional: não é gerado link fictício, `isBasedOn` ou bloco vazio de aprofundamento.

**Agrivoltaica — Energia solar e agricultura**

Painéis solares e cultivos podem compartilhar a mesma área. O episódio explora sombra, microclima, uso da água e viabilidade econômica, com resultados que dependem da cultura e do projeto. As correções editoriais constam na descrição do vídeo.

Associado ao ART-032, “Agrivoltaica: É possível colher alimentos e eletricidade na mesma terra?”. A descrição oficial do vídeo identifica as correções aos 07:56 e 11:27 já aprovadas pelo responsável; o resumo não repete as afirmações incorretas nem universaliza resultados experimentais. O artigo e o áudio não foram editados.

## Capas e implementação

- Fontes locais: `Agrovolltaica  Youtube.png` e `thubnail - Kafka.png`. Cópias exatas ficam em `public/images/podcasts/*-original.png`; hashes preservados em `evidencias.json`.
- As composições foram comparadas às capas oficiais. O YouTube altera compressão, resolução e enquadramento de apresentação; não se afirma igualdade de bytes entre os arquivos locais e o raster servido por ele.
- WebPs em 480/720/1200 px, proporções originais, sem recorte, deformação, ampliação ou nova geração artística. Arquivos de 22–172 KB; PNGs originais não são carregados pela página.
- O VideoCard ganha uma propriedade opcional de imagem editorial, reutilizando `EditorialImage` para `srcSet`, `sizes`, lazy loading e fallback. Composição integral com `object-contain`.
- Sem a propriedade opcional, a renderização legada é idêntica. Dois fingerprints do HTML anterior cobrem os cartões usados nos artigos já publicados.
- Capas e associações dos dois episódios existentes permanecem intactas. Não são carregadas imagens remotas do YouTube, players, MP3/MP4 ou scripts adicionais.

## SEO e preservação

CollectionPage e ItemList mantidos; quatro itens na mesma ordem da interface. `datePublished` usa somente timestamps confirmados. `isBasedOn` aparece apenas nos três episódios com artigo correspondente. Sem VideoObject, duração inventada, novas traduções ou hreflang fictício.

Canonical, título/descrição SEO, imagem social principal, robots, políticas e sitemap de **211 URLs** permanecem inalterados. Não há modificação nos 43 artigos, traduções, verbetes, 143 tags, configurações Cloudflare ou controles financeiros.

## Validação

Executar testes direcionados e suíte integral, TypeScript, ESLint, build, smoke de preview e multilíngue. A revisão inclui desktop 1440, tablet 768 e celular 390 px, claro/escuro, navegação por teclado, ordem dos quatro episódios, ausência de overflow, carregamento das capas e escolha dos derivados locais.

As capturas e logs ficam no dossiê local `.wrangler/podcasts/`, fora do PR. A CI Linux oficial deve aprovar quality e visual no SHA final. Nenhuma aprovação editorial, merge, deploy ou publicação é presumida por este documento.
