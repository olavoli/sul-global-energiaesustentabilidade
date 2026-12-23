# ART-042 — Adequação das expectativas históricas de SEO

A publicação autorizada acrescenta um artigo a cinco tags existentes. Nenhuma regra de runtime ou configuração SEO foi modificada.

A regressão histórica ainda exigia um único artigo em Materiais e41 tags PT-BR indexáveis. A falha foi reproduzida antes da correção: Expected apenas ART-041; Received ART-042 e ART-041. Depois do ajuste, o teste completo de baseline e os10 testes ART-042 passaram (11/11).

Materiais e Economia circular passam de um para dois artigos e tornam-se indexáveis pela regra já existente. Resultado:108 tags com artigos,43 indexáveis emPT-BR; EN/ES permanecem com108 tags e40 indexáveis em cada idioma. O catálogo não foi alterado, nem a exceção de Cobre, títulos, descrições, slugs ou canonical.

Alterados somente testes afetados (`tag-seo-main-regression`, `topic-entry-compact`, `topic-entry-water-energy`, `tag-descriptions`, `staging-readiness`, `verbetes/international` e o helper `topic-regression`): expectativas explícitas de associação, contagem, robots, sitemap e alternates para os acréscimos autorizados. Todas as comparações históricas dos demais metadados e provas dos verbetes permanecem ativas; o baseline imutável não foi regravado. Nenhuma asserção foi removida, nenhum timeout ou permissão alterado.

Dados por tag em `impacto-taxonomia-publicacao.json`. A execução anterior do CI permanece no histórico; um novo CI integral será exigido após o commit corretivo.


Bloqueio independente preservado: `discovery.test.ts` exige metadados EN/ES para todos os artigos públicos. ART-042 tem42 originais previstos e41 cartões internacionais. A política de falha fechada e o teste não foram alterados. Os dois pares propostos estão em `metadados-discovery-propostos.json`, sem registro de aprovação ou publicação.


Atualização após decisão humana: os dois pares EN/ES foram aprovados expressamente e incluídos literalmente no catálogo existente. O gate de completude não foi alterado. Os cartões passam a42 por idioma, sem tradução integral ou nova URL de artigo. Materiais e Economia circular também alcançam dois artigos emEN/ES, pela regra vigente:42 tags indexáveis por idioma, sem mudança da política. O histórico da falha e da pendência permanece neste documento e no CI anterior.
