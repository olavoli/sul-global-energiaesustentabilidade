> Registro histórico anterior à aprovação de P1–P10 e dos metadados EN/ES. Estado atual: [encerramento editorial](encerramento-editorial-relatorio.md). Os artefatos originais de proposta foram preservados para auditoria.

# ART-043 — relatório da revisão científica e editorial final

## Resultado

Revisão aplicada na branch `codex/art-043-integracao`, mantendo o PR #60 e o estado **draft/writing**. A autorização recebida permite preparação e revisão, não publicação. Não foram presumidos conflitos avaliados, aprovação definitiva, direitos adicionais ou autorização de merge/deploy.

## Alterações efetuadas

1. “do Farmácia Popular” foi corrigido para **“do Programa Farmácia Popular”** no subtítulo, resumo e ocorrências do corpo. Título principal, slug e canonical foram preservados.
2. A referência original [7] passou ao endereço oficial atual da Rename. A original [18] passou ao documento IBGE correto, de 2024, com dados de 2010–2021. Ambos responderam HTTP 200 na consulta direta.
3. Foram vinculados os atos e notícias primárias do Programa Farmácia Popular, os indicadores divulgados em outubro de 2026, a criação e a organização da AF-Onco, o acordo para terapia gênica em AME, as regras de CMED/CAP e a operação PF/CGU.
4. Os Temas **6 e 1234 do STF** receberam referências próprias. A remissão do estudo de acesso a medicamentos foi removida do trecho sobre judicialização e substituída por estudo específico de Chieffi e Barata, com limitação regional/histórica expressa no dossiê e na proposta de refinamento.
5. As citações sobre efeitos do programa em diabetes e sobre desigualdades de acesso foram separadas, para associar cada afirmação ao estudo pertinente.
6. As **20 fontes originais permanecem**; foram acrescentadas **dez fontes** para sustentar menções anteriormente genéricas ou sem remissão. As **30 referências** estão numeradas pela primeira citação, com grupos de números em ordem crescente. [Mapa de rastreabilidade](vancouver-mapa.json).

Nenhum refinamento substantivo proposto foi incorporado automaticamente. Os testes continuam comparando os parágrafos com o Word, admitindo somente a expressão autorizada e as mudanças de remissão/numeração.

## Evidências e limitações

[Evidências consolidadas](revisao-final-evidencias.md), [registros individuais](revisao-final-evidencias.json) e [auditoria HTTP](revisao-final-http.json).

O IBGE foi conferido nas páginas 1, 3 e 5 do informativo, com inspeção visual das páginas 1 e 5; a cartilha da Receita Federal foi conferida nos trechos pertinentes das páginas 2, 3 e 6, com inspeção visual das páginas 3 e 6. Não se declara leitura integral de PDFs, autos ou normas a partir de uma consulta parcial. O acesso direto ao STF permaneceu limitado por HTTP 403; identidade e teses centrais foram consultadas em resultados do domínio oficial. O catálogo de AF-Onco confirma os atos de 2026, sem certificar a leitura integral de cada portaria.

A página específica de CAP de 2026 corrige a informação da página genérica antiga. Nenhum percentual novo de CAP foi inserido no artigo. As fontes PF e CGU tratam do mesmo evento: não foram contadas como duas operações.

## Propostas que dependem de aprovação humana

[Pacote completo de propostas e metadados EN/ES](propostas-refinamento-editorial.md). Dez itens ainda não aplicados:

- P1: esclarecer se Dona Sebastiana é personagem ilustrativa ou atendimento documentado.
- P2–P3: distinguir incidência de tributos no consumo, gratuidade no acesso e saldo fiscal líquido de cada família.
- P4: evitar universalizar a inacessibilidade financeira de todas as terapias a “qualquer família”.
- P5–P6: delimitar os objetos dos Temas 6/1234 e o estudo regional de judicialização.
- P7: delimitar as hipóteses do CAP e tratar o não repasse tributário como risco, não resultado inevitável.
- P8: evitar proporção universal de economia entre tratamento contínuo e urgência.
- P9: substituir o plural “operações” pelo evento conjunto efetivamente comprovado, preservando a presunção de inocência.
- P10: refinar a conclusão sobre contribuição líquida sem enfraquecer a defesa do direito universal à saúde e da justiça tributária.

Os títulos e resumos **EN/ES são propostas**, vinculadas ao hash da versão de origem, sem inserção nos catálogos, novas rotas ou traduções integrais. Nenhuma inferência externa ou paga foi executada.

## Preservações

Mantidos os cinco pontos-chave, os dois `Callout`, as quatro imagens e todos os derivados anteriores, a autoria de Olavo Oliveira e a apresentação do podcast depois da conclusão. O link continua `https://www.youtube.com/watch?v=aU_8Qua7Aw4`, pelo `VideoCard` existente, sem player ou scripts externos.

A Nota de Transparência foi preservada literalmente, nos dois blocos do `AiEditorialCredit`: Gemini/Nano Banana 3 e PowerPoint na Hero/capa; ChatGPT nos infográficos; NotebookLM Imersão na narração e trilha automática; Codex na montagem/sincronização; responsabilidade editorial de Olavo Oliveira. Imagens continuam identificadas como conceituais, sem caráter documental presumido.

Os 42 artigos publicados, traduções, verbetes, taxonomia, URLs, canonical, indexação, configurações e política financeira não foram alterados. O ART-043 não aparece no sitemap/RSS nem na rota pública enquanto draft. A declaração de conflitos continua **não avaliada**, sem herdar decisões de outros artigos.

## Validação técnica

- **11 testes direcionados aprovados**, 268 asserções, incluindo ordem Vancouver, presença dos 20 registros originais, referências STF e associação correta dos estudos, imagens e preservação histórica.
- TypeScript, ESLint, build e geração de conteúdo aprovados.
- Smoke local de preview: 24 endpoints; multilíngue: 20 respostas, sem requisições externas.
- Suíte integral Windows: **1396 aprovados, sete falhas** em caminhos de plataforma, symlink/EPERM e timeouts. Não foi declarada aprovação global no Windows nem alterado teste não relacionado para mascarar essas falhas.
- Capturas em 1440, 768 e 390 px, nos temas claro/escuro: [pasta de capturas](capturas/), com imagens integrais, link acessível por teclado e sem rolagem horizontal.
- `research:validate` e `content:publish-check` continuam bloqueados pelas decisões editoriais/documentais e pelo estado draft; resultados preservados em arquivos próprios desta revisão.
- O CI Linux deve ser conferido no **SHA final do PR #60**. O resultado remoto será registrado no PR, sem confundir a aprovação técnica com a aprovação editorial definitiva.

## Parecer

Saneamento bibliográfico e organização de referências concluídos no escopo verificado. Os refinamentos científicos/econômicos, os metadados EN/ES e as decisões humanas de conflitos e publicação continuam pendentes. **Pronto para nova conferência editorial, sem autorização de publicação.** Sem merge, deploy ou alterações em produção.
