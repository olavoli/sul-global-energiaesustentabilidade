> Documento histórico da primeira rodada. Consulte a [revisão final atualizada](revisao-final-relatorio.md) e o [mapa Vancouver](vancouver-mapa.json).

# ART-043 — relatório de pré-publicação

## Estado e escopo

Branch `codex/art-043-integracao`, criada da `main` remota `08aac4cfb4bca24c06e0ec0f2089f6dc82e91bd1` (PR #59). A main local antiga e suas alterações preexistentes foram preservadas. Worktree: `D:/Projetos/sul-global-energiaesustentabilidade/.wrangler/art-043-integracao`.

O artigo permanece **draft/writing**, sem `approvedAt`, `publishedAt` ou avaliação humana de conflitos presumida. Não houve merge, deploy, publicação, inferência ou tradução. A autorização desta rodada limita-se a preparação, implementação, validação e PR.

## Metadados propostos

- Título literal: **"Remédio de graça"? A conta existe e você já começou a pagá-la no pão de cada dia**
- Subtítulo literal: Do balcão do Farmácia Popular ao imposto escondido no arroz: por que a palavra "grátis" empobrece o debate, apaga quem mais contribui e converte um direito constitucional em favor
- Autor: Olavo Oliveira (`olavo-oliveira`).
- Categoria existente: **Políticas Públicas** (`politicas-publicas`).
- Tags existentes: saúde pública, financiamento da saúde, atenção primária à saúde e brasil.
- Slug: `remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia`.
- Canonical proposta: `https://sulglobalenergia.com.br/artigo/remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia`.
- Título SEO igual ao título autoral. Descrição SEO: Quem financia os medicamentos do SUS e da Farmácia Popular? Entenda o financiamento coletivo, o acesso aos tratamentos e os desafios da saúde pública.
- `createdAt` registra a preparação; não é data de publicação. Nenhuma data de publicação foi inventada.

## Fidelidade e composição

O texto do Word foi extraído com leitura OOXML, preservando os cinco pontos-chave, os dois blocos de destaque, os títulos e todos os parágrafos autorais. Ambos os destaques usam `Callout`, na posição correspondente. Nenhuma passagem científica foi reescrita. Foi removido apenas um espaço residual de fim de parágrafo; a extração original permanece íntegra no dossiê. Os rótulos operacionais do Word foram convertidos em componentes; a nota final de conferência foi mantida no dossiê, fora do texto ao leitor.

A apresentação integral do podcast vem depois da conclusão, seguida do `VideoCard` existente no ART-042, com capa local e [link direto para o vídeo](https://www.youtube.com/watch?v=aU_8Qua7Aw4). Sem iframe, reprodução automática, hospedagem de áudio/vídeo ou scripts externos. O podcast continua independente do artigo.

## Imagens

Quatro originais preservados byte a byte; inventário, SHA-256 e dimensões em [imagens.json](imagens.json). Hero 2020×1125; infográficos 940×1672 e 941×1672; capa 1128×645. Derivados WebP foram gerados tecnicamente, sem regeneração artística. A capa do cartão ganhou apenas margens para 16:9, sem deformação. Os infográficos mantêm a imagem inteira e oferecem descrição textual acessível e abertura em resolução original. Em celular, os detalhes finos podem exigir essa abertura.

Proveniência declarada: Hero e capa Gemini/Nano Banana 3 e PowerPoint; infográficos ChatGPT. Produção editorial Sul Global; responsabilidade Olavo Oliveira. Condições e limites estão em [proveniencia-e-direitos.md](proveniencia-e-direitos.md). Não foram atribuídas licença aberta, exclusividade ou autorização definitiva de publicação.

## Nota de Transparência proposta

Criação visual: A Hero foi produzida pelo Sul Global com Google Gemini / Nano Banana 3, com textos e logotipo inseridos no Microsoft PowerPoint (PPTX). Os infográficos 1 e 2 foram produzidos com ChatGPT. A capa audiovisual foi produzida com Google Gemini / Nano Banana 3, com acabamento gráfico no PowerPoint. São ilustrações conceituais editoriais, não registros fotográficos documentais.

Pesquisa e revisão: A integração e a conferência das fontes foram assistidas por inteligência artificial, sob responsabilidade editorial de Olavo Oliveira. O podcast é uma produção audiovisual independente e complementar: a narração e a trilha automática foram produzidas no Google NotebookLM Imersão; a montagem e a sincronização audiovisual foram realizadas com assistência do Codex, preservando a mixagem recebida. A publicação está condicionada às verificações técnicas, científicas e editoriais do Sul Global Energia e Sustentabilidade.

A estrutura utiliza o `AiEditorialCredit` já existente, com dois blocos, sem copiar as ferramentas específicas de outros artigos.

## Referências e revisão científica

**20 referências Vancouver**, preservadas na ordem original, com 20 identificadores citados no texto. [Auditoria consolidada](auditoria-referencias.md) e [registros individuais](auditoria-referencias.json). Os hyperlinks embutidos malformados do Word em [10] e [18] foram substituídos pelo próprio endereço literal visível, sem trocar a fonte.

A consulta HTTP obteve 17 respostas 200, uma delas intermediária; [7] retornou 404 e [15]/[18] tiveram 403. Isso não significa 17 confirmações integrais de conteúdo. O schema registra três fontes estruturadas confirmadas pontualmente; as demais permanecem candidatas no briefing, com a auditoria individual acessível.

Pendências objetivas para a revisão:

1. Aprovar a URL correta de [18] (registro menciona 2021, mas endereço aponta para 2019) e recuperar o endereço de [7]. A publicação IBGE 2024 pertinente foi localizada e documentada, sem substituir silenciosamente a referência.
2. Rever a remissão [19] na judicialização e complementar o registro do Tema 1234. A referência [19] é estudo de acesso a medicamentos; a referência [15] identifica apenas o Tema 6.
3. Anexar as fontes primárias localizadas para indicadores do Farmácia Popular e acordo de AME; completar atos específicos de AF-Onco, CMED/CAP e a conferência da reforma tributária. A menção às operações PF/CGU de dezembro de 2026 ainda requer documento primário identificável.
4. Confirmar a natureza ilustrativa de Dona Sebastiana e avaliar o alcance das generalizações sobre contribuição líquida, gratuidade e custos evitados. O exemplo tributário numérico permanece explicitamente hipotético.
5. Conferir Vancouver por primeira ocorrência: a remissão [19] precede [16]–[18]. Nenhuma numeração foi modificada sem autorização.

## Validações locais

- Schema, MDX e `content:validate`: aprovados.
- Testes direcionados ART-043 e lista histórica de bibliografias: **10 aprovados**, 239 asserções. A lista fixa foi atualizada apenas com o novo slug, sem excluir verificações anteriores.
- TypeScript: aprovado após correção de tipagem do teste novo.
- ESLint: aprovado.
- Build: aprovado.
- `smoke:preview`: aprovado, 24 endpoints e fluxo administrativo local.
- `smoke:i18n`: aprovado, 20 respostas locais; sem chamadas externas.
- Renderização: seis casos aprovados (1440/768/390 px × claro/escuro), sem overflow horizontal, sem erros de página, com imagens carregadas e foco por teclado no cartão audiovisual. [Registro visual](validacao-visual.json).
- Suite integral Windows: primeira execução **1376 aprovados e 25 falhas**. Uma falha era a lista fixa de bibliografia, corrigida e revalidada isoladamente. As outras incluem timeouts de 5 segundos, caminho Windows versus Unix e symlink/EPERM. A suíte não é declarada integralmente aprovada no Windows. O CI Linux no SHA do PR deve ser consultado separadamente.
- `research:validate`: bloqueado pelas pendências documentadas; sem ocultar nem dispensar o controle.
- `content:publish-check`: bloqueado porque o artigo é draft e o contexto local não é ambiente oficial de publicação.

## SEO e preservação

[Verificação do build](verificacao-draft-seo.json): rota do ART-043 retorna 404 e `noindex, nofollow`; não entra no sitemap ou RSS. O slug pode aparecer no HTML de erro como caminho solicitado, sem expor o corpo do artigo. A prévia isolada não declara metadata pública ou JSON-LD de artigo publicado.

Os 42 artigos publicados anteriores permanecem intactos. O baseline remoto possui **143 tags cadastradas**; nenhuma foi criada, removida ou renomeada nesta integração. A política de indexação, as URLs, traduções, verbetes e configurações foram preservados. O teste de integridade compara 92 arquivos anteriores, e o diff fica restrito ao ART-043, seus derivados, dossiê, gerados e uma expectativa de teste relacionada.

Não foram criados textos ou cartões EN/ES nesta etapa. Se o gate de descoberta internacional os exigir na publicação futura, deverão ser apresentados e autorizados separadamente, sem inferências pagas ou publicação de traduções em draft.

## Capturas e prévia

- [Desktop claro](capturas/art-043-1440-light.png) e [escuro](capturas/art-043-1440-dark.png).
- [Tablet claro](capturas/art-043-768-light.png) e [escuro](capturas/art-043-768-dark.png).
- [Celular claro](capturas/art-043-390-light.png) e [escuro](capturas/art-043-390-dark.png).
- Prévia local isolada: `http://127.0.0.1:8097/artigo/remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia` (depende do servidor local desta sessão).

## Parecer

Implementação preparada para revisão humana em PR, com texto preservado e pendências explícitas. **Ainda não pronta para publicação**: requer resolver as questões bibliográficas/científicas, registrar conflitos e receber aprovação editorial e autorização definitiva de publicação das imagens e do artigo. Os checks Linux do PR constituem gate técnico independente. Sem merge ou deploy nesta rodada.
