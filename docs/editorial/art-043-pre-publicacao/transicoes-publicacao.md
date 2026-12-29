# ART-043 — transições autorizadas

A declaração eletrônica de Olavo Oliveira aprova a revisão 93c219ebff22dae860601dafc2bb44efc7405ead, avalia conflitos e autoriza texto, quatro imagens próprias/derivados, link audiovisual, Nota e metadados PT-BR/EN/ES, merge e deploy condicionados aos gates. Registro temporal real em autorizacao-definitiva.json; sem assinatura fictícia, licença aberta ou exclusividade presumida.

Campos de pesquisa e documentação de uso foram atualizados segundo essa decisão. research:validate e content:review passaram. As transições draft → review → approved → published foram executadas exclusivamente pela CLI content:status --apply. content:publish-check passou no contexto production/origem oficial antes da última transição. Datas produzidas pela CLI em UTC. O estado versionado published prepara o artefato; não comprova implantação externa.

Texto autoral, Nota, 30 referências, cinco pontos-chave, dois destaques, quatro imagens e link do podcast preservados. Mudanças de licença textual registram somente a autorização recebida. Os testes específicos passam a exigir a decisão humana e a inclusão legítima em distribuição/43 cartões, preservando os controles históricos.

O SHA posterior inclui somente registros, transições, derivados gerados e testes necessários à autorização recebida. CI será exigido novamente antes do merge, e depois no commit integrado. Baseline e rollback anterior serão reconfirmados antes de um único deploy com --keep-vars. Resultado externo será documentado separadamente no relatório final.

## Ajuste dos snapshots de regressão

CI 52552961902 identificou 18 falhas determinísticas de expectativas históricas ao publicar ART-043: listas exatas de artigos e contagens prévias de tags indexáveis. Nenhum erro científico foi identificado. Os testes foram adaptados somente para o acréscimo autorizado: 43 artigos; tags PT indexáveis 43→45 e EN/ES 42→44 pela regra existente de dois artigos. Atenção primária à saúde e financiamento da saúde passam de um para dois artigos; saúde pública passa de dois para três. Nenhuma regra de indexação, URL ou catálogo foi alterada.

Mantidos os hashes completos dos sete verbetes PT-BR, provas individuais EN/ES, metadados/canonical/hreflang históricos e rejeição de URLs indevidas no sitemap. O teste ART-042 agora compara exclusivamente as identidades históricas com seu snapshot e exige o ART-043 como único acréscimo, rejeitando outras inclusões/duplicações. O teste ART-043 compara todos os vínculos históricos e exige que somente suas quatro tags recebam o novo artigo e somente as duas tags previstas mudem de elegibilidade. Sitemap deve conservar as 203 URLs anteriores e acrescentar apenas o artigo e seis páginas de temas decorrentes da regra vigente (210 URLs).

Os snapshots históricos permanecem imutáveis. Dos 92 hashes do baseline do ART-043, 89 permanecem idênticos; três são arquivos de testes de SEO/compact/água e energia cujas revisões necessárias estão registradas com hashes antes/depois em regressoes-publicacao.json. Nenhum hash de conteúdo, tradução, verbete, configuração ou taxonomia foi alterado.
