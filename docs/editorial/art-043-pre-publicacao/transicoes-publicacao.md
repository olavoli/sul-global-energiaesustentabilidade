# ART-043 — transições autorizadas

A declaração eletrônica de Olavo Oliveira aprova a revisão 93c219ebff22dae860601dafc2bb44efc7405ead, avalia conflitos e autoriza texto, quatro imagens próprias/derivados, link audiovisual, Nota e metadados PT-BR/EN/ES, merge e deploy condicionados aos gates. Registro temporal real em autorizacao-definitiva.json; sem assinatura fictícia, licença aberta ou exclusividade presumida.

Campos de pesquisa e documentação de uso foram atualizados segundo essa decisão. research:validate e content:review passaram. As transições draft → review → approved → published foram executadas exclusivamente pela CLI content:status --apply. content:publish-check passou no contexto production/origem oficial antes da última transição. Datas produzidas pela CLI em UTC. O estado versionado published prepara o artefato; não comprova implantação externa.

Texto autoral, Nota, 30 referências, cinco pontos-chave, dois destaques, quatro imagens e link do podcast preservados. Mudanças de licença textual registram somente a autorização recebida. Os testes específicos passam a exigir a decisão humana e a inclusão legítima em distribuição/43 cartões, preservando os controles históricos.

O SHA posterior inclui somente registros, transições, derivados gerados e testes necessários à autorização recebida. CI será exigido novamente antes do merge, e depois no commit integrado. Baseline e rollback anterior serão reconfirmados antes de um único deploy com --keep-vars. Resultado externo será documentado separadamente no relatório final.
