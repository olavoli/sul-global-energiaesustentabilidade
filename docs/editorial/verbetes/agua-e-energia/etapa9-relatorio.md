# Etapa 9 — encerramento da correção científica local

Branch: codex/verbete-agua-e-energia. Data da verificação: 30/11/2026.

## Resultado editorial

Três passagens corrigidas, sem reescrever as demais seções. O parágrafo de aplicação ao ART-040 permanece literal. Texto atual: 576 palavras de definição e seções, cinco seções e sete referências. As seis fontes anteriores e seus identificadores foram preservados; a sétima, da ANA, documenta evaporação líquida e limitações da atribuição setorial em reservatórios de usos múltiplos. Não foram acrescentadas estatísticas.

A formulação do nexo evita repetir a definição inicial; a passagem hidrelétrica distingue uso não consuntivo, impactos e evaporação; a passagem termelétrica mantém passagem única/recirculação e diferencia retirada de consumo. A ressalva expressa sobre usos múltiplos explicita a instrução de não atribuir toda a evaporação à eletricidade.

- Texto integral: texto-integral.md.
- Antes/depois das três passagens: etapa9-antes-depois.md e etapa9-correcoes.json.
- Evidência documentada antes da inclusão da fonte: etapa9-evidencia-evaporacao.md.

## Fontes para as correções

- IEA, Introduction to the water-energy nexus: https://www.iea.org/articles/introduction-to-the-water-energy-nexus — dependência e planejamento integrado.
- IEA, Water Energy Nexus, excerto WEO 2016: https://www.iea.org/reports/water-energy-nexus — variabilidade local e metodológica do consumo hídrico hidrelétrico.
- ANA, notícia institucional de 08/11/2021, atualizada em 18/11/2022: https://www.gov.br/ana/pt-br/assuntos/noticias-e-eventos/noticias/ana-aprimora-base-tecnica-sobre-evaporacao-de-agua-de-reservatorios-no-brasil/ — evaporação líquida e impossibilidade de atribuição direta a um setor em reservatórios de usos múltiplos.
- USGS, Thermoelectric Power Water Use: https://www.usgs.gov/mission-areas/water-resources/science/thermoelectric-power-water-use — passagem única, recirculação, evaporação e retorno.

A inclusão se apoia na página institucional acessível da ANA; não se declara leitura integral do estudo de 34 MB. Mantêm-se as limitações de consulta já descritas no relatório da Etapa 8, inclusive o uso da apresentação institucional da edição UNESCO 2014.

## Validações

- 67 testes aprovados, zero falhas, 4.321 asserções, 11 arquivos: schema, integridade das seis fontes, passagens literais, quatro verbetes aprovados, descoberta EN/ES, taxonomia e SEO.
- TypeScript aprovado.
- ESLint aprovado após normalização de quebra de linha de um script auxiliar local; sem alterar regras de lint.
- Build com configuração de produção aprovado; geração editorial: zero erros e 27 avisos existentes em outros conteúdos demonstrativos/rascunhos. Esses conteúdos não foram modificados.
- Renderização em 1440, 768 e 390 px: sete fontes, dois artigos automáticos, índice lateral/recolhível, foco de teclado, sem rolagem horizontal ou erro JavaScript. Evidência: validacao-visual.json e capturas da Etapa 9.
- Checagem estrutural e visual de acessibilidade; não equivale a uma certificação WCAG integral.
- Não foi executada a suíte global Windows nem CI remoto nesta etapa; o resultado de 67 testes corresponde à suíte relevante identificada acima.

## Preservação e pendências

Os artigos, ART-040, conteúdo dos quatro verbetes aprovados, EN/ES, slugs, canonical e política de indexação não foram alterados. Permanecem 107 tags: 40 indexáveis e 67 noindex; Água e energia continua indexável pela regra preexistente de dois artigos, sem exceção ou autorização nova.

Estado final: status prototype; editorialReviewedAt null. Sem atribuição automática de aprovação humana. Não houve commit, merge ou deploy nesta etapa.

Parecer: pronto para manifestação expressa de aprovação científica e editorial final. Nenhum novo bloqueio científico foi identificado nas três correções; as limitações documentais acima permanecem explicitadas.

Prévia local: http://127.0.0.1:8152/tag/agua-e-energia (artefato local configurado para produção; não é implantação pública).
