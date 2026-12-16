# ART-041 — bloqueios reais remanescentes

16/12/2026. Branch `codex/art-041-integracao`, worktree isolada informada. A avaliação de conflitos documentada foi registrada: `conflictsOfInterestEvaluated: true`, preservando Olavo Oliveira como proprietário do Sul Global e a ausência declarada de outros vínculos pertinentes. Não é mais pendência solicitar essa declaração.

| Bloqueio remanescente | Informação/decisão necessária | Situação |
|---|---|---|
| Aplicabilidade das condições da Hero | Nome/URL da plataforma efetivamente utilizada com Nano Banana 3.0, modalidade relevante de conta e data aproximada da geração | Modelo identificado; aplicativo/API/intermediário não identificado. Termos Google foram pesquisados condicionalmente, não atribuídos ao caso sem evidência |
| Autorização editorial específica das três imagens e derivados, incluindo logotipo | Responsável legitimado decidir sobre a [minuta não preenchida](autorizacao-imagens-minuta.md), após conferir os termos aplicáveis e eventuais insumos de terceiros | Produção interna e origem criativa da marca já documentadas; isso não constitui autorização de publicação do ART-041. A minuta não foi aprovada nem assinada |
| Liberação do artigo pelo fluxo oficial | Depois da resolução documental, encerrar pesquisa, obter decisão editorial final e executar as transições e os controles oficiais no contexto de publicação autorizado | Pesquisa continua fact-checking por direitos ainda pendentes; artigo preservado em draft/writing. Contexto oficial não configurado nesta prévia; isso não é falha técnica comprovada nem motivo para simular produção |

Condições gerais do ChatGPT foram verificadas nas fontes oficiais e não revelaram proibição geral do uso editorial/comercial das saídas próprias, sujeito às condições e aos direitos de terceiros. Não se apresenta falta de plano pago, exclusividade, registro no INPI, nova declaração de produção ou repetição da declaração de conflitos como bloqueio. A documentação prévia da logomarca foi localizada e reutilizada, sem presumir titularidade só pelo PNG. Evidências e limites em [investigacao-servicos-logotipo.md](investigacao-servicos-logotipo.md).

Validações: conteúdo/schema sem erros; 52 testes aprovados na reexecução, 463 asserções em 7 arquivos. Primeira execução: 51 aprovados e um timeout no teste “todos os MDX compilam sem navegação duplicada e sem gerar pontos-chave” (limite 5 s, observado 10,34 s). Reexecução da mesma seleção: 52 aprovados em 4,13 s, sem alterar código de produção, limite ou asserções do teste; o timeout não foi reproduzido e sua causa precisa não foi determinada. Logs inicial e de reexecução preservados.

`research:validate`: três bloqueadores derivados dos direitos pendentes — pergunta aberta, pesquisa não encerrada e impedimento de direitos. `content:publish-check`: licença de capa ainda desconhecida, estado não aprovado e ausência de contexto oficial. Nenhum deles foi contornado. `git diff --check` passou. TypeScript/lint/build completos não foram repetidos: MDX, componentes e geração não mudaram nesta rodada; teste ART-041 foi ajustado ao resultado documentado de conflitos.

MDX completo (incluindo Nota de Transparência, referências e metadados) e três PNGs preservados por SHA-256. Não houve merge, deploy ou publicação. [Diff administrativo](alteracoes-briefing.patch) e [integridade](integridade.json).
