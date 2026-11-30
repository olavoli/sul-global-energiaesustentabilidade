# Integração técnica da indexação seletiva — Cobre

Aprovação para implementação local concedida nas Etapas 5–6 e aprovação para commit/PR/CI na Etapa 7. Não há autorização de merge ou deploy nesta etapa.

## Motivação e política

A regra histórica de dois artigos permanece (`MIN_TAG_ARTICLES_FOR_INDEXING = 2`, centralizada e reexportada por tags.ts). Um verbete científico substancial já aprovado não deve depender exclusivamente dessa contagem para ser elegível à busca. A exceção individual PT-BR exige pelo menos um artigo publicado, autorização específica, revisão exata aprovada, referências verificadas, evidências documentais e ausência de bloqueios. Cadastro ou status isolados não aprovam indexação.

Somente Cobre possui esse ato individual. O [registro de evidências](etapa6/evidencias-cobre.md) aponta à aprovação editorial real de 27/11/2026, aos testes de integridade e à conferência das fontes USGS/IEA. Nenhuma identidade de revisor ou nova aprovação humana foi inventada. Um instantâneo completo vincula o ato à revisão aprovada; alteração de texto, fontes ou revisão nega a exceção até reavaliação documentada. A regra não recadastra automaticamente uma revisão divergente.

## Resultado das 107 tags

[Comparação integral](etapa6/comparacao-107-tags.md), congelada a partir da base main 9fd39c2. Apenas Cobre muda: de noindex, follow e fora do sitemap para index, follow e inclusão única. São 39 → 40 tags indexáveis e 68 → 67 noindex. As outras 106 tags preservam comportamento, slugs, membros e links. A fixture de regressão contém somente os campos necessários do inventário anterior, sem logs, cabeçalhos de borda, configurações locais ou capturas.

Canonical preservado: https://sulglobalenergia.com.br/tag/cobre.

Título: Cobre: propriedades, usos elétricos e reciclagem — Sul Global.

Descrição: Conheça as propriedades do cobre, seu papel em fios, motores e redes elétricas e os desafios da mineração, da recuperação e da reciclagem.

Título/descrição e Open Graph usam a mesma origem de metadados. Sitemap e HTML consomem a mesma decisão de elegibilidade. Development, preview e staging continuam bloqueados. EN/ES não herdam a exceção; não se anunciam traduções de verbetes inexistentes. Canonical, taxonomia, robots.txt, configuração global e artigos permanecem intactos. Fotocatálise continua reservado, sem rota pública ou sitemap.

## Escopo e controles

Nenhum conteúdo ou referência dos quatro verbetes foi modificado; os hashes científicos aprovados permanecem protegidos. ART-040 e demais MDX não foram alterados. Atualizações nos testes antigos apenas contemplam a exceção expressamente autorizada de Cobre. Não foram alterados timeouts, fixtures ambientais, permissões, dependências ou workflows para mascarar instabilidade.

Etapa 6: 61 testes específicos aprovados e 13 de regressão aprovados; TypeScript, ESLint, MDX/build e conferência SSR local passaram. A suíte integral Windows terminou com 1.216 aprovados, oito falhas e um erro assíncrono. Sete casos também falharam na base main; o caso adicional de concorrência passou isoladamente em ambas. Isso não equivale a aprovação global. Logs brutos e diagnósticos completos permanecem locais e fora deste PR.

Exigir quality e visual no SHA final do PR antes de qualquer decisão de integração. A aprovação do CI será informada no PR e no relatório da Etapa 7, sem novo commit apenas para registrar o próprio resultado.

## Riscos e próximos passos

A verdade científica continua dependente da revisão editorial, não da presença de campos. Uma mudança futura em Cobre exige nova vinculação documental; perda do único artigo remove a elegibilidade. A regra histórica de dois artigos continua permitindo arquivos sem verbete por decisão explícita do escopo. Indexável não garante indexação pelo Google.

Próximos temas continuam somente propostos: Água e energia, Centros de dados, Eficiência energética, Inteligência artificial e Sustentabilidade. Não foi redigido novo conteúdo. A eventual associação do ART-040 à tag existente Centros de dados exige decisão separada: elevaria sua contagem de um para dois e ativaria a regra histórica. Não foi aplicada.

Aguardar revisão final e autorização separada de merge/deploy. Sem alterações de produção, migrações, inferências pagas ou ações sociais.

## Correção final de compatibilidade hreflang

Atendendo à revisão final do PR #41, o bloqueio genérico de taxonomyAlternates baseado em getTopicEntry foi removido. O comportamento anterior dessa função foi restabelecido para todas as tags, sem alterar a política de equivalência, conteúdos EN/ES ou criar traduções. A proteção específica de catálogos de resumo permanece. A comparação de robots, canonical, sitemap, título, descrição, OG, hreflang e x-default contra a main confirma que somente Cobre difere, nos campos de elegibilidade e metadados autorizados. [Comparação completa](comparacao-seo-107-tags.md). Um novo teste protege os metadados reais da main nas 107 tags.
