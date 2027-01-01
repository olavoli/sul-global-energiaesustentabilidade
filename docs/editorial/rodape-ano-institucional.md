# Ano institucional do rodapé — SSR e hidratação

Base da correção: `29ce8e8d9207d050ae67a575bc51e5890c364010`, versão de produção do PR #63.

## Problema e solução

`new Date().getFullYear()` depende do fuso de cada processo. Na virada anual, o SSR em UTC pode produzir um ano diferente do navegador no Brasil. Trocar somente o formatador pelo fuso institucional não resolve a passagem da meia-noite entre a renderização do servidor e a hidratação.

A única alteração de produção fica em `SiteFooter.tsx`:

1. O ano é calculado dinamicamente com `Intl.DateTimeFormat`, usando `America/Sao_Paulo`.
2. O SSR publica o valor visível também no atributo `data-year` de seu próprio elemento de copyright.
3. A primeira renderização de hidratação usa esse snapshot do HTML recebido, não uma nova leitura do relógio. Assim, texto e atributo permanecem idênticos ao SSR, mesmo com a virada durante o transporte do documento.
4. Após o commit React, um efeito atualiza o ano institucional. A atualização também ocorre a cada minuto e em mudanças de visibilidade; o intervalo e o listener são removidos no unmount. Uma página já aberta acompanha a virada sem atualização manual.

Em navegação puramente cliente sem snapshot, o estado inicial usa o ano institucional atual. O snapshot é local ao HTML recebido; não existe cache global de ano entre requisições. Não há ano fixo, supressão de avisos, placeholder vazio, alteração do roteador ou nova chamada de rede.

## Regressões

- SSR: instantes antes/depois de `03:00 UTC` nas viradas de 2026→2027 e 2027→2028, com processos em UTC, Tóquio e Los Angeles. O resultado deve seguir São Paulo.
- Hidratação real em Chromium: SSR congelado antes da virada e navegador depois dela, nos pares UTC/Los Angeles e Tóquio/São Paulo. O snapshot inicial deve ser o ano antigo, o estado após efeito deve ser o ano novo e o nó original do SSR deve permanecer. Nenhum erro recuperável React, `pageerror` ou erro de console é aceito.
- Os contextos de locale e navegação incluem home, artigo PT-BR, Podcasts, EN e ES, em quatro viewports. Uma página aberta também deve acompanhar a próxima virada pelo timer.
- A fixture SSR usa o mesmo ambiente de dados do preview e concede somente ao origin loopback a permissão de rede local necessária ao HMR. O CSS de fontes externas é substituído por uma resposta local vazia; a hidratação não depende de downloads de fontes. Isso não altera permissões de produção. Os testes mantêm todos os controles de erro.
- Os testes visuais usam uma árvore isolada do rodapé e não representam conteúdo fictício publicado. Nenhuma rota ou fixture é adicionada ao site. Build e smokes oficiais verificam as páginas completas e os controles de distribuição.

Comandos direcionados: `bun test src/components/layout/SiteFooter.test.tsx src/lib/podcast-redirect.test.ts tests/podcasts-quatro.test.tsx tests/seo-audiencia-fase3.test.tsx src/components/editorial/video-card.test.tsx` e `node node_modules/playwright/cli.js test --config playwright.config.ts tests/visual/footer-hydration.visual.ts`.

TypeScript, ESLint, build, smokes de preview/multilíngue e CI Linux quality/visual devem passar no SHA final. Conteúdos, traduções, quatro episódios, canonical, robots, sitemap com 211 URLs, redirects do PR #63, tags e controles financeiros permanecem inalterados.

A homologação local também executou o Worker compilado em loopback, com seu relógio congelado antes de cada virada e navegadores depois dela. As cinco páginas completas (home, artigo, Podcasts, EN e ES), em duas viradas e dois fusos de navegador, passaram nos **20 cenários**, sem erro de hidratação e preservando o nó SSR do copyright. O SSR continha o ano anterior e o navegador exibiu o novo ano após o efeito. Logs, scripts dessa verificação local e capturas permanecem em `.wrangler/footer-year/`, fora do bundle e do Git.

Preparação para revisão humana; sem merge, deploy ou despesas adicionais autorizados nesta etapa.
