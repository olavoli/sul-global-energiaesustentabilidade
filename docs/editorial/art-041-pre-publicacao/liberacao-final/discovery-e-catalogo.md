# ART-041 — entrada no catálogo e descoberta multilíngue

CI 49901191819 no SHA 232fe85: três falhas de integração, com 1.370 testes aprovados. Corrigidas somente as consequências da entrada do artigo publicado.

- Incluído um registro em discovery-2.ts com título e resumo EN/ES equivalentes ao título/excerpt PT-BR aprovados. São cartões de descoberta direcionados à URL portuguesa, sem novas rotas de artigo, tradução integral, inferência externa ou declaração fictícia de revisão humana por idioma. Os textos anteriores não foram alterados.
- O pacote histórico de 107 IDs e 321 descrições continua literalmente idêntico ao arquivo e hash aprovados. O teste exige os mesmos 107 IDs e verifica individualmente materiais como único tema público sem descrição do pacote, com um artigo e noindex. Nenhuma descrição editorial foi inventada ou adicionada ao pacote.
- Lista de slugs públicos do teste de staging recebeu somente o ART-041 no início; guardas e configurações de staging permanecem intactas.
- O catálogo de descoberta acompanha o novo original: PT-BR 108 temas/41 indexáveis/67 noindex; EN/ES 108 temas/40 indexáveis/68 noindex. Isso deriva da regra já existente e não cria traduções integrais ou equivalência hreflang do artigo. O registro da transição anterior descrevia EN/ES antes da inclusão obrigatória destes cartões; esta atualização o complementa.

Nenhuma política de SEO, template, componente de produção, artigo anterior ou mecanismo de autorização foi alterado. Novos checks precisam passar no novo SHA.
