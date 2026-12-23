> Direitos e transparência foram reavaliados posteriormente: consulte [encerramento documental atual](encerramento-direitos-relatorio.md). Os resultados abaixo são históricos.

# ART-042 — Revisão científica e editorial final do PR #58

Conferência de 23/12/2026. Branch `codex/art-042-integracao`. Esta atualização substitui o estado das pendências da integração inicial, preservada no commit `f2c7512a8951f667801bb2d2735c1c4bbcdad4b5`.

## Correções aplicadas

| Item | Resultado | Evidência e limite |
|---|---|---|
| [7] | DOI `10.1021/acs.energyfuels.4c04598` preservado; citação transferida para regeneração direta | Hidrometalurgia passou a [3,11,19]. IEA trata rotas combinadas; BID3.3/figura3-3 descreve processos e resíduos; [11] é estudo industrial hidrometalúrgico, com texto integral limitado. Não se declara confirmação integral ACS. |
| [14] | Mais de85% mantido; definição de capacidade de recuperação de materiais inserida | IEA2026, relatório integral, p.224/nota44; endereço bibliográfico corrigido para o documento consultado. Não confundir o indicador geográfico com volume efetivamente processado nem com a hipótese de utilização de85% também presente no gráfico. |
| [16] | 67% níquel Indonésia e74% cobalto RDC confirmados para produção mineral mundial em2025 | Trecho indexado da publicação primária UNCTAD, p.4, e confirmação editorial recebida. Notas remetem ao USGS2026. Download direto403; não alegada leitura integral. Não são participações de reservas ou de refino. |
| [17] | Endereço semwww indicado pelo responsável incorporado | A consulta direta retornou404; o recorte institucional indexado documenta capacitação e iniciativa de2025. Não prova operação de fábrica. A indisponibilidade permanece documentada. |
| [19] | DOI `10.18235/0005660`, autoria, título e série IDB-TN-2893 registrados | Página oficial BID consultada; recorte indexado da seção4.1 Panorama regional (p.59PDF/56impressa). Diagnóstico de2024, não levantamento de2026. Download403 e falha de rede em cópia institucional; não declarada leitura integral. |

A atribuição ao BID no corpo foi datada como revisão de2024. Demais frases permaneceram intactas, além das duas remissões e da definição de capacidade em [14]. Mantida a numeração identificada pelo responsável; testes verificam cobertura dos24 números e pertinência explícita das novas remissões.

[Antes/depois das oito alterações](revisao-final-alteracoes-aplicadas.json), [evidências](revisao-final-evidencias.json), [HTTP](revisao-final-http.json) e [auditoria consolidada](auditoria-referencias.md).

## Propostas para aprovação — não aplicadas

1. Conclusão: substituir o contraste Sul/Norte pela formulação **“extrair nas regiões fornecedoras e concentrar a transformação nos polos industriais que dominam a tecnologia”**.
2. Espinosa: pontuar **“cada célula concentra minerais, trabalho e conhecimento; é um conato que insiste em existir”** e separar com travessão a oração final, preservando o sentido e [24].
3. Nota de Transparência: restaurar a ressalva sobre caráter analítico e prospectivo dos cenários industriais, modelos de negócio e mercados potenciais, sem afirmar confirmação de empreendimentos comerciais em operação. Texto proposto com1139 caracteres, compatível com o schema.

[Texto integral antes/depois para decisão editorial](revisao-final-propostas-editoriais.md). O aiDisclosure implementado continua inalterado até aprovação. Não se presumiu autorização editorial a partir de um pedido de proposta.

## Preservação

Autor Olavo Oliveira, título, subtítulo, cinco pontos-chave, tabela comparativa, destaque, quatro originais e seus hashes, cartão link-only YouTube e [24] preservados. Nenhuma alteração em artigos anteriores, traduções, verbetes, taxonomia, políticas SEO, sitemap, robots, canonical, autorização financeira, bindings ou secrets. Nenhuma inferência ou chamada paga.

## Validações

- 27 testes direcionados aprovados em cinco arquivos; incluem nove testes de ART-042, preservação, remissões e ausência de aprovação presumida.
- Schema editorial e geração aprovados; TypeScript, ESLint e build reexecutados e aprovados.
- Smokes oficiais:24 endpoints/fluxo administrativo e20 respostas SSR multilíngues aprovados, sem requisições externas.
- Rascunho retorna404 no artefato público e permanece ausente do sitemap/RSS.
- Seis estados responsivos reexecutados:1440/768/390px, claro/escuro; sem overflow, imagens quebradas, errosJS, player ou solicitações externas. Link YouTube e tabela acessíveis por teclado. [Registro](validacao-visual.json); [capturas](capturas/). Imagens integrais de página ficam em `.wrangler/art-042/capturas-completas/`.
- Suíte Windows:1370 aprovados/20 falhas,1390 testes,384,79s, com o timeout original. [Falhas por identificador e stack](revisao-final-suite-windows.json). Houve sobreposição parcial com build/capturas; as condições não são equivalentes à execução anterior. As falhas incluem timeouts de5s, separadores de caminhos e symlink; nenhuma foi mascarada. Aprovação local integral não é presumida. O diagnóstico anterior permanece em [diagnóstico Windows](diagnostico-testes.md).
- CI Linux deve ser confirmado no SHA final do PR; checks anteriores não substituem essa conferência.

## Gates editoriais

Os fact-checks quantitativos [14]/[16] e a qualificação histórica [19] estão confirmados no escopo documentado. Há20 fontes estruturadas, com graus de acesso descritos; isso não equivale a20 leituras integrais.

`research:validate`: schema válido; permanecem perguntas abertas, licença de imagem, conflitos, estado `fact-checking` e impedimentos documentados. `content:publish-check`: schema/taxonomia/autoria válidos; bloqueado por licença verificável, estado não aprovado e ausência de contexto oficial de publicação nesta execução local. A exigência de ambiente oficial é contextual, não justificativa para alterar configurações nesta etapa.

Dependem de manifestação expressa: autorização de uso das imagens, documentação musical, avaliação de conflitos e aprovação editorial. As limitações de acesso e o404 da referência17 continuam explícitos; não foram convertidos em comprovação de leitura.

**Parecer: apto à revisão editorial das propostas, sem elegibilidade para publicação neste momento.** Mantido `draft/writing`, sem datas de aprovação/publicação. Sem merge, deploy ou publicação.
