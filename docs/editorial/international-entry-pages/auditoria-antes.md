# /en e /es — auditoria anterior à implementação

Data: 17/12/2026. Base: b5dffd9103bc4d0fcc683b306fc0c720a3b19765. Consulta pública somente leitura. O User-Agent Googlebot simula o cabeçalho, não a origem/IP do Google nem a inspeção do Search Console.

| URL | UA | HTTP final | Saltos | Canonical | lang | robots |
|---|---|---|---|---|---|---|
| https://sulglobalenergia.com.br/en | browser | 200 | 0 | https://sulglobalenergia.com.br/en | en | index, follow |
| https://sulglobalenergia.com.br/en | googlebot | 200 | 0 | https://sulglobalenergia.com.br/en | en | index, follow |
| https://sulglobalenergia.com.br/en/ | browser | 200 | 1 | https://sulglobalenergia.com.br/en | en | index, follow |
| https://sulglobalenergia.com.br/en/ | googlebot | 200 | 1 | https://sulglobalenergia.com.br/en | en | index, follow |
| https://sulglobalenergia.com.br/es | browser | 200 | 0 | https://sulglobalenergia.com.br/es | es | index, follow |
| https://sulglobalenergia.com.br/es | googlebot | 200 | 0 | https://sulglobalenergia.com.br/es | es | index, follow |
| https://sulglobalenergia.com.br/es/ | browser | 200 | 1 | https://sulglobalenergia.com.br/es | es | index, follow |
| https://sulglobalenergia.com.br/es/ | googlebot | 200 | 1 | https://sulglobalenergia.com.br/es | es | index, follow |
| https://sulglobalenergia.com.br/en/?utm_source=chatgpt.com | browser | 200 | 1 | https://sulglobalenergia.com.br/en | en | index, follow |
| https://sulglobalenergia.com.br/en/?utm_source=chatgpt.com | googlebot | 200 | 1 | https://sulglobalenergia.com.br/en | en | index, follow |
| https://sulglobalenergia.com.br/es/?utm_source=chatgpt.com | browser | 200 | 1 | https://sulglobalenergia.com.br/es | es | index, follow |
| https://sulglobalenergia.com.br/es/?utm_source=chatgpt.com | googlebot | 200 | 1 | https://sulglobalenergia.com.br/es | es | index, follow |
| http://sulglobalenergia.com.br/en | browser | 200 | 1 | https://sulglobalenergia.com.br/en | en | index, follow |
| http://sulglobalenergia.com.br/en | googlebot | 200 | 1 | https://sulglobalenergia.com.br/en | en | index, follow |
| http://sulglobalenergia.com.br/es | browser | 200 | 1 | https://sulglobalenergia.com.br/es | es | index, follow |
| http://sulglobalenergia.com.br/es | googlebot | 200 | 1 | https://sulglobalenergia.com.br/es | es | index, follow |

## Evidências e interpretação

- /en e /es: 200 sem salto; barra final, UTM e HTTP: um salto até a versão HTTPS sem barra. Não foi observado ciclo. Cadeias completas e Location preservados no JSON. Canonical limpo também nas variantes UTM.
- Robots index/follow no HTML, sem bloqueio X-Robots-Tag observado. Robots.txt acessível; sitemap contém as duas páginas para navegador e Googlebot. Uma consulta inicial ao sitemap sem User-Agent explícito (Python urllib) recebeu 403; com ambos os agentes auditados retornou 200. Isso não comprova bloqueio ao Googlebot real e será mantido como observação de acesso, sem alterar regras de segurança.
- HTML lang e og:locale correspondem às línguas. Canonicals próprios e únicos. Não há hreflang entre os catálogos: decisão anterior registrada em docs/INTERNATIONAL_DISCOVERY.md para evitar falsa equivalência entre sumários e artigos completos. Não é evidência de bloqueio de indexação.
- O HTML entregue contém títulos e resumos localizados e links ao catálogo. Não são traduções integrais de todos os artigos: cada cartão identifica o idioma do texto completo, e as versões integrais publicadas mantêm suas URLs. A ausência de conteúdo institucional próprio diferencia as páginas atuais do modelo editorial solicitado; não se demonstra que isso causou a exclusão no Search Console.
- Arquitetura: src/routes/$language.tsx → TranslationCatalog.tsx; discovery-seo.ts; discovery.ts/discovery-catalog.ts e src/data/discovery-*.ts. RootShell define lang por pathname. sitemap/robots em src/lib/distribution.ts. Política: catálogo limpo com pelo menos dois itens é indexável; filtros permanecem noindex/follow, canonical limpo; ambientes não produtivos noindex/nofollow.
- Links de idioma do header e navegação, categorias, temas e formulário de busca existentes serão preservados. Dados estruturados de CollectionPage não aparecem nas versões atuais (confirmar a nova marcação no SSR após implementação).

## Limites

Não foi consultada nesta rodada uma inspeção URL Inspection/API com dados atuais de rastreamento do Google. A decisão de não indexar, datas de rastreamento, canonical escolhido e eventuais registros históricos de redirecionamento dependem do Search Console. Nenhuma conclusão de correção da indexação será feita a partir dos testes locais.

O texto espanhol foi fornecido nesta conversa. A busca no repositório atualizado e na pasta editorial de documentos não localizou texto inglês aprovado; eventual adaptação EN será identificada como proposta para revisão no PR, sem aprovação humana fictícia.
