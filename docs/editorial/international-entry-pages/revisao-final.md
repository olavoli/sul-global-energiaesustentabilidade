# PR #57 — revisão editorial final

Data: 17/12/2026. Branch: `codex/internacional-editorial-seo`.

## Decisão e limites

O responsável informou parecer editorial favorável aos textos EN e ES e solicitou cinco refinamentos no inglês. A revisão não autoriza merge ou deploy: o PR continua em rascunho, aguardando autorização expressa. Não houve inferências externas/pagas, alterações editoriais em artigos ou mudanças de configuração.

## Refinamentos executados

| Antes | Depois |
|---|---|
| Brazilian digital editorial platform | Brazilian digital publication |
| public decisions | public decision-making |
| a wide range of social realities | diverse socioeconomic contexts |
| English editorial titles and summaries | English-language titles and editorial summaries |
| their visual materials | accompanying visual materials |

A grafia britânica `decarbonisation` foi preservada. No aviso de catálogo, `localized summaries` passou a `localised summaries`, mantendo o significado e a transparência sobre o idioma do artigo completo. Não foram reescritas outras passagens do texto EN. O texto ES, títulos e pontuação continuam literais, comparados com o arquivo de controle por teste automatizado.

O [texto integral atualizado](textos-revisao.md) segue a sequência documental original para conferência.

## Abertura e primeira tela

Antes, o segundo parágrafo institucional aparecia antes do details. Agora, aparece somente a primeira frase já existente da seção sobre a importância do Sul Global:

- EN: “Latin America, Africa and Asia occupy a strategic position in the transformation of the global economy.”
- ES: “América Latina, África y Asia ocupan una posición estratégica en la transformación de la economía mundial.”

Não foi acrescentada uma frase nova nem duplicado conteúdo. O restante daquele parágrafo continua na seção correspondente; a apresentação institucional aparece integralmente dentro do details. Essa troca encurta o texto de abertura, em vez de somar outro parágrafo à primeira tela. Todo o contexto continua no HTML SSR, sem carregamento por clique. Busca, filtros, cartões, imagens e indicação do idioma do artigo completo permanecem disponíveis.

## SEO e preservação

A conferência desta etapa utiliza **build de produção executado somente localmente**, sem deploy. Não deve ser confundida com uma alteração já publicada. A prévia do build foi exposta exclusivamente em loopback, usando o fetch compilado sob Bun; isso não equivale ao runtime Cloudflare.

Resultados e evidências do HTML compilado: [seo-producao-revisao-final.json](seo-producao-revisao-final.json).

- Canonicals absolutos e próprios: `https://sulglobalenergia.com.br/en` e `/es`.
- Raízes limpas: index/follow. Filtros continuam noindex/follow e canonical limpo.
- EN/ES recíprocos, incluindo autorreferência; nenhuma nova equivalência PT-BR/x-default foi inventada.
- HTML lang, títulos/description, Open Graph e CollectionPage/ItemList coerentes com cada idioma e com os 41 links reais do catálogo.
- Sem alteração das rotas, regras de robots/sitemap, política de taxonomia, artigos, traduções integrais ou verbetes científicos.
- O conjunto de 196 URLs do sitemap é idêntico ao da resposta pública preservada na auditoria anterior. O robots gerado pela aplicação coincide com a parte correspondente da resposta pública; o prefixo Cloudflare Managed é uma adição da borda já registrada, sem alteração nesta etapa.

## Validação e capturas

- Testes direcionados: 18 aprovados, zero falhas, 2.655 asserções.
- TypeScript e ESLint: aprovados.
- Build de produção: aprovado. Conferência local das duas raízes, filtros, 196 URLs de sitemap e robots da aplicação: aprovada.
- O smoke:preview foi inicialmente executado contra o artefato de produção e rejeitou corretamente a ausência de noindex (expectativa de preview). Não se alterou a asserção. A validação oficial de preview e os smokes multilíngues são executados no ambiente apropriado do CI Linux do SHA final.
- Os 118 hashes dos arquivos protegidos continuam idênticos ao inventário anterior. Não houve nova execução da suíte integral Windows nesta rodada; suas limitações anteriores permanecem no relatório histórico.
- Capturas finais: EN e ES em 1440, 768 e 390 px; versões recolhidas, expandidas e escuras, além de primeiras telas. Arquivos locais em `.wrangler/visual-international-final/`, fora do diff de conteúdo.
- As seis combinações de idioma/largura responderam HTTP 200 e mantiveram 41 cartões, sem overflow nos estados recolhido/expandido, sem pageerror e com abertura do details por Enter. HTML sem JavaScript também conferido.
- Evidências de apresentação, contraste e métricas: [capturas-revisao-final.json](capturas-revisao-final.json). Menor contraste dos novos elementos: 6,91:1 claro e 7,77:1 escuro, sem pretensão de certificação WCAG integral.
- O CI Linux quality/visual deve ser conferido no novo SHA final do PR; checks do SHA anterior não substituem esse gate.

## Ajuste da expectativa de smoke identificado no CI

No SHA `e2007e0`, a suíte Linux passou, mas `smoke:i18n` rejeitou o aviso porque procurava literalmente `These are localized summaries, not full translations.`. A página utiliza `localised` para manter inglês britânico. Em `scripts/i18n-smoke.ts`, a expectativa textual foi alinhada à grafia aprovada; a asserção estrita de presença do aviso, os limites de publicação e os demais gates foram mantidos. O log oficial registrou `summary disclosure missing` na linha 105. Ao executar também o smoke no artefato de produção, apareceu uma segunda expectativa antiga: ausência de qualquer hreflang no catálogo. A proposta já prevê equivalência somente entre as duas entradas editoriais EN/ES. A asserção foi substituída por comparação estrita das duas URLs limpas recíprocas, apenas quando indexáveis; em preview segue exigindo zero alternates. Não se admitem artigo, PT-BR, x-default ou URL adicional. Os controles de traduções draft, RSS, canonical e sitemap continuam intactos. O CI deve ser reexecutado no commit corretivo final, sem presumir sucesso do SHA anterior.

## Indexação no Google

A auditoria anterior não reproduziu ciclos ou bloqueio de indexação nas raízes. Esta mudança não prova a causa das exclusões. A confirmação depende de inspeção e processamento pelo Google após eventual publicação autorizada. Não se declara o problema do Search Console resolvido.
