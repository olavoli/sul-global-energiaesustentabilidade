# Cobre — evidências da exceção de indexação (Etapa 6)

Análise documental e técnica em 30/11/2026. Não representa nova assinatura humana nem auditoria independente de originalidade.

## Originalidade e aprovação

- O responsável editorial aprovou expressamente os quatro verbetes e autorizou sua publicação na etapa de publicação dos verbetes. Esse ato está registrado em `docs/editorial/tag-verbetes/release-aprovado-2026-11-27.md`, incorporado à main pelo PR #39. Não se usa apenas a existência de um arquivo ou status para presumir autorização.
- O registro `tag:cobre` preserva status approved e revisão editorial em 27/11/2026. A presente etapa autoriza condicionalmente a implementação local da exceção especificamente para Cobre se comprovados os requisitos; não autoriza deploy.
- O conteúdo original preparado e aprovado tem definição própria, propriedades/aplicações, contextualização da produção, reciclagem e limitações. Não é uma página composta apenas de cartões ou uma reprodução das fontes. Essa avaliação é comparação editorial/documental do texto, não certificação de inexistência de plágio em toda a literatura.
- O teste de integridade preexistente `src/content/topic-entries-stage4.test.tsx` fixa o SHA-256 do conteúdo aprovado (sem campos administrativos): `e43c4b9275f193f9eae5d7d50b474d6c97f9ff8137a9983e238425c009e09152`. A implementação não modifica uma palavra do verbete.
- `src/content/topic-indexing/cobre-approved-revision.json` é um instantâneo imutável da revisão completa aprovada, incluindo fontes e campos de revisão; não é novo texto científico. A comparação integral em execução invalida a exceção se qualquer campo mudar. O hash anterior continua verificado nos testes, sem introduzir dependência criptográfica de servidor no código de navegador.

## Fontes e bloqueios

Duas fontes primárias oficiais reabertas nesta etapa (30/11/2026), com conteúdo acessível, não apenas código HTTP de sucesso:

1. US Geological Survey. [Copper Statistics and Information](https://www.usgs.gov/centers/national-minerals-information-center/copper-statistics-and-information/). A seção Overview sustenta ductilidade e condutividade, uso elétrico, antiguidade, produção em etapas e participação da reciclagem. A página não informa data editorial; preservou-se essa limitação já indicada na referência.
2. International Energy Agency. [Recycling of Critical Minerals: executive summary](https://www.iea.org/reports/recycling-of-critical-minerals/executive-summary). Registro identifica IEA/Paris/2024; sustenta a contribuição da reciclagem, sua dependência de recuperação efetiva e a persistência da necessidade de mineração e refino. Os cenários da fonte não são tratados como previsão inevitável no verbete.

As citações dos blocos apontam aos IDs cadastrados e as duas fontes são efetivamente utilizadas. A análise desta revisão não identificou bloqueio científico ou documental relevante aberto para a exceção. `openBlockers: []` registra esse resultado técnico documental; não atribui uma avaliação adicional a uma pessoa inventada. Se surgir bloqueio, deve ser registrado no ato individual e a exceção será negada.

Há exatamente um artigo real relacionado, obtido pelo catálogo: “A transição energética vai ficar sem cobre?”. A exceção não associa novos artigos nem modifica ART-040. Sem artigo publicado, não há elegibilidade nem página pública proveniente dessa exceção.

## Escopo da autorização local

O único ato individual em `selectiveTagApprovals` é `tag:cobre`, PT-BR, vinculado a esta evidência, ao registro de aprovação de 27/11 e à revisão exata. Autorizações ausentes/duplicadas/incompletas, bloqueios, revisão divergente ou status prototype negam a exceção. Aprovação de outro verbete não autoriza sua indexação com um artigo automaticamente.

Os outros três verbetes seguem o limite vigente de dois artigos; não receberam um novo ato de indexação. A regra não se propaga para EN/ES. Nenhuma aprovação futura ou identidade de revisor foi criada.
