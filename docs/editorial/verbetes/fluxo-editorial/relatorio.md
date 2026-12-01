# Automação editorial dos verbetes — relatório de implementação local

Branch: codex/verbete-editorial-workflow. Base: main fe1316da6321c2a764ed3f1f411954e18e9d554c, contendo Água e energia publicado. Nenhum merge, deploy, PR remoto ou operação de publicação foi executado nesta implementação.

## Resultado

Três fases operacionais implementadas por bun run verbete:prepare, verbete:review e verbete:release. verbete:validate confere o índice público; verbete:demo demonstra o fluxo apenas em memória. Guia e auditoria completos: [VERBETES_WORKFLOW.md](../../../VERBETES_WORKFLOW.md).

O schema oficial foi extraído sem mudar suas regras; os cinco registros existentes foram preservados em módulo legado. Novos rascunhos JSON ficam fora do cadastro público. O índice gerado só aceita conteúdo aprovado com declaração e evidências compatíveis com sua revisão exata. O CI valida a proveniência antes da regeneração. Aprovação editorial não é autorização de indexação, merge ou deploy.

A publicação reconfirma autorização humana separada, SHA, escopo, baseline de produção, CI e árvore limpa. Usa worktree curta na raiz comum do Git, build aguardado, prova de integridade do artefato, check, dry-run, deploy --keep-vars, smoke e conferência pública. Todos os passos dependentes são sequenciais. Há lock local, journal com sync em disco e bloqueio de repetição após merge/deploy incerto. Não há waiver automático, migração, inferência paga ou lote implementado.

## Validações executadas

- 25 testes novos do fluxo: aprovados, zero falhas. Abrangem ausência de aprovação, conteúdo/evidência alterados, fontes falhas/limitadas, CLI em fixture temporária, CI/SHA/escopo inválidos, falta de autorização de merge/deploy, build falho ou sem prova de artefato, build ainda pendente, check/dry-run falhos, retomada, journal inválido, timeout/resultado incerto, concorrência, flags de deploy e preservação de configurações.
- Suíte local coordenada final: 114 aprovados, zero falhas, 4.442 asserções, 14 arquivos. Inclui schema, conteúdo histórico, taxonomia, EN/ES, 107 metadados de tags, SEO, configuração e oito controles de smoke em testes.
- TypeScript e ESLint: aprovados; build oficial de produção aprovado. A geração editorial mantém zero erros e os 27 avisos preexistentes de outros conteúdos.
- Demonstração em memória executada: prototype → aprovação sintética → preflight → snapshot → merge simulado → CI simulado → checkout simulado → install simulado → build simulado → check simulado → dry-run simulado → deploy simulado → smoke simulado → public simulado. Nenhuma fronteira externa foi chamada nessa demonstração.
- prepare --slug centros-de-dados sem flags foi exercitado: informou protótipo ausente/incompleto e bloqueios, sem criar conteúdo ou aprovações reais.

### Suíte integral Windows — diagnóstico separado

Branch: 1.248 aprovados, oito falhas e um erro adicional, 1.256 testes / 144 arquivos. Base limpa do mesmo SHA e mesmas dependências: 1.222 aprovados, nove falhas, 1.231 testes / 143 arquivos. As execuções foram sequenciais, sem build concorrente e com o mesmo ambiente público removido do processo de teste.

Seis falhas coincidem nominalmente. Duas foram exclusivas da execução da branch e três exclusivas da base. A matriz está em comparacao-testes.json. As duas exclusivas da branch passaram isoladamente: provider authentication rejection... e fresh mocked translations...; o segundo oscilou entre timeout a 5.040 ms e aprovação em 4.502 ms, enquanto na base aprovou em 4.927 ms. Isso documenta instabilidade perto do limite existente, sem estabelecer sua causa raiz.

Causas comprovadas compartilhadas: asserções que esperam barras Unix em caminhos Windows (editorial-policy e operations); criação de symlink com EPERM (policy-cycle e state-copy). O erro assíncrono adicional da branch também contém EPERM em publicCheckout. O caso provider-auth apresentou free-quota-stale após timeout de outro teste e passou isoladamente; não se declara causa raiz confirmada dessa interferência. Não foi identificada regressão semântica reproduzível do novo fluxo. A suíte integral Windows NÃO está aprovada.

Nenhum timeout, fixture existente, regra financeira ou asserção foi alterado para obter aprovação. A suíte integral permanece obrigatória no quality Linux, inclusive após merge, e não foi executado CI remoto desta implementação. Antes de integrar, exigir CI quality e visual aprovados no SHA final.

### Ajustes operacionais justificados

O ESLint percorria 169 artefatos locais do dry-run anterior dentro de .wrangler. A varredura foi interrompida e .wrangler foi acrescentado à lista de diretórios gerados, junto a .output/.vinxi. Regras de código e testes permanecem ativas em src/scripts. Esse ajuste também impede lint recursivo das worktrees de release geradas pelo novo fluxo.

A auditoria de caminhos mostrou que uma worktree aninhada chegaria a 298 caracteres neste checkout Windows. O adaptador usa agora diretório curto sob a raiz comum do Git e confere o comprimento antes do merge; não altera configurações globais, permissões ou opções de symlink.

## Preservação

Os hashes históricos dos cinco verbetes continuam aprovados nos testes. Não houve mudança em artigos, ART-040, fontes/textos desses verbetes, taxonomia, slugs, canonical, robots, sitemap, política seletiva, EN/ES ou dependências. Permanecem 107 tags: 40 indexáveis e 67 noindex. Fotocatálise continua reservado. O novo fluxo não concede exceções de indexação.

## Riscos e prontidão

Implementação pronta para revisão local, não homologada por merge/deploy reais. GitHub, Wrangler e Cloudflare foram simulados nas fronteiras nos testes; sua execução supervisionada dependerá de autorização posterior. Declarações JSON não autenticam cientistas nem comprovam veracidade automaticamente: a responsabilidade humana e a conferência científica continuam indispensáveis.

O lock é local; operadores externos concorrentes ainda exigem controle operacional. Resultado incerto, falha após deploy ou journal pendente não podem ser liberados por remoção arbitrária de arquivos; requerem reconciliação. Lotes permanecem apenas propostos. A revisão desta implementação e o CI Linux integral são pendências antes de sua integração à main.

## Arquivos alterados

A lista exata abaixo inclui a documentação de auditoria, os adaptadores e os testes. Nenhum artefato privado de .wrangler será integrado.

- `.github/workflows/ci.yml`
- `docs/VERBETES_WORKFLOW.md`
- `docs/editorial/verbetes/fluxo-editorial/comparacao-testes.json`
- `docs/editorial/verbetes/fluxo-editorial/relatorio.md`
- `eslint.config.js`
- `package.json`
- `scripts/verbete-operations.ts`
- `scripts/verbetes/commands.ts`
- `scripts/verbetes/example.ts`
- `scripts/verbetes/fixtures.ts`
- `scripts/verbetes/generate.ts`
- `scripts/verbetes/model.ts`
- `scripts/verbetes/release.ts`
- `scripts/verbetes/store.ts`
- `scripts/verbetes/verify-public.ts`
- `scripts/verbetes/workflow.test.ts`
- `src/content/generated/topic-entries.ts`
- `src/content/topic-entries-legacy.ts`
- `src/content/topic-entries-stage3.test.tsx`
- `src/content/topic-entries-stage4.test.tsx`
- `src/content/topic-entries.test.tsx`
- `src/content/topic-entries.ts`
- `src/content/topic-entry-schema.ts`
- `src/content/topic-entry-water-energy.test.tsx`

## Homologação técnica — 30/11/2026

Os adaptadores GitHub e Cloudflare foram exercitados separadamente por transporte injetado que recusa comandos não previstos. Os testes usam o adaptador real, parsing, comparações de configuração, arquivos temporários e journal durável; somente o subprocesso/rede é simulado. Nenhum merge ou deploy real foi executado.

Correções: a preflight agora exige branch codex igual à headRefName do PR; todas as etapas externas do release, inclusive smoke, usam o mesmo transporte injetado. Isso impede que o teste escape para um comando real. O runner padrão de produção permanece o executor existente.

Resultado: 33 testes novos do fluxo/adaptadores aprovados, 114 asserções. Oito casos de adaptadores cobrem ausência de aprovação/autorização, SHA/CI, branch/origin, retomada do journal, build pendente/falho, divergência de bindings e respostas perdidas. A demonstração passou usando exclusivamente fixture temporária: bloqueios explícitos, aprovação sintética da revisão exata, falha em dry-run e retomada com um único merge/deploy simulado e build repetido.

Os resultados Windows da implementação anterior permanecem documentados em comparacao-testes.json. Não representam aprovação integral da suíte Windows. O CI Linux integral deve aprovar quality e visual no SHA final antes de qualquer integração.

Limitações: não há lock distribuído; identidades/declarações são registros humanos, não assinaturas verificadas; resultados incertos exigem reconciliação humana e nunca repetição automática; não há publicação em lote nem migração dos verbetes legados. Esta homologação não autoriza produção.

Validação local de homologação: TypeScript e ESLint concluídos com sucesso; regressão direcionada com 122 testes aprovados (15 arquivos, 4.476 asserções). A verificação de integridade não encontrou alterações em content/articles, taxonomia, política SEO, EN/ES ou textos dos verbetes stage3/Água e energia. A main remota continua em fe1316da6321c2a764ed3f1f411954e18e9d554c.
Build local com VITE_APP_ENV=production e URL pública oficial concluído com sucesso, gerando .output/server/index.mjs. Nenhum production:dry-run ou deploy real foi executado nesta homologação.
