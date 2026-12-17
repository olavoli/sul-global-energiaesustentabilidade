# Páginas editoriais /en e /es — revisão inicial para PR

> Registro da primeira revisão. A decisão editorial e as evidências atualizadas estão em [revisao-final.md](revisao-final.md).

Data: 17/12/2026. Base: `b5dffd9103bc4d0fcc683b306fc0c720a3b19765`.
Branch: `codex/internacional-editorial-seo`. Sem merge, deploy, inferências ou custos de tradução.

## Decisão editorial e escopo

O espanhol foi fornecido pelo responsável e está preservado literalmente em 13 parágrafos, com os títulos originais. A adaptação inglesa foi expressamente solicitada para revisão no PR e **não possui aprovação humana registrada**. O texto completo de ambos está em [textos-revisao.md](textos-revisao.md); o espanhol de controle em [texto-es-fornecido.json](texto-es-fornecido.json). O segundo parágrafo introdutório funciona como apresentação visível; os demais continuam íntegros no contexto recolhível. Não há reescrita do espanhol.

## Evidências anteriores à alteração

[Auditoria HTTP](auditoria-antes.md) e [respostas completas](auditoria-http-antes.json): 16 consultas (navegador e User-Agent Googlebot), raízes HTTPS 200 sem salto; variantes com barra final, UTM e HTTP chegam à versão HTTPS limpa em um salto. Sem ciclo reproduzido. Canonicals próprios, lang/OG localizados, index/follow e presença no sitemap já existiam. Não foi constatado X-Robots-Tag de bloqueio nessas respostas. O agente simulado não equivale à origem/IP do Google.

Uma consulta inicial ao sitemap por urllib sem User-Agent explícito recebeu 403; as consultas posteriores com navegador e Googlebot receberam 200. Isso não demonstra bloqueio ao Google real. Não se alterou configuração de domínio ou segurança.

A causa da exclusão no Search Console **não foi demonstrada**. Conteúdo institucional e contextualização podem melhorar o valor editorial, mas não são prova de causalidade nem garantia de indexação. Nenhuma alteração de redirecionamento foi necessária.

## Antes / depois

| Aspecto | Produção auditada | Proposta local |
|---|---|---|
| Apresentação | Título genérico e aviso de catálogo | Título institucional, apresentação curta e contexto editorial integral |
| Conteúdo | 41 cartões por idioma | Mesmos 41 cartões, descrições e URLs; introdução original adicional |
| Contexto longo | Ausente | Details nativo, fechado inicialmente, com todo o texto no HTML SSR |
| Hierarquia | H1 e títulos dos cartões | H1 institucional; H2 do contexto e coleção; H3 das seções e cartões |
| Metadados | Descrições genéricas | Título/description/OG próprios de cada língua |
| Canonical, robots e sitemap | Política vigente | Preservados; filtros noindex/follow, preview noindex/nofollow |
| Alternates das duas raízes | Ausentes por decisão anterior do catálogo | EN/ES recíprocos somente nas raízes limpas indexáveis |
| Dados estruturados | Sem CollectionPage | CollectionPage/ItemList com links reais, sem fingir traduções integrais |

As novas introduções EN/ES são equivalentes entre si. A página inicial PT-BR tem função e conteúdo diferentes: não se adiciona pt-BR nem x-default artificial. Alternates de artigos, categorias e tags permanecem intactos. A documentação da política foi atualizada apenas para essa exceção das duas raízes.

## Apresentação e acessibilidade

Verificadas as duas línguas em 1440, 768 e 390 px, temas claro e escuro, contexto recolhido e expandido. Seis páginas HTTP 200; 41 cartões cada; sem rolagem horizontal nas duas posições; nenhum pageerror; abertura do summary por Enter confirmada. Rótulos e comportamento de busca, categorias e temas foram preservados. Nos novos elementos (H1, apresentação e summary), o menor contraste medido foi 6,91:1 no tema claro e 7,77:1 no escuro; o summary manteve outline visível ao receber foco. A medição converteu as cores OKLCH do tema para RGB no canvas do navegador. Não equivale a uma certificação integral WCAG. O título e uma apresentação curta precedem a coleção; a introdução integral não ocupa a primeira tela.

O HTML foi conferido também com JavaScript desativado. Todo o conteúdo institucional permanece no documento: details não faz carregamento tardio por interação. Capturas completas e primeiras telas estão na pasta local `.wrangler/visual-international/` (não integram o PR). [Resultados estruturados](validacao-visual.json). [Metadados e CollectionPage extraídos do SSR sem JavaScript](ssr-preview-depois.json).

A prévia foi servida exclusivamente em `http://127.0.0.1:8170/en` e `/es`, usando o fetch do Worker compilado sob Bun e assets locais. Não equivale à execução no runtime Cloudflare. É build de preview: noindex/nofollow e canonical local são esperados; testes separados exercitam os metadados de produção. Não houve deploy.

## Validações

- Testes direcionados de conteúdo/discovery/SEO: **18 aprovados, 0 falhas, 2.643 asserções**.
- TypeScript: aprovado.
- ESLint: aprovado.
- Build: aprovado; artefato gerado e usado na prévia.
- content:validate: 54 artigos, 12 demos, 6 templates excluídos, **0 erros**; 27 avisos existentes de demos/licenças não foram alterados.
- smoke:preview oficial: 24 endpoints públicos e fluxo administrativo aprovados.
- smoke:i18n oficial: 20 respostas locais aprovadas, incluindo catálogo, edições integrais e exclusão de drafts, sem requisições externas.
- Preservação: hashes de **118 arquivos protegidos** iguais ao inventário anterior; nenhum artigo, tradução integral, verbete, registro editorial, taxonomia, regra de indexação ou configuração foi alterado.
- Suíte integral Windows: **1.361 aprovados e 20 falhas**, [identificação e limites](testes-windows.md); não se alteraram testes, timeouts, permissões ou fixtures para encobrir falhas.
- CI Linux quality/visual: a conferir no SHA final do PR; não confundir com os testes locais.

## Orientação após eventual publicação autorizada

Inspecionar `/en` e `/es` no Search Console, incluindo teste ao vivo, renderização, canonical informado e escolhido, último rastreamento e motivo de exclusão. Solicitar novo rastreamento das URLs limpas e acompanhar o processamento. Não solicitar indexação dos filtros deliberadamente noindex. Esta rodada não fez alterações no Search Console.

Fundamentos oficiais: [versões localizadas](https://developers.google.com/search/docs/specialty/international/localized-versions), [conteúdo móvel e carregamento por interação](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing), [solicitar novo rastreamento](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Hreflang e pedidos de rastreamento não garantem inclusão no índice.

## Pendências para decisão

Revisão humana da adaptação EN e da apresentação das duas páginas no PR. Qualquer merge/deploy depende de autorização posterior. Não declarar o problema de indexação resolvido antes da inspeção e do processamento do Google.
