# ART-040 — Etapa 6: diagnóstico individual de testes

## Condições

Mesmos sete arquivos, 88 testes por árvore, execução sequencial, mesmo Bun 1.3.14 e Windows, mesmo contexto permitido, sem build/lint concorrente nas seleções. Nenhuma alteração de teste, timeout, fixture, asserção, dependência ou permissão.

| Execução | Passaram | Falharam |
|---|---:|---:|
| oldBranch | 1201 | 18 |
| oldBase | 1208 | 7 |
| branch | 80 | 8 |
| base | 81 | 7 |
| stateBranch | 2 | 1 |
| stateBase | 2 | 1 |

## Identificação e comparação

18 falhas na antiga branch e sete na antiga base formam 19 identificadores distintos (seis comuns). Os dois nomes adicionais surgidos na nova seleção também estão registrados abaixo. Pass/fail são resultados reais, não substituição de testes por mocks simplificados.

| Identificador e arquivo | Branch anterior | Base anterior | Branch nova | Base nova | Classificação / evidência |
|---|---|---|---|---|---|
| pending identical publication can recover without replacing artifacts or paying again<br>scripts/i18n-operations/automatic-safety.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| generated public index accepts technical attestation and excludes outdated automatic editions<br>scripts/i18n-operations/automatic-safety.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| public routes admit technical editions but not pending or fake-human records<br>scripts/i18n-operations/automatic-safety.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| complete offline discovery translation validation and publication are idempotent<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| source change schedules updated editions rather than claiming stale translations current<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| a failed publication resumes from complete run without another paid call<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| bounded known-usage retry reserves a second attempt in contingency<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| historical unknown billing remains unknown and fully reserved under explicit covered policy<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| unknown network dispatch is quarantined across restarts without repeating it<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| durable checkpoint failure stops before transport<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| attestation rejects content tampering and never fabricates human approval<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| an unresolved article does not starve the next article<br>scripts/i18n-operations/automatic.test.ts | fail | pass | pass | pass | Timeout não reproduzido na seleção equivalente: Log global anterior registra limite de 5000 ms; nova execução real passa na branch e na base. A fixture copia o-que-e-potencia e suporte de i18n, não o ART-040. Carga concorrente/IO é hipótese, não causa raiz demonstrada. |
| end-to-end: candidates, build validation, local installation, idempotence and exact rollback<br>scripts/i18n-operations/editorial-policy.test.ts | fail | fail | fail | fail | Problema de ambiente Windows / portabilidade da asserção: Espera test-results/ mas recebe caminho nativo com separador inverso; stack editorial-policy.test.ts:120. Resultado igual nas duas árvores. |
| complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy<br>scripts/i18n-operations/meaning.test.ts | fail | fail | fail | fail | Timeout / causa de desempenho ainda desconhecida: Ciclo com 18 respostas fictícias, persistência e mudanças de relógio global excede 5000 ms nas duas árvores. Nenhum input do ART-040 integra a fixture. |
| complete simulated calls persist usage and only create nonpublic pending drafts<br>scripts/i18n-operations/operations.test.ts | fail | fail | fail | fail | Problema de ambiente Windows / portabilidade da asserção: Espera i18n/storage/review/ mas recebe caminho nativo Windows; stack operations.test.ts:271. Não é falha de envio nem de token. |
| actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout<br>scripts/i18n-operations/policy-cycle.test.ts | fail | fail | fail | fail | Falha de preparação de fixture + timeout: Nova seleção excede 5000 ms em ambas as árvores; histórico contém EPERM em publicCheckout:44 ao criar node_modules e rejeição posterior ao timeout. Não inferir que cada timeout tem exclusivamente essa causa. |
| standalone offline simulation and cost planner initialize without import cycles or credentials<br>scripts/i18n-operations/policy-cycle.test.ts | fail | fail | fail | fail | Falha de preparação de fixture + timeout: Nova seleção excede 5000 ms em ambas as árvores; histórico contém EPERM em publicCheckout:44 ao criar node_modules e rejeição posterior ao timeout. Não inferir que cada timeout tem exclusivamente essa causa. |
| symlink state is rejected and no unrelated target history is deleted<br>scripts/i18n-operations/state-copy.test.ts | fail | fail | fail | fail | Falha de fixture / restrição de symlink Windows: EPERM na criação do symlink pela própria fixture; função copyStateChecked não chega a ser exercitada. Reproduzido em ambos os testes isolados, cerca de 6 ms. |
| provider authentication rejection is recorded and cannot be retried automatically<br>scripts/i18n-operations/meaning.test.ts | pass | fail | pass | pass | Estado temporal de fixture / causa ainda não comprovada: Na base antiga esperava provider-auth-rejected, mas recebeu free-quota-stale (meaning.test.ts:251). O caso anterior excede prazo e muda setSystemTime em laço com restauração no finally. Corrida do relógio entre tarefas sobreviventes é hipótese documentada, não causalidade provada. |
| fresh mocked translations are staged once and resumed from private checkpoints under the daily quota<br>scripts/i18n-operations/policy-cycle.test.ts | pass | pass | fail | fail | Timeout de ciclo simulado / preexistente na base: Falha por 5000 ms na nova seleção de ambas as árvores; não fazia parte dos 18 nomes originais. Custo de cada fase ainda sem isolamento suficiente. |
| a silent copy no-op is rejected before any checkpoint can be acknowledged<br>scripts/i18n-operations/state-copy.test.ts | pass | pass | fail | pass | Timeout transitório / causa ainda desconhecida: Excedeu 5000 ms na seleção da branch, passou na base e voltou a passar isoladamente nas duas árvores. Não envolve o manuscrito nem criação de link. |

## Resultado das 12 falhas adicionais

**12 de 12 passaram na nova seleção nas duas árvores**, sem alteração de limite ou asserção. O primeiro timeout antigo ocorreu após cerca de 16 segundos, com limite de 5 segundos; as demais falhas também indicam timeout. Isso distingue a ocorrência temporal da falha de uma divergência funcional determinística, mas não identifica, sozinho, a causa de todo atraso.

A medição suplementar usou a própria fixture e runAutomaticCycle com transporte fictício, sem editar seu código. Branch: preparo 95 ms, ciclo 1701 ms, limpeza 30 ms, total 1825 ms. Base: preparo 93 ms, ciclo 2028 ms, limpeza 33 ms, total 2155 ms. Ambos produziram quatro respostas fictícias e SIMULATED_PUBLICATION em diretório temporário. Não publicaram conteúdo real. A medição não substitui os testes e não prova o custo em todas as condições.

## Mensagens e stack traces

O JSON anexo contém a mensagem integral de cada falha e stack disponível por execução, normalização somente dos caminhos de raiz/temporários para comparação e hashes dos logs. Para timeouts sem stack fornecido pelo Bun, não foi inventado ponto de falha. Asserções Windows: editorial-policy:120 e operations:271. Symlink: criação na fixture state-copy; policy-cycle publicCheckout:44 no histórico. Erro exclusivo da base antiga: esperado provider-auth-rejected, recebido free-quota-stale em meaning:251.

## Correções e prontidão

Não foi comprovada regressão introduzida pelo ART-040; nenhuma correção de runtime/teste foi aplicada. As duas incompatibilidades de separador devem ser tratadas com path.join/path.relative e preservação do objetivo do teste, em escopo próprio. Symlinks exigem ambiente compatível, sem ampliar permissões globais nesta tarefa. Timeouts e a possível interferência de relógio global continuam sujeitos a diagnóstico causal.

A nova oscilação do teste silent copy passou isoladamente nas duas árvores; o teste de symlink falhou isoladamente nas duas, com EPERM. Mantidos os registros de ambas as ocorrências. A suíte global não está aprovada e não há dispensa dos checks obrigatórios de CI.

Teste provider authentication isolado: passou nas duas árvores, uma aprovação e quatro verificações em cada. Isso não comprova a hipótese de corrida do relógio; confirma que a divergência free-quota-stale não se repetiu isoladamente. Logs e filtro registrados no JSON.
