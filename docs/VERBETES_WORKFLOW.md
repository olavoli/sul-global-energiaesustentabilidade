# Fluxo editorial dos verbetes científicos

Implementação local para revisão. Não concede aprovação científica, editorial, merge ou deploy. Não é CMS, não cria textos com IA e não altera a política de indexação.

## Auditoria e arquitetura

| Necessidade               | Mecanismo reutilizado                              | Complemento implementado                                                                    |
| ------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Identidade e slugs        | taxonomy-catalog / tags                            | Recusa termo inexistente e cadastro duplicado; sem novas tags                               |
| Schema e estados          | topicEntrySchema, prototype/approved               | Schema extraído sem mudança de regras para topic-entry-schema.ts                            |
| Cinco verbetes publicados | Registros anteriores e testes de hash              | topic-entries-legacy.ts preserva conteúdo; nenhuma migração de aprovação inferida           |
| Novos verbetes            | Mesmos componentes e associações automáticas       | JSON editorial em content/topic-entries; índice TS gerado só para aprovados válidos         |
| Fontes                    | IDs e URLs HTTPS do schema                         | Evidências por fonte e bloco; falhas/limitações bloqueiam até decisão/documentação adequada |
| Homologação               | Campos status/editorialReviewedAt existentes       | Decisão humana explícita com hash da revisão e das evidências                               |
| Validação                 | content:validate, bun test, typecheck, lint, build | Execução coordenada e recibo local por revisão/estado                                       |
| Git e CI                  | gh, branch codex/, quality e visual                | PR de escopo restrito, SHA final e checks reconferidos                                      |
| Produção                  | DEPLOYMENT.md, production:config/check/dry-run     | Orquestrador sequencial; mesma configuração oficial e --keep-vars                           |
| Pós-deploy                | smoke:production, catálogo e SEO existentes        | Conferência pública literal e sitemap conforme política existente                           |
| Rollback                  | Versões/deployments Cloudflare                     | Snapshot privado antes do merge; comparação de bindings/vars antes/depois                   |

O cadastro existente foi separado em módulo legado; o conteúdo dos cinco registros permanece idêntico. O wrapper reúne legado e índice gerenciado. Os testes antigos continuam fixando os cinco registros históricos e seus hashes, mas não presumem que a biblioteca terá para sempre exatamente cinco verbetes.

content:generate chama o gerador; content:validate confere sua atualização. O CI quality também confere a proveniência antes de typecheck poder regenerar qualquer arquivo. O workflow visual permanece obrigatório e inalterado. Não há dependências novas.

## Comandos

### Uso cotidiano em duas interações

1. **Criar e revisar:** receber o tema, preparar ciência e evidências e executar `verbete:prepare -- --slug TAG --create` e, após preencher os arquivos, `verbete:prepare -- --slug TAG --validate`. Entregar o texto, fontes, hashes e escopo para decisão humana. O protótipo continua sem aprovação. O relatório CLI inclui `publicationDecision`, um modelo com marcadores, nunca uma autorização preenchida automaticamente.
2. **Aprovar e publicar:** o responsável pode aprovar a revisão científica **e** autorizar expressamente PR, merge e deploy na mesma manifestação, delimitando hashes de conteúdo/evidências, os cinco caminhos oficiais, branch, validade e permissão de recuperação de CI. O operador transcreve fielmente a declaração em um único arquivo privado e executa:

```powershell
bun run verbete:review -- --slug TAG --decision .wrangler/verbetes/TAG/decision.json --publish
```

Não solicitar novamente autorização individual para PR, CI, merge ou deploy abrangidos por essa decisão vigente. O comando não interpreta uma aprovação somente científica como permissão para publicar. `--decision` e `--publish` são usados juntos, sem misturar as flags antigas.

O JSON usa `decision: approve-and-authorize-publication`, `repository`, `slug`, `branch`, `contentSha256`, `evidenceSha256`, `scope` (lista exata dos cinco caminhos retornados pelo modelo), `baselinePolicy: production-equals-main`, `declaredBy`, `declaration`, `authorizedAt`, `validUntil` e `ciRecovery`. Datas são ISO 8601 UTC reais; a validade vem da manifestação humana, nunca de um prazo presumido. A data pública da revisão é extraída do instante declarado em America/Sao_Paulo. Identidade/função e redação são as efetivamente declaradas. O operador não precisa pedir ao responsável que edite JSON.

O fluxo verifica a revisão/evidências, registra a mesma decisão, gera o approval.json oficial e reutiliza gerador, validação, `preparePR` e `executeRelease`. PR, SHA final e escopo efetivo são vinculados **depois de comprovados**, sem uma segunda autorização humana e sem autorizar alterações científicas posteriores. A declaração e o registro privado permanecem vinculados; não há validade renovada implicitamente. O approval.json público conserva a declaração e os hashes; a autorização técnica derivada e o baseline ficam em .wrangler.

A produção deve corresponder à main atual antes da preparação. O delta do PR deve ser exclusivamente do verbete. Regularização de código/infraestrutura fora desse escopo continua exigindo decisão própria. Um verbete já aprovado no baseline não é modificado pelo novo atalho. Fontes limitadas, bloqueios, alterações de texto/evidências, expiração ou divergência de baseline interrompem. Os sete verbetes publicados não são migrados nem revalidados como novas aprovações.

**Recuperação limitada de CI:** `ciRecovery: none` não autoriza rerun. Com `one-proven-transient-rerun`, há no máximo uma tentativa por SHA, somente do job visual quando quality passou e a única falha é Install Chromium, antes das capturas, com logs comprovando falha de rede na obtenção de pacotes Ubuntu. Asserções, testes executados, falhas desconhecidas e segunda tentativa são bloqueantes. Um recibo durável é escrito antes do rerun; resposta incerta exige reconciliação, sem repetição. O CI completo continua obrigatório. Essa recuperação não executa merge nem deploy.

**Retomada:** repetir o mesmo comando, com a mesma declaração ainda válida. A autorização derivada existente encaminha diretamente ao release e ao journal anterior: não refaz aprovação/PR nem merge confirmado; repete CI e gates necessários. Deploy iniciado ou resultado externo incerto continua bloqueando nova tentativa automática. A sequência permanece build → production:check → production:dry-run → deploy --keep-vars → smoke → verificação pública, sempre aguardando cada sucesso. Uma falha real retorna diagnóstico e pede decisão somente sobre a pendência; não flexibiliza os gates.

Os comandos separados documentados abaixo permanecem disponíveis para decisões que não incluam publicação. Não há CMS novo, mudança de política de indexação, lote implícito ou nova automação GitHub.

Sem flags de ação, prepare/review mostram estado, revisão, fontes, aprovações necessárias, validação local registrada, pendências e próxima ação. Não modificam conteúdo nem produção. O plano de release com PR consulta GitHub/Cloudflare somente para leitura, com logs locais ignorados pelo Git.

```powershell
bun run verbete:prepare -- --slug centros-de-dados
bun run verbete:review -- --slug centros-de-dados
bun run verbete:release -- --slug centros-de-dados
bun run verbete:validate
bun run verbete:demo
```

A demo usa somente objetos sintéticos em memória. Não escreve um verbete real, não consulta provedores, não concede autorização e não executa Git/GitHub/Wrangler.

### Fase 1 — produção científica

```powershell
bun run verbete:prepare -- --slug centros-de-dados --create
# Preencher o JSON editorial e documentar as evidências reais.
bun run verbete:prepare -- --slug centros-de-dados --validate
```

--create só aceita tag existente e não sobrescreve arquivos ou verbetes publicados. Cria um esqueleto deliberadamente incompleto: prototype, revisão nula, sem fontes, datas de consulta ou parágrafos científicos inventados. Seus títulos são sugestões editáveis, não uma sequência obrigatória para todos os temas. O relatório explica os bloqueios até o preenchimento satisfazer o schema.

Preencher content/topic-entries/centros-de-dados.json usando os campos do schema oficial. O dossiê fica em docs/editorial/verbetes/centros-de-dados. Fonte não é confirmada pela simples presença de uma URL: evidence.json exige conteúdo conferido, responsável declarado, data, resultado e os blocos que ela sustenta. A consulta/avaliação científica é humana, podendo ser assistida por IA; o comando não transforma acesso HTTP ou texto gerado em verificação científica.

Estrutura de evidence.json (substituir os marcadores por evidências reais):

```json
{
  "contentSha256": "<hash exibido pelo relatório>",
  "sources": [
    {
      "sourceId": "<id cadastrado>",
      "url": "<mesma URL HTTPS da referência>",
      "checkedAt": "<data real YYYY-MM-DD>",
      "result": "verified",
      "checkedBy": "<responsável pela conferência declarada>",
      "evidence": "<trecho/descrição verificável, alcance e limitações da fonte>",
      "supportedBlocks": ["definicao", "<id da seção sustentada>"]
    }
  ],
  "unresolvedBlockers": []
}
```

verified é declaração documentada de conferência, não um valor que o programa preenche. limited e failed permanecem bloqueantes; não são promovidos automaticamente a verified. Verificar cada fonte efetivamente citada e cada bloco associado. Não esvaziar unresolvedBlockers sem evidência. Não há pesquisa bibliográfica, inferência paga ou aprovação científica automática.

--validate executa content:validate, testes locais do fluxo/schema/SEO/configuração e smoke, TypeScript, ESLint e build de produção, um após o outro. Falha interrompe. Com sucesso registra o recibo local da revisão/estado e gera report.md com o texto integral, fontes/evidências, decisão, verificações e pendências. O resultado continua prototype. Nenhum protótipo entra no índice público.

### Fase 2 — homologação editorial

Após manifestação humana expressa e conferência integral da versão exata, registrar a declaração recebida em arquivo dentro do repositório. O programa não fornece nome, assinatura, data de revisão ou aprovação por conta própria.

```json
{
  "decision": "approve-editorial-content",
  "slug": "centros-de-dados",
  "contentSha256": "<hash exibido pelo relatório>",
  "evidenceSha256": "<hash das evidências exibido pelo relatório>",
  "reviewedAt": "<data real da decisão YYYY-MM-DD>",
  "declaredBy": "<identidade ou papel efetivamente informado>",
  "declaration": "<redação da aprovação expressamente recebida>"
}
```

```powershell
bun run verbete:review -- --slug centros-de-dados --approval docs/editorial/verbetes/centros-de-dados/decisao-recebida.json --apply
# Ou aplicar, revalidar, criar commit/PR e aguardar CI em uma operação:
bun run verbete:review -- --slug centros-de-dados --approval docs/editorial/verbetes/centros-de-dados/approval.json --apply --pr
```

A segunda forma pressupõe que a declaração recebida já está em approval.json. Um arquivo auxiliar decisao-recebida.json pode ser usado na primeira forma, mas deve ser removido do escopo do release ou tratado pelo responsável; o preparador de PR aceita somente entry, evidence, approval, report e índice gerado. Não elimina arquivos automaticamente.

--apply confere o schema, a revisão e todas as evidências, registra a declaração e atualiza os campos oficiais. Qualquer alteração posterior do texto, fontes, classificação ou data de consulta invalida o vínculo; evidências alteradas também exigem nova decisão. Não descarta campos desconhecidos silenciosamente. Nova declaração pode reconfirmar uma revisão alterada, sem presumir aprovação do conteúdo anterior para a nova versão.

--pr exige árvore restrita ao verbete, branch codex/, origem correta e validação local de fluxo/schema/SEO/produção. Reconfere o escopo depois dos testes. Cria commit novo, faz push e abre/reutiliza o PR; nunca amend, rebase, squash ou force push. Aguarda quality e visual no SHA final (até 20 minutos); falha/timeout/SHA alterado interrompe, sem merge. Uma aprovação parcial Windows não substitui esses gates.

A declaração é um registro rastreável no Git, não uma assinatura criptográfica ou uma auditoria independente da identidade. Só registrar o que a pessoa realmente declarou. O fluxo não autentica por si só a autoria humana de um JSON.

### Fase 3 — publicação controlada

O fluxo desta implementação precisa ser revisado, integrado e implantado por autorização própria antes de usá-lo para novos releases de conteúdo. Não mistura alterações de código pendentes na main com o release de um verbete.

```powershell
# Plano somente leitura: SHA, escopo e baseline reais, sem preencher autorização humana.
bun run verbete:release -- --slug centros-de-dados --pr-number 99
```

Registrar a autorização de publicação em .wrangler/verbetes/centros-de-dados/authorization.json, fora do Git. Preencher somente após autorização humana explícita de merge/deploy para aquele PR, conteúdo, SHA, escopo e baseline:

```json
{
  "decision": "authorize-merge-and-deploy",
  "repository": "olavoli/sul-global-energiaesustentabilidade",
  "slug": "centros-de-dados",
  "contentSha256": "<revisão aprovada>",
  "headSha": "<SHA final do PR>",
  "scopeSha256": "<hash da lista exata de arquivos do PR>",
  "productionCommit": "<commit comprovado da versão ativa>",
  "productionVersion": "<versão ativa comprovada>",
  "prNumber": 99,
  "declaredBy": "<responsável que autorizou>",
  "declaration": "<autorização expressa de merge e deploy recebida>",
  "authorizedAt": "<instante real ISO 8601 UTC>",
  "validUntil": "<validade explicitamente autorizada ISO 8601 UTC>"
}
```

```powershell
bun run verbete:release -- --slug centros-de-dados --authorization .wrangler/verbetes/centros-de-dados/authorization.json --execute
```

Sequência real, sempre com await e sucesso obrigatório antes da próxima etapa:

1. Aprovação/evidências válidas, autorização independente não expirada, PR aberto e mesclável, SHA e escopo exatos, quality/visual aprovados, árvore limpa e origin correto.
2. Conferir que o delta desde a produção contém somente os arquivos desse verbete; sem artigo relacionado publicado, bloquear. Registrar autorização e snapshot privado da versão/rollback, D1 e bindings, sem imprimir identificadores protegidos.
3. Merge por gh --merge --match-head-commit, sem --admin ou alteração de proteção; confirmar commit integrado e aguardar CI quality/visual pós-merge.
4. Criar/reutilizar uma worktree curta sob .wrangler/vr-<hash> na raiz comum do Git, isolada no commit integrado; exigir main naquele commit; instalar com frozen lockfile.
5. Build com ambiente oficial de produção. Aguardar saída zero; exigir entrypoint não vazio e registrar hash de todo .output. Recusar arquivos alterados ou symlinks no artefato.
6. Materializar configuração com o D1 obtido do binding ativo; reutilizar production:check e comparar variáveis estruturais com a produção.
7. Aguardar check; conferir artefato; executar production:dry-run e aguardar sucesso.
8. Reconfirmar autorização, CI, main/HEAD, artefato e versão ativa; deploy oficial com configuração gerada e --keep-vars.
9. Confirmar nova versão a 100% e igualdade dos bindings/vars/nomes de secrets; executar smoke:production e verificar conteúdo público, fontes, artigos, canonical, robots e sitemap segundo a política existente.

Os valores dos secrets não são lidos/verificados; preserva-se o comportamento oficial --keep-vars e seus nomes. Nenhum comando de migração, atualização de secret, tradução ou inferência é executado. Logs e snapshots ficam em .wrangler/verbetes; não incluí-los em PR.

## Falhas, retomada e reconciliação

Há lock local por checkout. Lock existente não é removido automaticamente. Em caso de encerramento abrupto, conferir processos e journal antes de qualquer intervenção. Não executar outro operador/deploy manual concorrente.

Falha antes do deploy: parar. Na retomada com a mesma autorização ainda válida e merge confirmado, repetir CI necessário, build, check e dry-run; não reaproveitar um gate anterior falho. Não repetir merge confirmado.

Merge sem resposta/registro conclusivo, deploy iniciado, timeout ou falha posterior ao deploy: bloquear qualquer nova tentativa automática. Consultar PR, deployment, versão ativa e logs, registrar decisão humana de reconciliação e avaliar rollback pelo procedimento oficial. A implementação não cria eventos de reconciliação sozinha, não apaga o journal e não faz rollback automático. Um release já concluído tampouco é reenviado pela repetição do comando. Correções posteriores precisam de contexto de release/reconciliação explicitamente revisado, não da remoção arbitrária do histórico.

O snapshot privado preserva a versão de rollback. Se a produção/base mudar ou não houver proveniência de commit na mensagem da versão ativa, interromper para esclarecimento; nunca inferir a origem. Se a main avançar fora do escopo, exigir revisão de escopo em vez de implantar implicitamente outras alterações.

## Lotes — avaliação, sem implementação

É tecnicamente possível compartilhar PR, CI, build e deploy entre vários verbetes, preservando um hash/aprovação por entrada. Uma autorização futura teria de listar explicitamente todos os slugs, revisões e o mesmo SHA/escopo. Bloqueio individual deveria produzir uma matriz, sem remover a entrada automaticamente: prosseguir com subconjunto exige nova decisão de escopo, PR/CI e autorização compatíveis. Não há --slugs nem publicação em lote; validar primeiro este fluxo individual.

## Limitações e controles de adoção

- Não automatiza pesquisa científica, veracidade de declarações, autenticidade de nomes ou assinatura humana; não visita URLs para inferir que uma fonte está cientificamente verificada.
- Não migra nem reaprova os cinco verbetes publicados. Os hashes e estados históricos permanecem protegidos.
- Indexação continua em tag-indexing/tag-seo/distribution; approved não cria uma exceção de indexação. EN/ES não recebem traduções automáticas ou alternates inventados.
- Exige Git, gh autenticado, Bun, Node/Wrangler e permissões já existentes. Não contrata serviços nem amplia permissões.
- Falhas nas verificações locais selecionadas bloqueiam --pr; não há --skip-tests/--force/waiver automático. A suíte integral continua obrigatória no quality Linux e é reconferida antes de merge/deploy. A seleção local não declara aprovação global Windows; diagnósticos da suíte global devem ser apresentados separadamente.
- Os adaptadores externos precisam de homologação supervisionada após revisão desta implementação. Os testes desta etapa usam mocks exclusivamente nas fronteiras externas; nenhum merge/deploy real foi executado para testá-los.
- O lock é local, não distribuído. A versão ativa é reconferida antes do deploy, mas uma janela concorrente com operadores externos ainda exige disciplina operacional.
- Logs/journal não são assinados; preservar os arquivos privados, evitar edição manual e usar evidências do GitHub/Cloudflare na reconciliação.

A exclusão de .wrangler no ESLint abrange somente artefatos privados e worktrees gerados (como production-dry-run); não remove regras de src/scripts nem testes do CI. A suíte integral permanece no workflow quality, sem alteração de timeout, fixture ou asserção.

No Windows, a verificação de comprimento do caminho ocorre antes do merge. Gitdirs personalizados e caminhos longos exigem revisão humana; não são alteradas opções globais, permissões ou configurações de symlink.

## Homologação dos adaptadores

`bun test scripts/verbetes` executa também os adaptadores reais com runner injetado, sem subprocessos ou rede. `verbete:demo` usa o mesmo isolamento, demonstra bloqueios e relê o journal após falha controlada. A preflight exige origin correto e branch codex idêntica à headRefName do PR. Os detalhes e limitações estão no relatório de homologação. Nenhum teste autoriza merge ou deploy reais.

## Verbetes compactos

Novos `prepare --create` usam o formato compacto por padrão. Para manter um verbete longo, usar `--format full`; `--format` só é aceito na criação. A API interna scaffold preserva seu padrão histórico quando chamada sem formato. Nenhum registro publicado é migrado.

```powershell
bun run verbete:prepare -- --slug TAG_EXISTENTE --format compact --create
bun run verbete:prepare -- --slug TAG_EXISTENTE --validate
# Alternativa para assuntos que exigem desenvolvimento:
bun run verbete:prepare -- --slug TAG --format full --create
```

`format: compact` exige `sections: []` e um único parágrafo de definição. Uma definição curta e clara é orientação editorial, sem limite obrigatório de palavras. A contagem informativa considera somente a definição, excluindo título, classificação, referências e cartões. O subtítulo pode ficar vazio e não é exibido no compacto; a definição não repete seu título nem recebe índice lateral/móvel. Fontes continuam visíveis, discretas e acessíveis.

Sem `format`, ou com `format: full`, as regras antigas continuam: subtítulo de ao menos 30 caracteres e uma ou mais seções. O campo não possui default no schema: parse e hashes dos registros históricos não mudam. A definição tem título técnico para identidade/acessibilidade do cadastro, mas esse título não é repetido visualmente no compacto.

Duas ou três fontes são recomendadas quando suficientes, sem impor quantidade artificial: o schema mantém referências/citações obrigatórias e o workflow exige evidência por fonte e por bloco. Aprovação individual, autorização independente de publicação, CI, escopo e gates de deploy permanecem iguais. Mudança de formato ou texto invalida a aprovação vinculada à revisão. A regra de indexação não muda.

Prévia técnica sintética (Node; somente loopback, noindex/nofollow e no-store): definir TOPIC_PREVIEW_FIXTURE=compact e I18N_PREVIEW_PORT=8127, executar node scripts/visual/preview-server.ts e abrir http://127.0.0.1:8127/. O harness reutiliza TagTopicPageView e ArticleCard com o catálogo real. O texto, as duas referências example.org e a data fixa de teste são explicitamente fictícios; não há consulta científica nem aprovação humana. Nenhum JSON editorial é importado, criado ou promovido. Não usar esta fixture como conteúdo de publicação.

## Homologação local da simplificação — 2026-12-01

Branch de desenvolvimento isolada: codex/verbete-duas-interacoes, baseada em be9917e594ae085d7fee8681d1723a8a6dcaa5ef. Nenhum merge, deploy ou publicação real foi executado nos testes. As simulações usam fixtures sintéticas em diretórios temporários e runners injetados; não alteram um verbete publicado para simular decisões humanas.

Validação coordenada: 165 testes em 18 arquivos, zero falhas e 4.624 asserções; content:validate, TypeScript, ESLint e build de produção aprovados. Os casos novos cobrem declaração ausente, revisão/evidências alteradas, fonte bloqueada, validade, escopo, branch/repositório, baseline, SHA, falha de validação/CI/build, sequência oficial, retomada, conteúdo já publicado e recuperação transitória limitada com resposta incerta.

Suíte integral Windows: branch com 1.301 aprovados e seis falhas; base limpa com 1.273 aprovados e as mesmas seis falhas por identificador. As diferenças de 28 testes são os novos testes aprovados. Falhas compartilhadas: end-to-end de política editorial/rollback de traduções; avaliação EN/ES através de dias de quota (timeout de 5 s); chamadas simuladas que criam drafts privados; instalação EN/ES com regressões de SEO; inicialização de simulador/planner offline; proteção de symlink. Há erros de separador de caminho Windows e EPERM, além do timeout. Não foram alterados asserções, permissões, timeouts ou fixtures desses testes. Um primeiro ensaio da branch foi encerrado pelo runtime com ERROR_ABANDONED_WAIT_0 após workerd; não se repetiu na execução completa posterior e sua causa não foi estabelecida. A suíte integral não é declarada aprovada; quality e visual Linux permanecem obrigatórios antes de integração/publicação.

Preservação: os sete verbetes têm dados, fontes, aprovações e hashes idênticos à base (digest conjunto 1a47692d166f7b82e4ffbe01b22d053d3957608677222f1357c330e048856648). Permanecem 107 tags, 40 indexáveis e 67 noindex. O diff não inclui artigos, traduções, taxonomia, componentes públicos, dependências, workflows GitHub ou configurações de produção. Logs locais em .wrangler/two-\* e .wrangler/verbetes/logs não integram o código.
# Verbetes em idiomas internacionais

## Derivação PT-BR → EN/ES

O PT-BR aprovado é a fonte científica. No mesmo comando de preparação:

```sh
bun run verbete:prepare -- --slug TAG_PT --translations
# Somente após configurar o modo gratuito e sua confirmação já existente:
bun run verbete:prepare -- --slug TAG_PT --translations --execute-free
```

Sem `--execute-free` a operação apenas informa candidatos; não consulta o provedor,
não grava arquivos nem reserva consumo. A execução exige `I18N_EXECUTION_MODE=free-only`,
credenciais existentes e `I18N_FREE_PLAN_CONFIRMATION_FILE` dentro do repositório.
Qualquer variável de autorização paga bloqueia esta adaptação. Nenhum orçamento muda.

O cliente Workers AI, prompt/decoder de segmentos, reservas, ledger, lock financeiro,
quota compartilhada, limites e cálculo de consumo são os mesmos de i18n-operations.
O executor de artigos continua exclusivo de MDX; não se fabrica um artigo intermediário.
O adaptador usa uma chamada de tradução e uma de comparação/idioma por idioma,
cada uma com reserva própria no mesmo ledger. Conteúdo acima do limite vigente
interrompe a preparação, sem truncamento nem aumento de limites. Em CI, a execução
real exige persistência durável; o CLI de preparação não a habilita implicitamente.

As versões existentes e os dez registros do piloto aprovado são preservados mesmo
quando ainda não publicados. Não há fallback por similaridade de nome: identidade
e URLs vêm da taxonomia existente. Referências, URLs, IDs de fonte e seções, datas e
evidências de consulta são herdados literalmente. Essa herança não afirma uma nova
consulta nem revisão humana da tradução. Equações, números e unidades protegidos
não podem divergir silenciosamente; alertas linguísticos existentes também bloqueiam.
Uma comparação IA posterior cobre literalmente cada segmento, verifica o idioma
alvo e a terminologia e precisa retornar `equivalent` em todos. `uncertain`,
`contradiction`, ausência de cobertura, idioma incorreto ou alerta bloqueiam e
registram o motivo em `.wrangler/verbetes/CHAVE/translation-block.json`.
São verificações automáticas falíveis, não comprovação de equivalência científica integral.

Somente após todos os controles, a saída recebe `status: validated-translation`,
`editorialReviewedAt: null` e `translationOf`, sem segunda aprovação humana EN/ES.
`evidence.json` recebe `translationOrigin` com os hashes do conteúdo, evidências e
aprovação humana PT, chave PT, identificador da inferência e modo gratuito.
O caminho histórico `approval.json` guarda neste caso um registro distintamente
automático (`decision: validate-derived-translation`, `validatedAt`, `humanReview:
false`, `certification: false`, resultados literais e run da comparação), sem
`declaredBy`, `reviewedAt` ou assinatura humana. A página identifica tradução IA e
validação automática, sem atribuir revisão humana EN/ES. Registros e hashes antigos
permanecem iguais; nenhum cadastro publicado é migrado.
Alterações do original ou das evidências bloqueiam inspeção, geração e publicação
das derivações até revisão específica. Verbetes legados sem dossiê individual no
schema atual são bloqueados; não se inventam evidências históricas nem se migram
aprovações para permitir a tradução.

Usar o mesmo `verbete:review --decision ... --publish`, com hashes próprios e
autorização operacional válida. Para uma derivação, o template usa
`decision: authorize-derived-publication`: autoriza PR, merge e deploy sem registrar
uma aprovação científica humana fictícia. O registro automático é preservado.
Não é necessário solicitar uma segunda aprovação humana da tradução que passou
todos os controles. O PT continua sendo o original aprovado por pessoa.
O fluxo existente mantém PR, CI, merge protegido, baseline, build, check, dry-run,
deploy e smoke sequenciais. Não há publicação automática por conclusão de tradução,
nem autorização genérica de lote introduzida aqui. Execuções coordenadas continuam
usando o mecanismo individual existente, sem replicar suas regras.

Resultados de inferência concluídos são reutilizados via checkpoint conferido pelo
ledger. Em publicação parcial ou EN concluído/ES falho, registros concluídos são
preservados. Despacho incerto ou falho exige reconciliação; não se tenta inferir ou
publicar novamente às cegas. Journals de releases e regras de reconciliação anteriores
permanecem intactos. Não há alteração de SEO ou da política das 107 tags.

O mesmo fluxo de duas interações aceita `pt-BR` (padrão), `en` e `es`.
Use o slug estável PT da taxonomia e `--locale`; o endereço público é resolvido
pela edição localizada existente, nunca construído a partir da chave do workflow.

```sh
bun run verbete:prepare -- --slug redes-eletricas --locale en --create
bun run verbete:prepare -- --slug redes-eletricas --locale en --validate
bun run verbete:review -- --slug redes-eletricas --locale en --decision .wrangler/decisao-en.json --publish
```

As duas primeiras operações continuam sendo produção/revisão; a última somente
pode executar após autorização operacional humana válida. Traduções manuais e o
piloto preservam sua aprovação histórica; derivações automáticas utilizam o estado
e o registro próprios descritos acima. Os exemplos não concedem autorização.
O CLI também aceita a chave qualificada `--slug en--redes-eletricas`, sem `--locale`.
Não combinar as duas formas. Um tema/idioma por operação; não há release em lote implícito.

Os caminhos PT existentes não mudam. Para EN, os cinco arquivos oficiais são:

- `content/topic-entries/en--redes-eletricas.json`;
- `docs/editorial/verbetes/en--redes-eletricas/evidence.json`;
- `docs/editorial/verbetes/en--redes-eletricas/approval.json`;
- `docs/editorial/verbetes/en--redes-eletricas/report.md`;
- `src/content/generated/topic-entries.ts` (índice compartilhado).

ES utiliza o prefixo `es--`. `termId` continua `tag:redes-eletricas`; `locale`
identifica o idioma no conteúdo. Os campos `slug` das decisões e autorizações
guardam a chave qualificada. O hash oficial inclui o idioma e deve ser calculado
sobre o objeto aceito pelo schema. Cada idioma exige evidências de sua revisão
exata. Traduções manuais usam aprovação humana; derivações do original aprovado
usam validação automática rastreável. Uma decisão EN não valida ES.
Datas, identidade, validade, SHA, escopo e baseline continuam sujeitos aos mesmos gates.

Protótipos não entram no índice público. A renderização busca somente um registro
com aprovação humana ou validação derivada para o termo e idioma exatos, sem fallback de ciência PT para EN/ES.
As referências e rótulos da interface são localizados. Os artigos continuam sendo
obtidos pelo catálogo de descoberta: resumos localizados identificam o idioma do
artigo completo; não são anunciados como traduções integrais.

Canonical, slugs, robots, sitemap e regras de hreflang existentes permanecem.
A existência ou aprovação de um verbete não cria exceção de indexação. O release
resolve a URL localizada real, executa os mesmos gates sequenciais e verifica
conteúdo, referências, artigos e metadados públicos. Journals e recibos ficam
isolados pela chave de idioma. Nenhuma operação externa deve ser repetida diante
de resultado incerto; continuam válidos os controles de validade e reconciliação.

O piloto de dez definições está em `docs/editorial/piloto-tags-internacionais`,
fora do cadastro público, para revisão. Não contém decisões humanas aprovadas.
