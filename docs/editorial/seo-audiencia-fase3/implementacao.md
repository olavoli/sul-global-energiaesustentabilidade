# SEO e audiência — proposta de integração da fase 3

## Alterações preparadas

- ART-023: somente `seoDescription`, com 154 caracteres. H1, título SEO, subtítulo, URL, canonical, corpo, imagens, referências, datas e decisões históricas preservados. Índice regenerado por `content:generate`.
- `/podcasts`: promoção da prévia revisada a uma rota TanStack, com os componentes Container e VideoCard existentes. Dois episódios e capas já publicados, canal único `https://www.youtube.com/@sulges2050`, links diretos para YouTube e artigos. Sem player, autoplay ou hospedagem audiovisual.
- Menu: link Podcasts em desktop e drawer móvel, em português. As seis categorias permanecem. Breakpoint do drawer elevado para 1280 px para acomodar o novo link sem comprimir o cabeçalho.
- SEO da coleção: canonical próprio, descrição, Open Graph, CollectionPage e ItemList de dois trabalhos audiovisuais. Sem inventar datas/durações, traduções ou hreflang para páginas inexistentes.
- Sitemap: acrescenta somente `/podcasts`, total esperado de 211 URLs após eventual implantação. Nenhuma política de categoria/tag é alterada; previews continuam noindex.

## Preservação e testes

O snapshot da fase 2 permanece imutável. As verificações históricas reconstituem somente a descrição anterior do ART-023 e removem somente a linha nova `/podcasts` antes de comparar o hash original. Os testes ART-042/043 e de padronização de tags mantêm os registros históricos e rejeitam outras mudanças. O ajuste no teste de padronização possui seu próprio recibo de regressão, sem reescrever o dossiê antigo.

A suíte específica cobre propagação da descrição a dados estruturados e metadados sociais, arquivo original, fontes/imagens, catálogo histórico, noindex, sitemap e navegação. O smoke oficial acrescenta a rota SSR e verifica o canal e ausência de players. Nenhum controle financeiro ou autorização de publicação foi alterado.

## Avaliação do ART-023

Descrição anterior:

> Como a refrigeração por absorção usa calor, quais são seus consumos auxiliares, aplicações industriais e limites técnicos.

Descrição autorizada:

> Entenda como o ar-condicionado sem compressor usa calor para refrigerar, onde a absorção é aplicada e por que bombas e ventiladores consomem eletricidade.

O baseline e as métricas privadas permanecem no dossiê local `.wrangler/seo-fase3/baseline-art023-28dias.json`, fora do PR. T0 será a implantação efetivamente confirmada, ainda não ocorrida. Comparar 28 dias completos com a janela anterior equivalente, mantendo os filtros e registrando mudanças de consultas/dispositivos/países. Não atribuir causalidade ou prometer crescimento com base em uma única comparação.

## Operações externas

O PR não contém configuração de redirect ativa. O plano WWW, leituras de permissões, capturas HTTP e resultados do Search Console ficam apenas no relatório local. Não são anexados ao GitHub, compartilhados por relatório externo ou servidos pela prévia.

Merge, deploy e alterações Cloudflare dependem de autorização expressa posterior. O teste ao vivo e a solicitação seletiva de indexação dependem da interface do Search Console; a consulta da API lê somente o estado armazenado.
