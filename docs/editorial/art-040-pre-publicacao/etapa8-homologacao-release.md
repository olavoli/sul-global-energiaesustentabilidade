# ART-040 — Etapa 8: quadro de homologação e preparação do release

Data: 29/11/2026. Branch: `codex/art-040-integracao`. Estado preservado: **draft/writing**. Só foram produzidos relatórios e uma prévia local; nenhuma declaração, transição, merge, deploy ou publicação aplicada.

## A. Somente decisões que exigem confirmação humana

Este quadro reúne as decisões restantes; não repete os 22 campos já atendidos ou meramente informativos. Valores propostos **não são valores vigentes**.

| Decisão / campos exatos | Valor atual | Valor proposto | Significado | Evidência disponível / faltante | Responsável | Consequência |
|---|---|---|---|---|---|---|
| A1 — `imageRequirements.authorization`, `imageRequirements.license`, `cover.license` | {"authorization":"Autorizada integração local das quatro imagens nesta conversa; publicação ainda não autorizada.","briefLicense":"Procedência registrada. Condições de uso para publicação devem ser documentadas antes da aprovação final.","coverLicense":"Arquivo fornecido pelo responsável editorial para integração do ART-040; condições de publicação a confirmar no fluxo editorial."} | {"authorization":"O responsável editorial autoriza expressamente o uso e a publicação editorial das quatro imagens fornecidas para o ART-040 (Hero e infográficos 1, 2 e 3), inclusive o logotipo da Hero, no portal Sul Global, com os créditos e a Nota de Transparência preservados.","license":"Uso editorial das quatro imagens no ART-040 autorizado pelo responsável editorial. Hero e três infográficos gerados com ChatGPT (OpenAI); logotipo da Hero inserido no Microsoft PowerPoint (PPTX). Uso sujeito às condições aplicáveis e aos direitos sobre os elementos fornecidos. Não constitui licença CC ou garantia de exclusividade."} | Confirma poder autorizar os arquivos e o logotipo e permite sua publicação editorial específica; não cria cessão, exclusividade nem aval da OpenAI/Microsoft. | Quatro PNGs e hashes, procedência declarada pelo responsável, Nota aprovada e termos oficiais consultados. Falta a autorização expressa de publicação, distinta da integração local. | Responsável editorial/autorizante das quatro imagens, com autoridade sobre os elementos fornecidos. | Permite registrar autorização e condições reais de uso nos campos existentes. Não publica nem autoriza deploy. |
| A2 — `conflictsOfInterestEvaluated`, `editorialRisks[] (resultado literal)` | {"evaluated":false,"result":"Sem declaração específica registrada para ART-040. Existe disclosure geral do autor no cadastro, que não substitui esta avaliação."} | {"evaluated":"true somente após avaliação humana expressa","result":"[Resultado efetivamente declarado pelo responsável: vínculos a informar, ou declaração de que não identificou conflitos após avaliação.]"} | True confirma que houve avaliação humana; não significa por si só ausência de conflitos. | Autoria Olavo Oliveira confirmada e cadastro verified. Falta a avaliação específica do responsável para este artigo. | Responsável editorial humano; autor informa seus vínculos relevantes. | Permite registrar o booleano e o resultado real, resolvendo o bloqueio de avaliação. Não inferir sponsored nem ausência de vínculos. |
| A3 — `researchStatus`, `draftStage`, `status`, `approvedAt`, `openQuestions[] / concreteImpediments[] (encerramento condicionado)` | {"researchStatus":"fact-checking","draftStage":"writing","status":"draft","approvedAt":"ausente","openQuestions":["Referência Microsoft e sequência Vancouver saneadas; WEO conferido no texto extraído do Box 1.10, p. 86, nota 5 e Figura 1.39, p. 87.","Sentença de 2024 e pertinência SEA de 2026 separadas; proponente Dataluna e endereço documentados, sem inferir operação.","Avaliação humana de conflitos de interesse ainda não registrada para o ART-040."],"concreteImpediments":["Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6.","Declarações humanas de condições de uso das imagens e avaliação de conflitos ainda não registradas."]} | {"researchStatus":"ready-for-writing somente após eliminar os bloqueadores reais","draftStage":"review-ready após conclusão documental","status":"review e depois approved pelo fluxo oficial, após homologação humana","approvedAt":"data efetiva registrada pela CLI quando autorizada a transição para approved","questionsAndImpediments":"Encerrar apenas os itens comprovadamente resolvidos; manter impedimentos técnicos sem evidência de aprovação."} | Homologa o conteúdo revisado e autoriza registrar as decisões administrativas confirmadas. Não equivale a aprovação da suíte global nem a autorização de publicação/deploy. | Auditorias científicas/bibliográficas, WEO confirmado no trecho primário extraído, matriz de 28 atribuições, integridade e prévia final. Falta a decisão humana de homologação desta versão. | Responsável editorial humano; operador executa somente transições elegíveis autorizadas. | Permite preparar/promover o fluxo editorial até approved quando os gates aplicáveis permitirem. Merge, published e deploy continuarão sujeitos a autorização expressa própria e CI aprovado. |

### Formulações para resposta do responsável — ainda não registradas

**A1**

> Autorizo o uso e a publicação editorial das quatro imagens do ART-040, inclusive o logotipo da Hero, no Sul Global, preservando créditos e Nota de Transparência; confirmo que posso autorizar esse uso e informo eventuais restrições aplicáveis.

**A2**

> Avaliei os vínculos relevantes para o ART-040. Resultado: [declaração efetiva].

**A3**

> Homologo editorialmente o conteúdo revisado do ART-040 identificado pelo SHA-256 do MDX a3a5177bc49d4200d64261cdd3fa2a538eb9473a41b8f785cd91490903f919d3 e pelas limitações documentadas. Autorizo registrar somente as declarações que confirmei e encerrar apenas pendências comprovadamente resolvidas; preparar as transições editoriais elegíveis até approved, sem publicar ou executar deploy.

O resultado de conflitos precisa ser informado em palavras; não se oferece ausência como resultado automático. Na aprovação editorial, o hash identifica o conteúdo revisado antes das mudanças de metadados autorizadas. A autorização futura para published/merge/deploy continua separada. Não se solicita novo revisor, assinatura retroativa ou comprovação já existente de autoria/ferramentas.

## B. Validações e atualizações técnicas ainda necessárias

| Campo / controle | Valor atual | Proposta | Evidência necessária | Consequência |
|---|---|---|---|---|
| openQuestions[] | ["Referência Microsoft e sequência Vancouver saneadas; WEO conferido no texto extraído do Box 1.10, p. 86, nota 5 e Figura 1.39, p. 87.","Sentença de 2024 e pertinência SEA de 2026 separadas; proponente Dataluna e endereço documentados, sem inferir operação.","Avaliação humana de conflitos de interesse ainda não registrada para o ART-040."] | Após autorização administrativa, retirar da lista ativa os registros de WEO/Cerrillos já resolvidos, com referências à Etapa 6; encerrar a pergunta de conflitos somente depois de A2. | Etapa 6 e declaração humana A2. Nenhuma nova revisão geral necessária. | Remove o bloqueio mecânico de perguntas abertas somente quando todas estiverem resolvidas. |
| concreteImpediments[] | ["Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6.","Declarações humanas de condições de uso das imagens e avaliação de conflitos ainda não registradas."] | Encerrar cada texto somente com declaração humana correspondente ou evidência técnica válida. Não limpar em bloco. | A1/A2 para documentação humana; resultado real dos gates de release para testes. | Preserva bloqueios que não foram superados por evidência. |
| evaluateResearch / reviewArticle / publishCheck | {"researchBlockers":["Resolver perguntas abertas.","Avaliar conflitos de interesse.","researchStatus ainda não é ready-for-writing.","Impedimento concreto: Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6.","Impedimento concreto: Declarações humanas de condições de uso das imagens e avaliação de conflitos ainda não registradas."],"reviewBlockers":[],"publishBlockers":["Publicação exige estado approved ou scheduled elegível."]} | Reavaliar após as decisões e atualizações autorizadas; exigir elegibilidade real para cada transição. | Schema/CLI oficiais em leitura e testes de fluxo. | Conclui validação formal; não substitui homologação humana. |
| .github/workflows/ci.yml: jobs.quality e jobs.visual | Não há CI do release ART-040 aprovado nesta etapa; suíte Windows integral anterior continua com falhas. | Após preparar commit/PR autorizado, executar os jobs obrigatórios no commit exato e exigir sucesso. | Relatório real do CI; inclui typecheck, lint, testes, build, smokes e verificações visuais previstos. | Comprova o release, sem dispensar falhas pela revisão editorial. |
| Configuração/artefato de produção e pós-deploy | Não executados nesta etapa. | Somente após autorização expressa de publicação: seguir docs/DEPLOYMENT.md, preservar rollback, bindings, vars/secrets; check e dry-run oficiais; smoke após eventual deploy. | Artefato e resultados dos controles oficiais do commit aprovado. | Nenhuma alteração remota nesta etapa; não é decisão científica nem declaração humana a inventar. |

Essas verificações não exigem declarar inexistência de conflito ou autorizar imagem por inferência. As edições administrativas dependem da autorização descrita em A3; seus resultados dependem das evidências reais de A1/A2 e dos testes. research:status/research:validate são consultas; a CLI de status do artigo usa dry-run e só grava com --apply. Não se executarão essas mudanças nesta etapa.

## C. Evidências que ainda faltam

- **Autorização específica e resultado da avaliação humana:** Faltam A1/A2/A3; textos propostos não são aprovação. A declaração geral do perfil do autor não preenche automaticamente o briefing do ART-040. Encerramento: Confirmações humanas reais e registro autorizado.
- **Suíte global/CI do release:** A falha divergente não se repetiu e não há regressão demonstrada. EPERM de symlink é compartilhado; continuam registrados separadores Windows e timeouts. A raiz de todos os atrasos não foi isolada. Encerramento: CI obrigatório aprovado no commit exato; nenhuma aceitação de risco de outro release é transportada para este artigo.
- **Alcance dos direitos sobre insumos/logotipo:** As ferramentas foram identificadas, mas isso não comprova autoridade do autorizante sobre todos os elementos. Não foi encontrada vedação específica de publicação destes PNGs nos termos consultados. Encerramento: Confirmação abrangida em A1, com restrições concretas informadas se houver; não se pede licença CC, exclusividade ou contratação de plano.

A causa raiz completa dos timeouts continua desconhecida; isso não prova regressão de produção. O teste divergente não foi reproduzido nas duas árvores na Etapa 7, isolado e no arquivo completo. EPERM ocorre na própria preparação do symlink, antes da função protegida. Não modificar timeouts, permissões ou asserções para obter aprovação.

## Condições de uso das imagens

A procedência foi fornecida: Hero e três infográficos ChatGPT (OpenAI), logotipo da Hero aplicado no PowerPoint (PPTX). Os [termos individuais da OpenAI](https://openai.com/policies/row-terms-of-use/) atribuem ao usuário os direitos da OpenAI sobre a saída, dentro dos limites legais; exigem direitos sobre as entradas, revisão e transparência. Não garantem exclusividade. O [contrato empresarial](https://openai.com/policies/services-agreement/) trata a saída como conteúdo do Customer nos serviços que abrange. Não se presume a modalidade da conta usada. Os [termos adicionais](https://openai.com/policies/service-terms/) também integram o contrato aplicável.

O [contrato Microsoft](https://www.microsoft.com/en-us/servicesagreement), seção Your Content, não transfere à Microsoft a propriedade do conteúdo do usuário; a seção Microsoft 365 remete à licença aplicável ao aplicativo. Inserir um logotipo no PowerPoint não concede direitos sobre o próprio logotipo.

**Restrição concreta identificada nos termos:** devem ser respeitados os direitos dos insumos/logotipo e não se deve apresentar a criação artificial como humana ou endossada pelas plataformas. **Não foi identificada vedação específica de publicação editorial destes PNGs ou exigência demonstrada de serviço pago novo.** Não se atribui licença CC, exclusividade ou titularidade irrestrita por causa do nome da ferramenta. Limites da consulta: conta/plano, versões históricas e contrato do aplicativo instalado não foram auditados; não há evidência concreta que justifique convertê-los em uma nova exigência de contratação. A1 confirma a autorização editorial e a autoridade sobre os arquivos fornecidos; restrições conhecidas devem ser registradas. Detalhes em etapa8-condicoes-imagens.json.

## Encerramento científico e bibliográfico documentado

Não houve nova revisão geral ou mudança do manuscrito.

| Bloqueio conhecido | Estado comprovado | Limitação preservada |
|---|---|---|
| Correspondência das referências IEA | Corrigida na etapa autorizada | Não confundir todos os data centers com IA |
| WEO: 885/240 bilhões de litros, 2025 | Confirmado no texto primário extraído: Box 1.10, p. 86, nota 5; Figura 1.39, p. 87 | PDF binário/captura não obtidos; não reprodução independente do modelo |
| Microsoft e ACM | Documento específico e metadados DOI corrigidos | Artigo completo da editora teve restrição de acesso; metadados primários/preprint delimitados |
| Chile: sentença 2024 e SEA 2026 | Fontes primárias e cronologia separadas | Pertinência não equivale a autorização irrestrita nem prova de operação |
| Conclusão e atribuições | Cenas não documentadas corrigidas; 28 ocorrências auditadas | Interpretação editorial não tratada como entrevista literal |
| Vancouver | 25 referências com remissões por primeira ocorrência | Limitações de acesso de fontes específicas permanecem no dossiê |

Acesso direto ao EUR-Lex, notícia de Canelones e conteúdo completo do Diario Financiero teve limitações registradas. As correspondências foram delimitadas com documentos primários e/ou texto institucional recuperado; não foram promovidas a leitura integral. Não surgiu novo erro científico demonstrado que justifique reabrir a revisão. Declarações humanas e CI não estão resolvidos apenas porque foram analisados.

## Prévia local definitiva

[Abrir ART-040 na prévia responsiva](http://127.0.0.1:8141/artigo/a-inteligencia-artificial-tem-sede-a-disputa-por-agua-e-energia-na-nova-geografia-dos-data-centers). A mesma URL se adapta à largura da janela; 1440 px desktop, 768 px tablet e 390 px celular.

| Largura | Captura completa | Topo | Nota de Transparência |
|---|---|---|---|
| 1440 px | [Completa](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/1440-completa.png>) | [Topo](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/1440-inicio.png>) | [Nota](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/1440-nota.png>) |
| 768 px | [Completa](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/768-completa.png>) | [Topo](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/768-inicio.png>) | [Nota](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/768-nota.png>) |
| 390 px | [Completa](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/390-completa.png>) | [Topo](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/390-inicio.png>) | [Nota](<C:/Users/IMAGINE SOL SUS/.codex/visualizations/2026/11/05/01a1ac09-844a-7bd3-99d1-09b18bd78856/art-040/etapa8/390-nota.png>) |

Confirmados nas três larguras: Hero antes dos pontos-chave; infográfico 1 após pegada hídrica e antes de Estados Unidos; infográfico 2 após Chile/Uruguai e antes do Brasil; infográfico 3 após a segunda tabela e antes da seção de exigências; cinco pontos-chave; duas tabelas; destaque antes da conclusão; 25 referências e Nota literal. Nenhuma imagem substituída ou reprocessada.

Fontes Newsreader e Inter Tight carregadas, iguais às definidas no portal. As tabelas preservam rolagem interna e foco de teclado; não há rolagem horizontal da página. Contraste computado em 164 elementos por largura: mínimo 6.60:1, zero falhas detectadas; foco de link/tabelas verificado, imagens decodificadas e zero pageerror. Isso não é certificação exaustiva de acessibilidade nem teste completo de leitor de tela.

A prévia usa o componente real ArticleDetailView e assets reais em laboratório local isolado; não substitui o Worker/SSR oficial. HTTP 200 confirmado, noindex/nofollow e no-store; somente loopback. Nenhuma rota pública, indexação ou tarefa social foi criada. O servidor deve permanecer em execução para os links locais funcionarem.

## Parecer técnico final

Risco específico de regressão introduzida pelo ART-040: **não demonstrado** pelas comparações. O material visual e a integridade estão aprovados nas verificações locais desta etapa. O risco operacional residual não foi zerado: há falhas Windows compartilhadas e timeouts de causa incompleta; os resultados parciais não constituem suíte global aprovada. TypeScript/lint/MDX/build passaram na Etapa 6 e 52 testes de gates/integridade passaram na Etapa 7; não se apresenta isso como novo CI do release.

**Pronto para decisão humana sobre A1/A2/A3 e posterior preparação controlada do release; ainda não liberado para publicação.** Somente após declarações reais, atualização autorizada dos campos, transições elegíveis, CI obrigatório aprovado e autorização específica de publicação poderá haver merge/deploy. Não se transportou aceitação de risco de outro artigo. Manuscrito/briefing, 25 referências, quatro PNGs, cinco pontos-chave, duas tabelas, destaque, Nota e evidências da Etapa 6 permanecem idênticos.
