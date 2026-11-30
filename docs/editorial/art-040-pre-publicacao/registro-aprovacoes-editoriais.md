# ART-040 — Registro das aprovações editoriais

Data do registro: 29/11/2026. Branch: `codex/art-040-integracao`. A mensagem “SUL GLOBAL | ART-040 — Registro das aprovações editoriais” do responsável editorial, nesta conversa, é a evidência das decisões abaixo. Não se atribui assinatura, identidade de revisor independente ou data retroativa de revisão.

## Decisões efetivamente concedidas

1. Publicação editorial das quatro imagens do ART-040, incluindo o logotipo posteriormente inserido na Hero. Não foram informadas restrições adicionais. Isso não foi convertido em licença CC, exclusividade ou cessão irrestrita de direitos de terceiros.
2. Aprovação da versão revisada do manuscrito, com 25 referências, duas tabelas, cinco pontos-chave, destaque e Nota de Transparência preservados.
3. Registro dessas decisões e transições editoriais somente quando elegíveis pelo fluxo existente. Não foi concedida dispensa de gates, declaração de conflitos ou autorização de merge/deploy/publicação em produção nesta etapa.

A versão de conteúdo homologada corresponde ao snapshot MDX SHA-256 `a3a5177bc49d4200d64261cdd3fa2a538eb9473a41b8f785cd91490903f919d3`. O SHA atual é `0fd976387d18a5e1a4be521ea2e38d060c43bcb4b4597e7a8b118c8d49606742`, porque cover.license foi atualizado administrativamente. O corpo é byte a byte idêntico (hash `b0960c6f4fb4ff332f85abdee3b2505497567f1b499edc8b68f1963f20d687d9`). Todos os demais metadados do MDX foram comparados e permaneceram iguais.

## Campos atualizados e justificativa

| Campo | Antes | Depois | Motivo |
|---|---|---|---|
| `imageRequirements.authorization` | Autorizada integração local das quatro imagens nesta conversa; publicação ainda não autorizada. | O responsável editorial autorizou expressamente a publicação editorial das quatro imagens do ART-040 (Hero e infográficos 1, 2 e 3), incluindo o logotipo inserido posteriormente na Hero, preservando os arquivos, créditos e a Nota de Transparência. | Autorização expressa atual do responsável editorial. |
| `imageRequirements.license` | Procedência registrada. Condições de uso para publicação devem ser documentadas antes da aprovação final. | Uso editorial das quatro imagens no ART-040 autorizado expressamente pelo responsável editorial. Hero e três infográficos criados com ChatGPT (OpenAI); logotipo da Hero inserido no Microsoft PowerPoint (PPTX). Não foram informadas restrições adicionais de uso. Condições aplicáveis e direitos de terceiros preservados; não se atribui licença CC ou exclusividade. | Registrar escopo autorizado e ausência de restrições adicionais informadas; sem inventar cessão ou exclusividade. |
| `openQuestions[]` | ["Referência Microsoft e sequência Vancouver saneadas; WEO conferido no texto extraído do Box 1.10, p. 86, nota 5 e Figura 1.39, p. 87.","Sentença de 2024 e pertinência SEA de 2026 separadas; proponente Dataluna e endereço documentados, sem inferir operação.","Avaliação humana de conflitos de interesse ainda não registrada para o ART-040."] | ["Avaliação humana de conflitos de interesse ainda não registrada para o ART-040."] | Encerramento documental apenas dos registros de WEO e Cerrillos já comprovados na Etapa 6; avaliação humana de conflitos continua aberta. |
| `cover.license` | Arquivo fornecido pelo responsável editorial para integração do ART-040; condições de publicação a confirmar no fluxo editorial. | Uso editorial das quatro imagens no ART-040 autorizado expressamente pelo responsável editorial. Hero e três infográficos criados com ChatGPT (OpenAI); logotipo da Hero inserido no Microsoft PowerPoint (PPTX). Não foram informadas restrições adicionais de uso. Condições aplicáveis e direitos de terceiros preservados; não se atribui licença CC ou exclusividade. | Sincronizar as condições de uso efetivamente autorizadas. |
| `editorialRisks[]` | ["Correções autorizadas e renumeração Vancouver registradas individualmente em correcoes-cientificas.json; WEO confirmado textualmente, com limites de acesso registrados em etapa6-weo.json.","Autoria Olavo Oliveira confirmada expressamente; não há aprovação de publicação registrada."] | ["Correções autorizadas e renumeração Vancouver registradas individualmente em correcoes-cientificas.json; WEO confirmado textualmente, com limites de acesso registrados em etapa6-weo.json.","O responsável editorial aprovou expressamente a versão revisada do manuscrito ART-040, com 25 referências, tabelas, cinco pontos-chave, destaque e Nota de Transparência. O registro e as transições elegíveis foram autorizados; não há autorização de merge, deploy ou publicação em produção nesta etapa.","Não foi declarada avaliação específica de conflitos de interesse para o ART-040; conflictsOfInterestEvaluated permanece false. A aprovação do manuscrito não encerra esse gate."] | Registrar homologação humana real e limite da decisão; não inventar avaliação de conflitos. |
| `concreteImpediments[]` | ["Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6.","Declarações humanas de condições de uso das imagens e avaliação de conflitos ainda não registradas."] | ["Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6.","Avaliação humana de conflitos de interesse do ART-040 ainda não declarada explicitamente."] | Remover apenas a parte de imagens agora resolvida; preservar conflitos e suíte/CI pendentes. |

As duas entradas de openQuestions sobre WEO e Cerrillos já eram fatos encerrados e documentados; foram removidas somente da lista ativa, sem eliminar a auditoria, fact-checks ou suas limitações. A única pergunta aberta é a avaliação específica de conflitos. A parte do impedimento de imagens foi encerrada pela autorização expressa; a pendência de conflitos e a técnica da suíte/CI foram preservadas.

## Gates atualizados

| Controle | Estado |
|---|---|
| Autorização das quatro imagens | Registrada em imageRequirements.authorization |
| Condições de uso | Registradas em imageRequirements.license e cover.license |
| Aprovação humana do conteúdo | Registrada em editorialRisks e neste dossiê |
| conflictsOfInterestEvaluated | **false**, sem declaração de resultado |
| researchStatus | **fact-checking**, gate ainda bloqueado |
| draftStage / status | **writing / draft** |
| approvedAt / publishedAt | Ausentes; nenhuma transição formal elegível executada |
| CI integral do release | Pendente; aprovação parcial/local não equivale a CI aprovado |

Bloqueadores reais retornados por evaluateResearch:

- Resolver perguntas abertas.
- Avaliar conflitos de interesse.
- researchStatus ainda não é ready-for-writing.
- Impedimento concreto: Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6.
- Impedimento concreto: Avaliação humana de conflitos de interesse do ART-040 ainda não declarada explicitamente.

reviewArticle retornou zero bloqueadores de metadados; isso não substitui o gate de pesquisa nem autoriza a transição. publishCheck, em avaliação somente em memória no contexto oficial, continua bloqueado por estado não elegível.

A preparação em memória da transição draft → review foi rejeitada pelo fluxo existente:

> Error: Pesquisa ainda não permite review: Resolver perguntas abertas. Avaliar conflitos de interesse. researchStatus ainda não é ready-for-writing. Impedimento concreto: Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6. Impedimento concreto: Avaliação humana de conflitos de interesse do ART-040 ainda não declarada explicitamente.

Nenhuma escrita de status foi executada. Não se adicionou approvedAt para simular a passagem pelo fluxo; a aprovação humana do conteúdo está documentada e não precisará ser reinventada, mas sua formalização em approved depende da elegibilidade.

## Validações e preservação

A geração editorial terminou com zero erros e 27 avisos conhecidos de outros artigos/demos. Os arquivos gerados foram atualizados para refletir a licença da capa. Testes selecionados de ART-040, pesquisa/autoria, transições, persistência JSON, contrato de fontes e navegação: **57 aprovados, zero falhas, 635 verificações**. Schema do briefing aprovado; artigo continua ausente do repositório público, sitemap e RSS. Resultados de TypeScript/lint/MDX/build em `registro-aprovacoes-validacao.json`.

Quatro PNGs originais com hashes preservados; nenhuma reedição de imagem. Nota de Transparência literal com hash `0f3ca7b41bb26eec76b403cc7c4f60cc0061f76275d491df3b609000c476c339` preservada. Corpo científico, 25 referências, duas tabelas, cinco pontos-chave, destaque e posições das imagens inalterados. Nenhuma mudança de ART-037/038, verbetes, testes, timeouts, permissões, secrets, tokens, D1 ou Worker social. Não houve nova revisão geral do manuscrito nem nova inferência paga.

A suíte global não foi repetida para tentar obter verde em uma alteração administrativa; falhas ambientais/instabilidades já documentadas permanecem registradas. CI quality e visual do release continuam obrigatórios.

## Estado final

Autorizações de imagens e homologação do manuscrito registradas. **Aguardar declaração explícita da avaliação de conflitos**, com seu resultado real; não presumir ausência nem copiar o disclosure geral do autor. Preservar a exigência de aprovação técnica integral e demais gates. ART-040 continua **draft/writing**, briefing **fact-checking**, sem merge, deploy ou publicação em produção.

Resultado final desta execução: TypeScript, ESLint e MDX/build de produção aprovados (exit 0). Testes selecionados: 57 aprovados, zero falhas, 635 verificações. Isto não aprova a suíte global nem o CI do release. Nenhum status foi alterado.
