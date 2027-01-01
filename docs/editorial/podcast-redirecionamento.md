# Alias HTTP de Podcasts

O endereço editorial oficial permanece `/podcasts`. Os aliases exatos `/podcast` e `/podcast/` respondem com **HTTP 301** e `Location: /podcasts`, acrescido da consulta original. Exemplo:

```text
/podcast/?utm_source=test&q=a%20b&q=c+d&empty=&flag
301 Location: /podcasts?utm_source=test&q=a%20b&q=c+d&empty=&flag
200
```

A regra é aplicada em `src/server.ts`, antes do SSR, com os mesmos headers de segurança das demais respostas. Não depende de JavaScript, regras externas Cloudflare ou alterações no roteador. O destino é um caminho local fixo: parâmetros não podem substituir sua origem. A consulta não é reserializada, preservando parâmetros repetidos, codificação e valores vazios.

Somente os dois caminhos exatos são aliases. `/podcasts` não redireciona por esta regra; `/podcast/inexistente` e `/podcast-inexistente` continuam em 404. Não é criada uma nova página editorial ou entrada no sitemap.

## Verificação

- Testes unitários: GET/HEAD, com/sem barra, consulta simples e complexa, origem fixa, ausência de segundo redirecionamento e exclusão de rotas semelhantes.
- Smoke oficial do Worker compilado: oito combinações de GET/HEAD, barra e consulta; HTTP 301, Location exato, segurança e destino 200 em um salto. Duas rotas inexistentes adicionais mantidas em 404.
- Regressões existentes: quatro episódios e suas capas, VideoCard, CollectionPage/ItemList, canonical e sitemap com 211 URLs, além dos hashes históricos.
- Auditoria dos 338 arquivos textuais versionados de `src/`, `content/` e `public/`, excluindo testes e binários: nenhuma referência literal indevida ao singular. Links de navegação e dados de distribuição continuam usando `/podcasts`; as únicas referências singulares de produção são as duas definições do alias.

Comandos: `bun test src/lib/podcast-redirect.test.ts tests/podcasts-quatro.test.tsx tests/seo-audiencia-fase3.test.tsx src/components/editorial/video-card.test.tsx`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run smoke:preview` e `bun run smoke:i18n`. A suíte integral Linux e os testes visuais oficiais são exigidos no CI do PR.

Nenhum episódio, artigo, tradução, verbete, tag, canonical, robots, sitemap ou configuração de infraestrutura/financeira é alterado. Esta preparação não autoriza merge ou deploy.
