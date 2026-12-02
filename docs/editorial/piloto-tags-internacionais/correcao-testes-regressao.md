# Correção dos gates de regressão EN/ES

Base: main c409595656ad6283625ed1c12b9fcc453f5f23ef (PR #49 integrado e implantado). Escopo: somente testes, auxiliar de asserções de teste e este registro técnico. Nenhum mecanismo novo de aprovação/publicação.

## Reprodução e correção

O candidato real de Redes elétricas EN reproduziu os dois erros: 15 testes aprovados e dois falhos, em 17. Após a correção, a mesma revisão e seus arquivos originais de aprovação/evidências foram copiados sem alterações para uma worktree isolada: 34 testes aprovados, zero falhas (7046 asserções). As cópias foram removidas e o índice original restaurado em finally; o candidato original não foi alterado.

1. A expectativa de sete registros totais foi substituída por identidades PT exatas, ausência de duplicações e sete hashes históricos individuais de registros completos. Esses hashes preservam todos os textos, referências, classificações e campos administrativos dos sete PT. O hash conjunto histórico é conferido sobre PT, não sobre o catálogo multilíngue inteiro.
2. Acréscimos EN/ES exigem fonte approved, evidência e decisão individuais e correspondência integral entre o índice e a revisão aprovada, usando parseEntry/approvedEntry oficiais. Nenhum cadastro ou status isolado comprova aprovação. Não se criou limite artificial de 10 ou 17 registros; uma fixture adicional comprova a admissão de revisão futura devidamente aprovada sem promoção de indexação.
3. Os dez pares oficiais de hashes do piloto continuam fixados ao pacote aprovado. Casos negativos demonstram que recalcular hashes/decisões sintéticas não autoriza trocar os textos ou evidências dessas revisões.
4. O arquivo de baseline SEO permanece inalterado. O head anterior ao verbete ainda deve coincidir com seus hashes originais. O head internacional atual é comparado integralmente ao anterior, permitindo somente título, description, og:title, og:description, twitter:title e twitter:description com os valores exatos da revisão aprovada do mesmo idioma. Canonical, hreflang/x-default, robots, OG URL/locale, scripts e qualquer outra alteração não são ignorados.
5. Sitemap compara o conjunto exato de URLs de tags indexáveis nos três idiomas, recusando duplicações, remoções, aliases/rotas erradas, URLs extras, páginas sem conteúdo e tags noindex. Permanecem 107 tags com artigos por idioma: PT 40 indexáveis/67 noindex; EN e ES 39/68 cada. A exceção individual de Cobre não é transferida.

## Casos de integração e segurança

- Registro inicial, primeiro EN aprovado e todos os prefixos de acumulação de 0 a 10 revisões: geração e checagem do índice, proveniência, sete PT preservados e SEO das 107 tags EN/ES.
- Renderização em cada prefixo e nos dez casos individuais: definição literal, referências, artigos relacionados automáticos e consulta por idioma com PT/EN/ES do mesmo termo. As asserções de renderização não foram substituídas por lookup.
- Remoção, duplicação e alteração de cada PT; fonte prototype, aprovação ausente ou de outro idioma; alteração de evidência, revisão e data administrativa; revisão do piloto alterada com hashes recalculados.
- Alterações indevidas em canonical, hreflang, robots, OG, Twitter, scripts, URLs e sitemap; tema sem autorização; ambiente não oficial continua noindex.
- A suíte original de workflow/autorizações é mantida e executada. Não se alteraram timeouts, asserções dos testes Windows, permissões, fixtures de ambiente, comandos ou validações de produção.

## Validação local e CI

- Suíte final do workflow: **198 testes aprovados, zero falhas, 10889 asserções, 19 arquivos**. Inclui os testes existentes de CI, SHA, escopo, autorização, validade, falhas e retomada.
- TypeScript, ESLint e content:validate aprovados; validação editorial com zero erros e os 27 avisos já existentes.
- Suíte integral Windows: 1333 aprovados, sete falhas, 1340 testes em 149 arquivos. Os testes alterados e os novos casos passaram. As falhas listadas abaixo pertencem a i18n/ambiente, cujos arquivos permanecem sem alteração; há separadores Windows, symlink/EPERM, timeout e efeitos de fixture/autorização simulada. Não se declara aprovação integral Windows nem se presume sucesso do CI Linux.
- end-to-end: candidates, build validation, local installation, idempotence and exact rollback
- complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy
- provider authentication rejection is recorded and cannot be retried automatically
- complete simulated calls persist usage and only create nonpublic pending drafts
- actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout
- standalone offline simulation and cost planner initialize without import cycles or credentials
- symlink state is rejected and no unrelated target history is deleted

O PR exige quality e visual no SHA final, com suíte Linux completa, build e smokes previstos no CI. O resultado remoto deve ser consultado no PR; nenhuma aprovação parcial Windows substitui esse gate.

## Preservação

Nenhuma mudança em content/, índices gerados, dez definições ou suas evidências/hashes, sete verbetes PT, artigos, traduções integrais, taxonomia, política de indexação, componentes públicos, schema, arquivos de baseline, dependências, workflows ou configurações. Nenhum commit/PR de conteúdo, merge, deploy ou nova publicação foi executado. A correção não concede autorização operacional para integração/produção.
