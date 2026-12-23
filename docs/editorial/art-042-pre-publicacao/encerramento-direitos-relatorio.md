# ART-042 — Encerramento da reavaliação de direitos e proveniência

Registro em23/12/2026. Escopo: atualizar documentação, créditos e transparência do PR58; sem alteração científica, imagens, referências, estados de aprovação, merge ou deploy.

## Fundamentos e precedentes

Aplicado o padrão dos ART-040 e041: produção própria declarada, ferramentas identificadas, condições oficiais verificadas e autorização eletrônica registrada no alcance efetivamente demonstrado. Não há exigência nova de assinatura física, contrato individual de música ou licença Creative Commons. Nenhum direito de terceiro ou exclusividade foi inventado.

- Google: [Termos, versão Brasil](https://policies.google.com/terms?hl=pt-BR&gl=BR), vigentes desde30/07/2026, e [geração de imagens Gemini](https://support.google.com/gemini/answer/14286560?hl=pt-BR). Não reivindica propriedade sobre conteúdo original gerado; obrigações relativas a insumos e terceiros permanecem. Não foi identificada restrição específica ao uso editorial/comercial declarado. Não foi presumido plano/conta do ART-042 a partir do ART-041.
- ChatGPT: [Termos OpenAI](https://openai.com/policies/row-terms-of-use/), vigentes desde01/01/2026. Atribuição da saída ao usuário nos limites legais, sem exclusividade ou extensão automática a conteúdo de terceiros.
- NotebookLM: [ajuda oficial de áudio em inglês](https://support.google.com/notebooklm/answer/16212820) descreve Immersive com música e efeitos e permite baixar/compartilhar. [Termos do produto](https://support.google.com/gemininotebook/answer/17004255?hl=en) distinguem contas pessoais, Workspace e Cloud e não reivindicam propriedade do conteúdo original gerado. A página traduzida não apresenta todos os mesmos formatos; isso foi registrado, sem confundir a documentação geral com a prova do episódio.

[Evidências e limites dos termos](encerramento-direitos-termos.json). Ausência de proibição identificada não é garantia absoluta de titularidade ou declaração de inexistência de direitos de terceiros.

## Quatro imagens do artigo

Produção editorial: Sul Global Energia e Sustentabilidade. Hero: Gemini/Nano Banana3.0. Infográficos1/2: ChatGPT. Capa audiovisual: montagem PowerPoint(PPTX). Preservados quatro originais, derivados, hashes e créditos corretos; não se transferiu a origem Gemini das imagens do vídeo para os infográficos ChatGPT.

Os campos oficiais `cover.license`, `imageRequirements.license` e as licenças das figuras passaram a descrever o fundamento concreto de uso, no padrão dos precedentes, e não uma licença aberta inventada. A proveniência passou a verified com base na declaração de produção própria e nas ferramentas identificadas. Isso não significa registro autoral/exclusividade.

O inventário distingue `rightsBasisVerified=true` (condições e fundamento de uso documentados), `licenseVerified=false` (não foi apresentada licença contratual individualizada) e `publicationAuthorized=false` (autorização final de produção ainda não concedida). O campo informativo de contrato não é usado como um novo impedimento; os gates oficiais permanecem intactos.

## Podcast e música

A declaração eletrônica recebida registra: narração e música produzidas no recurso Imersão do Google NotebookLM; trilha incorporada automaticamente, sem aquisição ou inserção manual de música externa. Codex realizou somente a montagem e preservou a mixagem. Imagens do vídeo: Gemini/Nano Banana3.0, conforme declaração.

O artigo oferece somente imagem local e link direto ao vídeo independente do Sul Global no YouTube. Não hospeda áudio/vídeo, não redistribui a trilha isolada e não incorpora player/autoplay/scripts de terceiros.

A ausência de licença musical individualizada deixou de ser tratada como bloqueio automático à integração desse link. Não se presumiu infração, licença musical autônoma ou permissão irrestrita para outros usos. As condições de conteúdo/terceiros dos serviços e a responsabilidade editorial continuam aplicáveis.

[Declaração rastreável](encerramento-direitos-declaracoes.json). Informação do episódio fornecida pelo responsável; não houve acesso à conta nem inferência para verificá-la.

## Nota de Transparência

Mantido `AiEditorialCredit` e os dois blocos Criação visual/Pesquisa e revisão. Atualizado o responsável pelas imagens, a origem da narração/trilha e o papel limitado do Codex; preservada a ressalva analítica/prospectiva. Não se mantém a afirmação descontextualizada de licença musical não comprovada. Texto atual com1109 caracteres em [Nota](nota-transparencia-proposta.md); [diff exato](encerramento-direitos-alteracoes.json).

As duas propostas de estilo anteriores continuam não aplicadas. São opcionais; aprovar a versão atual não exige aceitá-las. Seu histórico e textos estão em [propostas](revisao-final-propostas-editoriais.md).

## Controles e pendências reais

Os controles de pesquisa e publicação não foram alterados. O bloqueio específico de licença de imagem deixou de aparecer após o preenchimento documental fundamentado. Continuam exigidos estado editorial elegível, contexto oficial de release, CI e autorização final.

`conflictsOfInterestEvaluated` permanece false: não há declaração/avaliação específica do ART-042 que permita preenchê-lo como true. A avaliação de outro artigo não foi herdada. Limitações de acesso científico já documentadas continuam preservadas e não são apresentadas como leitura integral.

A autorização atual abrange preparação/integração; a publicação das quatro imagens e derivados com o artigo deve estar abrangida pela autorização final solicitada. Não foi criada exigência de uma autorização separada por imagem.

Testes afetados:28 aprovados; conteúdo/schema, TypeScript, ESLint, build e smokes aprovados nesta revisão (24 endpoints/fluxo administrativo e20 respostas SSR multilíngues). O CI Linux deve ser confirmado no SHA final, sem aproveitar os checks do commit anterior. Resultados finais ficam também no PR58.

Parecer: fundamentos de direitos/proveniência reavaliados e documentados; música do podcast separada do uso das imagens e do link. A liberação final depende da decisão editorial e do gate de conflitos existente. Mantido draft/writing. Sem merge, deploy, publicação ou inferências pagas.
