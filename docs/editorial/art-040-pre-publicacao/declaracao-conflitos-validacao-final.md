# ART-040 — Declaração de conflitos e validação final

Branch: codex/art-040-integracao. Registro documental em 29/11/2026; data da avaliação humana não informada.

## Declaração registrada

O responsável editorial confirmou expressamente que realizou a avaliação de conflitos de interesse do ART-040 e não identificou conflitos de interesse a declarar. Essa é uma declaração humana do responsável, não resultado de auditoria independente.

- conflictsOfInterestEvaluated: **true**.
- Resultado literal registrado em **editorialRisks[]**, campo existente do briefing.
- openQuestions: **[]**; a única pergunta restante tratava dessa avaliação agora declarada.
- Removido apenas o impedimento de declaração de conflitos; o impedimento técnico da suíte/CI foi preservado.
- Nenhuma alteração no MDX, créditos, Nota ou imagens. Não criado campo novo de conflito, identidade de revisor ou data de avaliação.

## Suíte integral local e comparação

| Árvore | Aprovados | Falhas | Erros assíncronos | Total |
|---|---:|---:|---:|---:|
| Branch | 1212 | 7 | 1 | 1219 |
| Base 070364b | 1208 | 7 | 0 | 1215 |

| Identificador | Branch | Base |
|---|---|---|
| end-to-end: candidates, build validation, local installation, idempotence and exact rollback | fail | fail |
| authorization, stale plans and forged candidate payloads are rejected | fail | pass |
| complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy | fail | fail |
| complete simulated calls persist usage and only create nonpublic pending drafts | fail | fail |
| actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout | fail | fail |
| standalone offline simulation and cost planner initialize without import cycles or credentials | fail | fail |
| symlink state is rejected and no unrelated target history is deleted | fail | fail |
| concurrent meaning executions cannot duplicate a dispatch | pass | fail |

O timeout adicional da branch foi authorization, stale plans and forged candidate payloads are rejected. A base teve uma divergência em concurrent meaning executions cannot duplicate a dispatch. Os dois testes foram repetidos isoladamente e sequencialmente nas duas árvores: **2 aprovados, zero falhas, cinco verificações em cada árvore**. Isso não identifica a causa original de todos os atrasos; não há regressão demonstrada do ART-040.

As seis falhas nominais compartilhadas já estavam documentadas: separadores de caminho Windows, timeout do ciclo meaning, preparação de checkout/symlink e EPERM ao criar o link na fixture. O primeiro teste da branch excedeu prazo e sua asserção de caminho apareceu como rejeição assíncrona entre testes; o stack foi preservado no JSON. Não foram alterados testes, fixtures, asserções, timeouts ou permissões. Hashes dos arquivos de teste iguais aos da base. Não se declara suíte local aprovada.

## Gates antes do CI remoto

- researchStatus ainda não é ready-for-writing.
- Impedimento concreto: Suíte global ainda reprovada; comparação nominal e nova execução equivalente documentadas na Etapa 6.

A preparação de draft → review permanece bloqueada. Estado: **draft/writing**, pesquisa **fact-checking**, approvedAt ausente. Aprovação humana do manuscrito já está registrada, mas não se confunde com aprovação técnica ou conclusão da transição.

## CI e próximos controles

Será preparado PR de validação em rascunho, sem merge nem deploy. O CI de GitHub Actions do commit exato será a evidência remota para quality/visual. Até esse resultado, permanece o impedimento técnico; nenhum published ou approvedAt será gravado. Ver resumo final de CI no encerramento deste dossiê.

Integridade: artigo SHA-256 0fd976387d18a5e1a4be521ea2e38d060c43bcb4b4597e7a8b118c8d49606742, Nota 0f3ca7b41bb26eec76b403cc7c4f60cc0061f76275d491df3b609000c476c339, quatro PNGs preservados. Dossiê completo antes/depois e mensagens/stack traces no JSON anexo.

Verificações locais complementares: TypeScript, ESLint, compilação MDX/build de produção e smoke i18n/SSR aprovados; smoke com 20 respostas locais, sem requisições externas. A primeira tentativa do smoke não carregou o script por erro de inicialização do Bun; repetição no contexto permitido passou, sem alteração de código.
