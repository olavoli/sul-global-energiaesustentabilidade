# ART-041 — checklist de encerramento dos gates

Preparado em 16/12/2026. **Proposta para ação humana; nenhum item marcado como concluído por inferência.** Estado atual: `status: draft`, `draftStage: writing`, `researchStatus: fact-checking`. `approvedAt` e `publishedAt` ausentes.

## 1. Direitos das imagens e do logotipo

| Material | Proveniência declarada | Campo atual | Comprovantes ainda necessários | Quem deve confirmar |
|---|---|---|---|---|
| Hero original | Nano Banana 3.0 | MDX/frontmatter `cover.license: unknown`; `cover.aiProvenance.status: verified` | Identificação do serviço/provedor e conta/plano efetivamente utilizados; registro de criação/origem; condições aplicáveis à data da geração, com URL/cópia e data de consulta; documento ou declaração do titular que sustente o uso pelo Sul Global, restrições e crédito exigido | Responsável pela criação/conta e titular ou representante autorizado; validação pelo responsável editorial |
| Infográfico 1 | ChatGPT | Primeiro `<Figure license="unknown">`; `aiProvenanceStatus="verified"` | Registro de origem e serviço/plano utilizado; condições aplicáveis; autorização/declaração documentada para publicação pelo Sul Global, incluindo eventual material de terceiros e restrições | Criador/titular ou representante autorizado; responsável editorial |
| Infográfico 2 | ChatGPT | Segundo `<Figure license="unknown">`; `aiProvenanceStatus="verified"` | Mesmos comprovantes, individualizados para este arquivo | Criador/titular ou representante autorizado; responsável editorial |
| Logotipo já incorporado à Hero | Aplicação no Microsoft PowerPoint (PPTX) | Não existe campo autônomo de licença do logotipo no schema | Identificação do titular do logotipo e autorização/legitimidade de uso pelo portal, inclusive na composição fornecida; origem do arquivo e eventuais condições | Titular/representante do logotipo e responsável editorial |

A ferramenta de criação, a posse do PNG, a inserção via PowerPoint e a autorização para integração local não constituem, isoladamente, prova de direitos/publicação. Não atribuir CC, domínio público, exclusividade ou titularidade sem fundamento. O campo `verified` de proveniência identifica as ferramentas declaradas, não uma licença verificada. Não se inferiu o provedor de “Nano Banana 3.0”.

- [ ] Identificar cada arquivo pelo caminho e SHA-256 de `../imagens.json` e vincular os comprovantes individualmente.
- [ ] Obter declaração de quem pode autorizar: identidade/função, relação com a criação ou titularidade, identificação das três imagens e do logotipo, permissão para publicação do ART-041 no Sul Global e para os derivados responsivos existentes, condições/restrições, data real e assinatura ou declaração expressa rastreável.
- [ ] Conferir compatibilidade das condições do serviço efetivamente utilizado e dos elementos de terceiros com essa autorização. Uma autorização do usuário não substitui condições contratuais ou direitos de terceiros.
- [ ] Registrar os comprovantes no dossiê e atualizar somente os campos realmente sustentados. Não apagar o histórico de pendências nem as evidências anteriores.

## 2. Mapa dos campos e registros existentes

| Arquivo/campo exato | Valor atual | Forma de regularização e valores admitidos |
|---|---|---|
| `content/articles/pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua.mdx` → `cover.license` | `unknown` | Schema aceita texto não vazio; o gate bloqueia ausência, `unknown` e `pending`. Substituir por descrição fiel da licença/autorização documentada, sem inventar licença aberta |
| Mesmo MDX → `cover.sourceUrl` | Ausente | URL opcional; usar apenas se existir fonte pública pertinente. Não fabricar URL para arquivo privado |
| Mesmo MDX → primeiro e segundo `<Figure>` → `license` | `unknown` em ambos | Preencher individualmente a descrição comprovada. São propriedades do componente; `publish-check` verifica diretamente a capa e não certifica sozinho os dois infográficos nem o logotipo |
| Mesmo MDX → `cover.credit`, `cover.aiProvenance`, atributos de proveniência/créditos dos `<Figure>`, `aiDisclosure` | Já registrados | Preservar; não confundir crédito/proveniência com direitos de publicação |
| `content/research/pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua.yml` → `imageRequirements.origin` | Ferramentas declaradas | Acrescentar a referência aos comprovantes quando recebidos, sem mudar a atribuição |
| Mesmo briefing → `imageRequirements.license` | “Pendente de documentação aplicável; não presumida a partir da ferramenta.” | Texto não vazio ou nulo no schema; descrever os direitos de cada ativo e indicar os comprovantes. O teste de presença de texto não comprova licença |
| Mesmo briefing → `imageRequirements.authorization` | “Integração local autorizada; publicação ainda não autorizada.” | Registrar fielmente o escopo, responsável e evidência da autorização de uso/publicação quando recebida; isso não autoriza automaticamente deploy |
| Mesmo briefing → `conflictsOfInterestEvaluated` | `false` | Booleano; `true` só após declaração de avaliação humana efetivamente realizada |
| Mesmo briefing → `editorialRisks[]` | Limitações de fontes, infográfico e revisão | Registrar resultado da declaração de conflitos e decisões reais, mantendo as limitações ainda existentes. Não há campo autônomo de resultado negativo no schema |
| Mesmo briefing → `openQuestions[]` | Direitos das imagens; avaliação de conflitos | Resolver cada item com evidência e preservar seu histórico antes de retirar a pendência ativa |
| Mesmo briefing → `concreteImpediments[]` | Direitos não documentados; avaliação não declarada | Remover somente os impedimentos efetivamente resolvidos; conflitos positivos podem exigir novas decisões |
| Mesmo briefing → `researchStatus` | `fact-checking` | Valores: `not-started`, `researching`, `sources-collected`, `fact-checking`, `ready-for-writing`, `blocked`. `ready-for-writing` somente depois do encerramento real dos bloqueios |
| MDX → `draftStage`, `status`, `approvedAt`, `publishedAt` | `writing`, `draft`; datas ausentes | Estágios: `scaffold`, `writing`, `review-ready`; transições oficiais `draft → review → approved → published/scheduled`. Não executar nesta etapa. Datas são registradas pelo comando oficial quando houver decisão válida |

Não alterar schema, configurar o ambiente como produção, escolher `pending` ou criar `residualRiskApproval` para silenciar bloqueios. O mecanismo de riscos residuais existente exige decisão específica, não recebida nesta etapa, e não comprova direitos inexistentes.

## 3. Avaliação humana e fechamento da pesquisa

- [ ] Olavo Oliveira avaliar e preencher/assinar `declaracao-conflitos-para-assinatura.md` ou fornecer declaração expressa equivalente identificável.
- [ ] Responsável editorial receber a declaração, registrar o resultado fiel e resolver eventuais conflitos, sem presumir resultado negativo.
- [ ] Responsável editorial examinar as limitações ainda documentadas dos itens 3, 14 e 15 e as ressalvas do infográfico 1. Não declarar leitura integral não realizada. Essas ressalvas não foram apagadas pelo saneamento.
- [ ] Após os comprovantes e decisões, atualizar os campos de pesquisa acima e conferir `research:validate`. Não marcar todas as fontes como confirmadas apenas para encerrar o gate.

## 4. Requisitos concretos dos gates

`research:validate` utiliza `scripts/research-operations.ts` (`researchBriefSchema` / `evaluateResearch`). Exige pergunta, escopo, público, questões e tipos de fonte; pelo menos uma fonte confirmada; fact-checks confirmados com URLs; perguntas abertas resolvidas; informações da imagem, crédito/alt/dimensões/proporção/uso social/risco e confirmação não demo; avaliação de conflitos; `researchStatus: ready-for-writing`; ausência de impedimentos concretos. Os textos atuais de licença/autorização são não vazios, mas isso NÃO significa comprovação substantiva. As pendências explícitas continuam bloqueando.

`content:publish-check` utiliza `scripts/editorial-operations.ts` (`reviewArticle` / `publishCheck`) e `src/content/schema.ts`. Confere schema/taxonomia/autoria verificada, fontes, licença da capa, título, disclosure e demais requisitos aplicáveis; exige estado elegível e ambiente oficial. A condição de ambiente é `VITE_APP_ENV=production` e `VITE_PUBLIC_SITE_URL` HTTPS não local. Não mudar variáveis para simular prontidão. O gate não substitui a conferência manual dos direitos dos três ativos e do logotipo nem a autorização operacional de deploy.

- [ ] Reexecutar `bun run research:validate -- pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua` após os registros reais.
- [ ] Reexecutar `bun run content:review -- pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua` antes de qualquer transição futura.
- [ ] Após autorização editorial expressa e elegibilidade, utilizar `content:status` inicialmente sem `--apply`, conforme o comando oficial. Não editar estados para contornar a máquina de transições.
- [ ] Reexecutar `bun run content:publish-check -- pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua` no contexto oficial quando a publicação for autorizada; exigir também CI e controles de release previstos pelo projeto.

## 5. Escopo desta entrega

Correção tipográfica exclusivamente nas referências 17 e 20: `et al..` para `et al.`; sincronizadas as cópias correntes e o índice gerado. Snapshots e ledger histórico do saneamento preservados. Não houve nova revisão científica, alteração de imagens, autoria, título, disclosure, numeração ou URLs bibliográficas. Minuta e checklist não constituem aprovações. Artigo continua em draft/writing; sem approved/published, merge ou deploy.

Resultados da execução desta etapa: `validacoes.json` e logs deste diretório. Diff: `correcao-tipografica.patch`. Nenhum gate bloqueado será tratado como aprovado.
