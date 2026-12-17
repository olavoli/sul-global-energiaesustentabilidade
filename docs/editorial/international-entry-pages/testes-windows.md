# Suíte integral Windows

17/12/2026: 1.361 aprovados, 20 falhas, 21.107 asserções, 153 arquivos, 417,15 s. Nenhum timeout, fixture, permissão ou asserção foi modificado.

- source change schedules updated editions rather than claiming stale translations current [5272.09ms]
- a failed publication resumes from complete run without another paid call [5029.48ms]
- bounded known-usage retry reserves a second attempt in contingency [5009.65ms]
- two articles share atomic reservation with no double counting and independent drafts [5025.61ms]
- supervised pause resumes pending articles without redispatching completed work [5003.48ms]
- crash before first dispatch can resume using existing allocations without a second reservation [5050.24ms]
- end-to-end: candidates, build validation, local installation, idempotence and exact rollback [2590.63ms]
- accounting becomes uncertain between calls: no second inference [5001.90ms]
- complete mocked EN+ES meaning assessment resumes across quota days and feeds the same publication policy [5010.82ms]
- concurrent meaning executions cannot duplicate a dispatch [1290.98ms]
- complete simulated calls persist usage and only create nonpublic pending drafts [2990.46ms]
- failed decoding still accounts reported usage before reconciliation [1164.09ms]
- hosted cycle refuses external execution without explicit enablement and verified history [5013.00ms]
- offline hosted selector never executes without --apply, even when an activation flag is set [10340.55ms]
- actual EN/ES policy publications pass the existing article and SEO regressions in an isolated checkout [5000.66ms]
- fresh mocked translations are staged once and resumed from private checkpoints under the daily quota [5001.19ms]
- standalone offline simulation and cost planner initialize without import cycles or credentials [5000.69ms]
- symlink state is rejected and no unrelated target history is deleted [44.69ms]
- registro e SEO aceitam acumulação sequencial de 10/10 revisões autorizadas [5109.38ms]
- cliente real funciona no workerd com fetch nativo e injetado, sem saída externa [3918.88ms]

As falhas incluem limites de 5 segundos em subprocessos, EPERM de symlink e execução workerd. O ensaio isolado de policy-cycle também reproduziu EPERM e timeouts antes da suíte completa. Não se atribui automaticamente toda falha à base: não foi feita aqui comparação integral com uma segunda árvore Windows. O CI Linux no SHA final é a evidência complementar obrigatória. Log completo privado em `.wrangler/full-suite.log`.
