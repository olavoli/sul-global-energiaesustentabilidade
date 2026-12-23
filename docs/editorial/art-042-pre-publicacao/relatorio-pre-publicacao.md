> Atualização: esta é a fotografia da integração inicial. A situação atualizada encontra-se em [Revisão final](revisao-final-relatorio.md); resultados anteriores foram preservados como histórico.

# ART-042 — Relatório de implementação e pré-publicação

## Escopo e estado

Branch `codex/art-042-integracao`, baseada em `0addc0504bcaa7a678ffc0de8976550fd4634fee`. Integração para revisão, **draft/writing**, sem aprovação, publicação, merge ou deploy. A worktree original com alterações preexistentes foi preservada.

## Materiais e metadados

- Documento: `C:/Users/IMAGINE SOL SUS/Documents/SulGlobal - energia sustentabilidade/ART-042_Baterias_de_Litio_Rascunho_Conferencia.docx`.
- SHA-256 do Word: `76979eac839e83dab3276970194effe9eda58ee11614d6eb0aaef86d897f87f9`.
- Imagens: quatro arquivos da pasta `C:/Users/IMAGINE SOL SUS/Downloads/000000000001 Imagens Sul Global/ART 042`. Caminhos, dimensões, hashes e derivados: [inventário](imagens.json).
- Título: **A segunda vida dos metais**.
- Subtítulo: **Baterias de lítio: a transição energética está preparada para reciclar o que produz?**
- Autor: **Olavo Oliveira**. Idioma: **pt-BR**.
- Slug: `a-segunda-vida-dos-metais`; canonical proposto `/artigo/a-segunda-vida-dos-metais`.
- Categoria proposta: **Sustentabilidade**. Tags propostas existentes: **baterias, reciclagem, economia circular, minerais críticos, materiais**.
- Data de criação técnica: 23/12/2026. Nenhuma data de publicação ou aprovação foi inventada.
- Título SEO: subtítulo original; description e todos os campos em [metadados propostos](metadados-propostos.json).

## Fidelidade e decisão editorial

Preservados todos os parágrafos autorais selecionados, **cinco pontos-chave**, **um bloco de destaque**, uma tabela comparativa completa e autoria. Removidas apenas marcações provisórias de inserção e o bloco duplicado expressamente rejeitado pelo responsável. A decisão foi: **“Usar a primeira versão, mantendo a citação [24] do vídeo”**; registro em [decisão](decisao-duplicacao.json).

Mantidas **23 referências científicas/institucionais e a referência audiovisual [24]**. A primeira versão do bloco filosófico foi mantida literalmente. Correções bibliográficas: DOI incorreto da referência7 e metadados completos de6–11, sem substituição de trabalho nem alteração científica. [Antes/depois](alteracoes-editoriais.json) e [bibliografia final](referencias-integradas.json).

## Imagens, audiovisual e transparência

Originais copiados byte a byte, conferidos por SHA-256. WebPs responsivos; infográficos completos, sem cortes ou deformações, com descrição textual acessível e acesso ao original. Thumbnail do vídeo ajustada por enquadramento com margens, sem corte artístico.

Proveniência declarada: Hero **Google Gemini / Nano Banana3.0**, infográficos **ChatGPT**, capa do vídeo **Microsoft PowerPoint (PPTX)**. A declaração de origem não equivale a licença ou autorização de publicação. Direitos permanecem pendentes; nenhum campo foi marcado como licença comprovada.

Podcast Baruch como produção independente complementar, link direto para YouTube com imagem local. Sem iframe, hospedagem MP3/MP4, autoplay, scripts ou efeitos externos. NotebookLM na narração/áudio recebido e Codex na montagem audiovisual declarados. Licença musical incorporada **não comprovada**. A origem dos arquivos do podcast não foi alterada.

Usado o componente existente `AiEditorialCredit`, sem alteração global; dois parágrafos propostos em [Nota de Transparência](nota-transparencia-proposta.md).

## Referências e questões científicas

Conferidos individualmente os24 registros, HTTP, DOIs e evidências disponíveis. Acesso bloqueado foi registrado como limitação, não como leitura confirmada. [Auditoria de cada referência](auditoria-referencias.md).

- Ref.7: DOI corrigido para `10.1021/acs.energyfuels.4c04598`. O trabalho é sobre regeneração direta; conferir adequação da remissão no parágrafo de hidrometalurgia.
- Ref.14: o PDF integral IEA2026, p.224/nota44, confirma mais de85% da capacidade global na China, definida como recuperação de materiais. Aprovar correção do endereço bibliográfico do Word, bloqueado nesta consulta.
- Ref.16: valores67%/74% atribuídos à UNCTAD ainda dependem de conferência integral; página e PDF retornaram403.
- Ref.17: URL UNECA indisponível; recuperar documento/endereço verificável.
- Ref.19: PDF BID bloqueado; não declarar leitura integral.
- ACS6–11 e EUR-Lex12/23: metadados e complementos primários conferidos, com limites de acesso ao texto integral documentados.
- Infográfico1: separador, eletrólito, coletores, LFP/NMC e sequência após uso são esquemas conceituais. A grafite e os materiais mostrados não descrevem todas as químicas possíveis. Infográfico2 identifica fluxos como ilustrativos e distingue atividade existente de proposta. Não foi demonstrado erro material que justifique edição das imagens nesta etapa; situação de cada país continua dependente das fontes e datas. Nenhuma imagem foi corrigida artisticamente.

## Validação técnica

- Schema e geração de conteúdo aprovados; MDX compilado no build.
- Testes direcionados:25 aprovados/0 falhas (cinco arquivos), incluindo sete testes novos de ART-042, componentes e preservação do ART-031.
- TypeScript e ESLint aprovados.
- Build de produção local aprovado. Smokes oficiais:24 endpoints públicos/fluxo administrativo e20 respostas SSR multilíngues aprovadas; sem requisições externas.
- Prévia em1440,768 e390px, claro/escuro: seis estados aprovados. HTTP200 local, sem overflow horizontal, imagens quebradas, erros JS, players ou solicitações externas. Link YouTube e região rolável da tabela com foco por teclado. Isto não representa certificação integral WCAG.
- Capturas de primeira tela em [capturas](capturas/); capturas integrais preservadas localmente em `.wrangler/art-042/capturas-completas/`. Evidências automatizadas em [validação visual](validacao-visual.json).
- Prévia local privada: `http://127.0.0.1:8132/artigo/a-segunda-vida-dos-metais`, com noindex/nofollow e aviso de rascunho. Não é URL pública ou preview de produção.
- A consulta pública do artigo permanece excluída por estar em draft; não entra em sitemap/RSS publicados. Canonical, robots e políticas globais não foram alterados.

## Suíte completa Windows e preservação

Base:1365 aprovados,16 falhas,1 erro,1381 testes. Branch após correção mínima da lista de artigos com bibliografia manual:1381 aprovados,7 falhas,1388 testes. As sete falhas também aparecem na base; há diferenças de timeout entre execuções. [Comparação por teste e stack](comparacao-suite-windows.json). Nenhum timeout, permissão, fixture ou controle foi alterado para eliminar essas falhas. Reteste dos seis arquivos: branch71 aprovados/6 falhas/1 erro e base66 aprovados/11 falhas. [Diagnóstico](diagnostico-testes.md). CI Linux no SHA final deve ser consultado separadamente.

A única adaptação em teste existente adiciona o novo slug à lista explícita de artigos com `referencesInBody`; todas as expectativas antigas permanecem. A falha inicial e o teste de ART-042 comprovam a necessidade, sem afrouxamento de asserções.

Snapshot dos41 artigos publicados e74 arquivos protegidos: [baseline](preservacao-baseline.json). Conteúdos publicados, traduções, verbetes, taxonomia, SEO e configurações permanecem sem alterações. No baseline atual existem143 tags cadastradas e108 nomes de tags associados aos artigos publicados; não foi imposto o número histórico107 como substituto do catálogo real. Nenhuma tag foi cadastrada ou removida.

## Gates e parecer

`research:validate` mantém bloqueios reais: fact-check UNCTAD, perguntas abertas, licença da imagem, avaliação de conflitos e estado de pesquisa. Schema do briefing válido; nenhuma aprovação humana foi presumida.

`content:publish-check` confirma schema, slug/taxonomia, autoria verificada e17 fontes estruturadas, mas bloqueia por licença verificável ausente, estado não aprovado e execução fora do ambiente oficial de publicação. Esse bloqueio é esperado nesta etapa e foi preservado.

**Pronto para revisão editorial no PR; não pronto para publicação.** São necessárias decisões sobre pendências bibliográficas/factuais, direitos, conflitos e aprovação do artigo e da Nota proposta. Nenhuma inferência, tradução paga, mudança financeira, merge ou deploy foi executado.
