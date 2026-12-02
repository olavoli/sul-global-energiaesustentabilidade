# Integração coordenada das descrições das tags

## Escopo e proveniência

- Base: main, commit db1a62ee2ed3535b2a0fb8faf081827a0a69cc54.
- Fonte literal: pacote-revisado.md, cópia byte a byte do arquivo fornecido pelo responsável.
- SHA-256 da fonte: `ee144a647dd8dba474e6680d52e4c74be9bdac4f24f38f902dc5f1b47a7b955d`.
- 107 tags de artigos publicados, 321 descrições (107 por idioma). Os outros 36 termos do catálogo de 143 tags não foram incluídos.
- Conferência integral: IDs únicos, nomes e slugs dos três idiomas correspondem à taxonomia oficial; nenhuma ausência, duplicação ou divergência.
- Nenhum texto foi reescrito, corrigido ou retraduzido. Os avisos e o estado histórico do documento de origem foram preservados como proveniência; não constituem comandos nem autorização de produção.

## Conflitos e precedência

As descrições são apresentações editoriais simples, independentes do registro científico de verbetes. Não foram criadas aprovações científicas fictícias nem referências bibliográficas artificiais. O pacote contém 321 textos cadastrados; nove ficam subordinados a verbetes aprovados existentes. Não há substituição, fusão ou duplicação dos textos extensos.

| ID | Idioma | Verbete preservado | Estado |
|---|---|---|---|
| tag:hidrogenio-verde | pt-BR | Hidrogênio verde | approved |
| tag:cobre | pt-BR | Cobre | approved |
| tag:armazenamento-de-energia | pt-BR | Armazenamento de energia | approved |
| tag:transicao-energetica | pt-BR | Transição energética | approved |
| tag:agua-e-energia | pt-BR | Água e energia | approved |
| tag:centros-de-dados | pt-BR | Centros de dados | approved |
| tag:redes-eletricas | en | Power grids and flexibility | approved |
| tag:redes-eletricas | es | Redes eléctricas y flexibilidad | approved |
| tag:redes-eletricas | pt-BR | Redes elétricas | approved |

- PT-BR: apresentação visível somente quando não existe verbete aprovado (100 descrições).
- EN/ES: substitui somente o texto genérico de apresentação quando não existe verbete (106 descrições por idioma).
- Termos sem descrição cadastrada preservam o comportamento anterior. Categorias não são alteradas.
- As descrições genéricas do catálogo e os metadados SEO atuais permanecem inalterados, inclusive a descrição SEO específica de Cobre. A adoção destas descrições como metadados fica fora do PR.
- Todos os nomes, inclusive siglas institucionais e temas ambíguos, e todas as descrições são os valores revisados recebidos. A comparação é estrutural e literal, não uma nova certificação científica ou retradução.

## Preservações

Nenhuma alteração em artigos, traduções integrais, verbetes, hashes, evidências, aprovações, referências científicas, taxonomia, slugs, URLs, canonical, robots, sitemap, hreflang, x-default, configurações ou orçamento. Política esperada das 107 tags públicas: PT-BR 40 indexáveis/67 noindex; EN e ES 39 indexáveis/68 noindex. As descrições não concedem indexação nem equivalência de artigos.

## Validação

- Teste dedicado compara literalmente as 321 descrições à fonte imutável e verifica os 107 IDs/nomes/slugs.
- Renderização PT-BR/EN/ES comprova exibição e prioridade dos verbetes existentes.
- Testes de regressão existentes de taxonomia, metadados e hashes permanecem sem alteração.
- Testes direcionados: 32 aprovados, 0 falhas, 2.743 asserções.
- TypeScript e ESLint locais: aprovados.
- Suíte completa Windows: interrompida após timeouts repetidos de 5 segundos em testes de automação i18n não relacionados; resultado inconclusivo, não declarado como aprovado. Nenhum timeout, fixture, teste ou configuração foi afrouxado.
- Build e CI Linux integral (quality/visual): resultados vinculados ao SHA final no PR; uma aprovação parcial não substitui esses gates.

## Arquivos do PR

- src/content/tag-descriptions.json: 321 textos literais associados aos IDs oficiais.
- src/content/tag-descriptions.ts: consulta de apresentação, independente do SEO e da aprovação de verbetes.
- src/content/tag-descriptions.test.tsx: integridade e renderização.
- src/routes/tag.$slug.tsx: apresentação PT-BR sem verbete.
- src/components/article/TaxonomyPage.tsx: apresentação localizada sem verbete.
- docs/editorial/tag-descriptions/pacote-revisado.md: fonte recebida preservada.
- docs/editorial/tag-descriptions/relatorio-integracao.md: este relatório.

## Limites

Um único PR de conteúdo; sem merge, deploy, inferências, nova tradução ou publicação. Aprovação operacional de produção não é inferida da preparação deste pacote.
