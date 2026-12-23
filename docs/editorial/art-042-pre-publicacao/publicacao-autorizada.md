# ART-042 — Aprovação definitiva e transições autorizadas

Olavo Oliveira aprovou o conteúdo e declarou não possuir conflitos relevantes, vinculando sua decisão ao SHA `9fb764c1f5c2939fde3d21631003070e46a0507f`. Declaração literal: [autorização](autorizacao-definitiva.md).

Foram registrados conflitos avaliados, autorização das quatro imagens/derivados e do link audiovisual. A pesquisa foi encerrada no escopo dos fatos conferidos, mantendo candidatos e limitações de acesso como documentação, sem inventar leitura integral. As três antigas perguntas abertas eram preservação documental, decisão de publicação e avaliação de conflitos; a declaração atual encerra as decisões humanas. Nenhum fact-check pendente foi relabelado automaticamente.

Transições executadas pelo comando oficial, com dry-run antes de cada aplicação: `draft → review → approved → published`. `approvedAt` e `publishedAt` gerados pelo procedimento oficial em 2026-12-23. `research:validate` e `content:publish-check` passaram. O estado published na branch é o candidato ao release; não comprova implantação antes do CI e deploy.

A Nota de Transparência e a narrativa aprovadas permaneceram literais. Apenas estados, datas oficiais e a confirmação de autorização nos registros/atributos de direitos foram atualizados. [Comparação de integridade](integridade-publicacao-autorizada.json). As duas sugestões de estilo opcionais não foram aplicadas.

Testes mantêm a preservação dos41 artigos anteriores e verificam a presença do novo artigo publicado, seu vínculo ao SHA aprovado, autorização e conflitos. Nenhum controle de CI, deploy, tradução ou orçamento foi alterado.

Merge e produção condicionados ao CI final e pós-merge, baseline `0addc0504bcaa7a678ffc0de8976550fd4634fee`, build de produção, check, dry-run, preservação de variáveis/secrets/bindings e smoke. Nenhuma inferência paga, migração ou alteração de infraestrutura está autorizada ou será realizada.
