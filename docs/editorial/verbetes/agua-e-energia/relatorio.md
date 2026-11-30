# Água e energia — relatório editorial para revisão

Branch: `codex/verbete-agua-e-energia`, criada da main `e9975d788c50cac4c51f2fe8a0019df132e6f684` após o PR #41. Estado: `prototype`; `editorialReviewedAt: null`. A data 30/11/2026 em `sourceCheckedAt` registra a consulta das fontes, não aprovação humana.

O [texto integral](texto-integral.md) é gerado diretamente do registro, com referências numeradas e os dois artigos relacionados obtidos automaticamente do catálogo. São 541 palavras nos parágrafos científicos, excluindo títulos, referências e notas administrativas.

## Estrutura e escolhas científicas

Definição seguida das cinco seções solicitadas: nexo; retirada/consumo/retorno; geração elétrica; abastecimento; segurança/conflitos/planejamento. A sequência vai do conceito e da contabilização às aplicações e à gestão territorial. Não adota número universal de litros ou de energia por volume de água. Não usa projeções históricas como resultados atuais.

Distingue classificação de uso não consuntivo e impactos do empreendimento. Separa o papel da água em turbinas do consumo dependente das condições locais e do método de avaliação. Termelétricas são tratadas por tecnologia de refrigeração; bombeamento e tratamento pelo processo, não por uma intensidade fixa. O ART-040 aparece como aplicação à infraestrutura digital, sem copiar seu desenvolvimento ou limitar o verbete aos data centers.

## Fontes efetivamente conferidas

Todas as consultas ocorreram em 30/11/2026. Os seis registros estão no texto integral com URL HTTPS e IDs válidos; todos são usados.

| ID | Instituição / documento | Data / escopo verificado | Uso no verbete |
|---|---|---|---|
| iea-nexo-2020 | IEA — Introduction to the water-energy nexus | Página com data de 23/03/2020; análise conceitual | Dependências e vulnerabilidade |
| unesco-agua-energia | UNESCO/WWAP — Water and Energy (2014), apresentação na página oficial dos relatórios | Edição de 2014 confirmada; data da página não indicada | Interdependência e coordenação |
| ana-conjuntura-2025 | ANA — Usos da água, Conjuntura 2025 | Edição de 2025; contexto brasileiro | Conceitos e escala territorial |
| usgs-termeletricas | USGS, Water Resources Mission Area — Thermoelectric Power Water Use | Página datada de 02/09/2026; sistemas térmicos e de resfriamento | Passagem única, recirculação e evaporação |
| ana-outros-usos | ANA — Outros usos | Página institucional sem data editorial identificada na consulta | Uso não consuntivo e usos múltiplos |
| iea-weo-nexo | IEA — Water Energy Nexus, excerto WEO 2016 | PDF ©2016; disponibilização da página em 20/03/2017 | Hidroeletricidade e energia no ciclo de abastecimento |

No PDF IEA foram conferidos o enquadramento dos processos (página impressa 10), as ressalvas hidrelétricas (p. 16) e os processos de captação, tratamento e distribuição (pp. 30–34). A leitura foi direcionada a esses trechos; não se declara auditoria integral das 63 páginas. A distinção 2016/2017 foi preservada na referência.

### Limitações de acesso registradas

- `pubs.usgs.gov/chapter11/chapter11B.html` e `pubs.usgs.gov/publication/pp1894D/full` retornaram 403. Não integram a bibliografia utilizada nem são classificados como integralmente verificados.
- O registro UNESDOC da edição 2014 não apresentou texto extraível. A antiga URL PDF em sustainabledevelopment.un.org redirecionou à página inicial dos ODS. Usou-se a apresentação institucional acessível da UNESCO, identificada como tal, não o relatório completo.
- O download do Manual ANA foi entregue com tipo não suportado pelo leitor web; ele não foi usado como se tivesse sido lido. A base conceitual da ANA foi conferida nas páginas acessíveis listadas.
- A fonte USGS é aplicada a conceitos técnicos, sem transportar estatísticas dos EUA ao Brasil. As fontes IEA antigas não fornecem neste verbete previsões quantitativas ou diagnósticos estatísticos atuais.

## Comparação editorial

| Verbete | Palavras nos parágrafos | Seções após definição | Fontes | Estado |
|---|---:|---:|---:|---|
| Hidrogênio verde | 392 | 5 | 3 | aprovado, preservado |
| Cobre | 280 | 4 | 2 | aprovado, preservado |
| Armazenamento de energia | 294 | 4 | 3 | aprovado, preservado |
| Transição energética | 287 | 4 | 3 | aprovado, preservado |
| Água e energia | 541 | 5 | 6 | protótipo, sem aprovação |

O novo texto é um pouco mais longo pelo escopo bidirecional e pelas cinco seções solicitadas. Mantém parágrafos curtos, definição destacada, classificação própria, fontes por seção e o mesmo componente responsivo. As seis referências cumprem funções distintas; não foram incluídas para atingir uma quantidade arbitrária. Nenhum texto dos quatro verbetes foi reutilizado.

## Arquitetura, aprovação e SEO

Novo registro em `topic-entry-water-energy.ts`, validado pelo schema existente ao integrar `topicEntries`. Não houve mudança de schema ou componente. A origem de dados permanece a taxonomia existente `tag:agua-e-energia`; não foi criada tag, categoria ou slug.

O protótipo mantém o aviso local de revisão e a mensagem de que nenhuma aprovação científica humana foi registrada. As aprovações originais e os hashes dos quatro verbetes permanecem protegidos. Testes antigos foram adaptados somente para distinguir os quatro registros aprovados do quinto protótipo; não foram afrouxados para aceitar mudança de estado dos originais.

A tag já possui dois artigos e permanece `index, follow` pelo limite histórico de dois. Nenhum ato foi acrescentado ao registro de indexação seletiva: somente Cobre continua autorizado. As 107 tags mantêm seus metadados, canonical, sitemap e alternates iguais à main; 40 indexáveis e 67 noindex. O teste completo de comparação SEO passou. O ART-040 e todos os artigos permanecem sem diff.

## Validação e pendências

- Schema, IDs/fontes, renderização React, referências navegáveis e estado pendente: aprovados.
- Testes de verbetes, indexação, taxonomia/localização e SEO: 66 aprovados, zero falhas; 4.309 asserções em 11 arquivos.
- TypeScript, ESLint e MDX/build: aprovados. Os 27 avisos editoriais existentes de outros conteúdos não foram modificados; geração com zero erros.
- A suíte integral Windows e CI remoto não foram repetidos: esta etapa não prepara release nem PR. Não se afirma aprovação global nova.
- Verificação visual local em 1440, 768 e 390 px: resultados em `validacao-visual.json` e capturas na pasta de visualizações do ambiente. A data de aprovação permanece vazia.

Pendência principal: revisão científica/editorial expressa do texto, suas formulações e fontes. As limitações acima são transparência documental, não alegações de verificação integral. Não foi identificado dado quantitativo sem sustentação, porque não há novas estatísticas no conteúdo. Antes de qualquer publicação, confirmar aprovação e percorrer a etapa de release; a presença local de um protótipo não autoriza levá-lo à produção.

## Arquivos da integração

- `src/content/topic-entry-water-energy.ts`: texto e referências do protótipo.
- `src/content/topic-entry-water-energy.test.tsx`: schema, fontes, renderização e preservação de estado/SEO.
- `src/content/topic-entries.ts`: registro validado do protótipo.
- `src/content/topic-entries.test.tsx`: distingue quatro aprovados e cinco registros.
- `src/content/topic-entries-stage3.test.tsx`: reconhece o quinto ID e preserva os contratos anteriores.
- `src/content/topic-entries-stage4.test.tsx`: mantém hashes e estados dos quatro aprovados; reconhece revisão nula do protótipo.
- `docs/editorial/verbetes/agua-e-energia/texto-integral.md`.
- `docs/editorial/verbetes/agua-e-energia/comparacao-editorial.json`.
- `docs/editorial/verbetes/agua-e-energia/validacao-visual.json`.
- Este relatório.

Auxiliares e logs ficam em `.wrangler/agua-energia`, ignorados pelo Git. As capturas ficam fora do repositório. Não houve commit, PR, merge, deploy ou alteração da produção. Aguarda-se aprovação expressa do conteúdo científico.

Prévia final local: http://127.0.0.1:8152/tag/agua-e-energia . Servidor vinculado somente a 127.0.0.1, sem exposição pública. Os controles visuais e o build foram repetidos após a revisão pontual de redação, mantendo 66 testes aprovados e 4.309 asserções. As verificações de acessibilidade desta etapa cobrem estrutura, navegação nativa e foco; não constituem certificação WCAG nem auditoria manual com leitor de tela.
