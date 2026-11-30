# ART-040 — Diagnóstico nominal dos testes e do symlink

Data: 29/11/2026. Escopo: diagnóstico, sem alteração de testes, timeouts, dependências, permissões do Windows ou infraestrutura.

## Comparação existente

A suíte completa da branch ART-040 registrou 1.213 pass, 6 fail, 1 error, 10.796 verificações, 1.219 testes em 140 arquivos. A base limpa 070364bdd25d72938f001091d131da27b57d4882 executou uma seleção de 95 testes em sete arquivos: 86 pass, 9 fail. Não se apresenta essa seleção como uma segunda suíte integral. As seis falhas nominais abaixo estão em ambos os logs. O SHA-256 de cada teste, fixtures relacionadas, package.json e bun.lock é idêntico nas duas árvores; valores em diagnostico-testes-encerramento.json.

| Caso nominal | Arquivo | Resultado ART-040 | Resultado base | Diagnóstico delimitado |
| --- | --- | --- | --- | --- |
| end-to-end: candidates, build validation, local installation, idempotence and exact rollback | scripts/i18n-operations/editorial-policy.test.ts | (fail) end-to-end: candidates, build validation, local installation, idempotence and exact rollback [884.96ms] | (fail) end-to-end: candidates, build validation, local installation, idempotence and exact rollback [1444.02ms] | Asserção literal usa separador / em caminho nativo Windows com barra inversa. Erro determinístico de portabilidade do teste, não do artigo. |
| complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy | scripts/i18n-operations/meaning.test.ts | (fail) complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy [5000.91ms] | (fail) complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy [5003.46ms] | Timeout padrão de 5000 ms durante ciclo simulado com 18 chamadas fictícias e persistência. Causa de desempenho exata não isolada; não é prova de falha de autenticação ou tradução real. |
| complete simulated calls persist usage and only create nonpublic pending drafts | scripts/i18n-operations/operations.test.ts | (fail) complete simulated calls persist usage and only create nonpublic pending drafts [2326.68ms] | (fail) complete simulated calls persist usage and only create nonpublic pending drafts [3398.53ms] | Mesmo problema de separadores: espera i18n/storage/review/ em caminho Windows. Comportamento de gravação não é invalidado pela asserção textual. |
| actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout | scripts/i18n-operations/policy-cycle.test.ts | (fail) actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout [5005.96ms] | (fail) actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout [5012.34ms] | Timeout na preparação do checkout temporário; log global mostra rejeição tardia em publicCheckout:44, symlink de node_modules. Medições isoladas variam entre timeout e erro de fixture, portanto nem todo atraso foi atribuído ao symlink. |
| standalone offline simulation and cost planner initialize without import cycles or credentials | scripts/i18n-operations/policy-cycle.test.ts | (fail) standalone offline simulation and cost planner initialize without import cycles or credentials [3636.18ms] | (fail) standalone offline simulation and cost planner initialize without import cycles or credentials [5012.21ms] | Log global da branch falha em publicCheckout:44 com EPERM antes de executar as duas CLIs; base falhou no mesmo caso com timeout. Não demonstra import cycle das CLIs. |
| symlink state is rejected and no unrelated target history is deleted | scripts/i18n-operations/state-copy.test.ts | (fail) symlink state is rejected and no unrelated target history is deleted [7.05ms] | (fail) symlink state is rejected and no unrelated target history is deleted [35.86ms] | Fixture falha na própria criação do symlink de arquivo, antes de chegar à função copyStateChecked cuja proteção deveria exercitar. EPERM reproduzido isoladamente em ambas as árvores. |

Essas seis falhas pertencem a i18n. Não são falhas Miniflare/D1 e não indicam que um envio real ou inferência paga foi realizado. Os transportes são simulados. A aceitação de risco de um release anterior não é aprovação automática deste artigo.

## Erro assíncrono: o que está comprovado

1. No log global, o caso actual EN/ES excede os 5.000 ms; logo depois aparece Unhandled error between tests com EPERM em publicCheckout, policy-cycle.test.ts:44, ao criar o symlink de node_modules. O caso standalone também falha nessa montagem, antes de chamar as CLIs.
2. O teste state-copy falha na criação do próprio link, na linha 47, antes da chamada da proteção copyStateChecked. Na execução isolada desta etapa, ART-040 e base falharam com EPERM em aproximadamente 14 ms. Portanto esse caso não é apenas um problema de timeout e não exercitou até o fim a proteção que pretendia testar.
3. Um probe mínimo, em diretório temporário próprio e com limpeza limitada ao prefixo criado, recebeu EPERM ao criar links de arquivo e de diretório, tanto em Node v24.18.1 quanto em Bun 1.3.14. Repetido no contexto solicitado para a suíte, manteve o resultado. Nenhuma permissão foi alterada; o motivo específico da negação (privilégio/política/proteção do sistema) não foi identificado.
4. Um teste sintético ignorado pelo repositório, com prazo de 10 ms e rejeição de Promise aos 80 ms, reproduziu a classificação de rejeição tardia entre testes. Resultado intencional desse probe: um teste passa, um falha e um erro assíncrono. Ele não integra nem altera os 1.219 testes reais. Isso demonstra mecanismo compatível com a tarefa que continua após o prazo, sem provar o custo de cada operação da fixture real.

## Variações preservadas como evidência

- Nova tentativa isolada de policy-cycle na branch, no contexto de sandbox padrão, falhou com ENOENT ao copiar uma fixture de ART-039 (659,65 ms). A mesma seleção na base chegou ao timeout (5.003,15 ms). No contexto solicitado para a suíte original, a branch também chegou ao timeout (5.008,33 ms). Não foi ocultado o ENOENT nem atribuída sua causa ao manuscrito ART-040.
- Os resultados mostram fragilidade/variação na montagem e no encerramento das fixtures de cópia. A causa de todos os atrasos não foi isolada. Os SHA-256 preservados dos arquivos reais afastam a interpretação de que o erro de cópia apagou ou modificou ART-039 no checkout.
- O teste meaning com 18 respostas fictícias e persistência também excede o prazo nas duas árvores; sua causa de desempenho permanece sem diagnóstico suficiente. Não atribuir automaticamente esse timeout ao symlink ou ao Miniflare.

## Correção mínima a avaliar em etapa própria

- Nos dois testes de caminho, usar construções de path.join/path.relative e checagem de confinamento da fixture; preservar a finalidade das asserções. Nenhuma mudança foi aplicada agora.
- Executar os testes reais no CI Linux já existente, que permite o uso de symlink apropriado, e exigir todos os checks. Não substituir por mocks, pular testes ou habilitar permissões globais do Windows apenas para obter verde.
- Tratar a vida das tarefas de fixture após timeout em investigação específica: não encerrar/remover recursos ainda utilizados e não absorver rejeições para mascará-las. Qualquer mudança exige teste real que demonstre o comportamento.
- Não aumentar indiscriminadamente o timeout. Primeiro medir preparação, cópia e encerramento em execução isolada, distinguindo custo de I/O e negação de symlink.

## Evidências locais e integridade dos logs

- Suíte ART-040: .git/art040/full-tests-final.log; SHA-256 9f741fa087745a438577048a8c4501a470f7216aa9322f71856a38eccd72e3c4.
- Seleção da base: .git/art040/baseline-tests.log; SHA-256 cf639e108de45437cb3e1237201b3889681c3847b53934bd78ff46ae59f422e4.
- Probes desta etapa: .git/art040-encerramento/symlink-branch.log, symlink-base.log, policy-isolated-branch.log, policy-isolated-base.log, policy-same-context-branch.log, node-symlink-same-context.json, bun-symlink-same-context.json e late-rejection.log.
- Todos os arquivos do artigo, imagens, gerados e testes já presentes no snapshot permaneceram idênticos nesta auditoria.

Parecer técnico: não há regressão demonstrada do runtime do portal por essas seis falhas, mas isso não autoriza ignorar gates. O CI obrigatório e o saneamento editorial ainda precisam ser aprovados antes de um release.
