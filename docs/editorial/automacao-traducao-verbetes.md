# Integração PT-BR → EN/ES — plano e homologação técnica

## Diagnóstico

- `automatic-cli.ts`: descoberta e execução de artigos; o modo contínuo inclui
  autorização financeira própria. Não é entrada para verbetes e não foi alterado.
- `editorial-policy-cli.ts`: avaliação de significado, evidências e instalação de
  traduções de artigos; pressupõe paths MDX e metadados de artigos. Não reutilizar
  sua instalação ou atestação para afirmar que um verbete foi revisado.
- `translation.ts`: cliente Workers AI, payload e decoder de segmentos reutilizáveis.
- `ledger`, `policy`, `free-policy`, `free-provider`: controles financeiros comuns,
  sem novo ledger, orçamento, modelo, política de preços ou autorização paga.
- `verbetes/model`, `store`, `publication`, `commands`: revisão exata, evidência,
  estados, PR, CI e publicação permanecem oficiais e individuais.

## Arquitetura e arquivos

1. `scripts/i18n-operations/segments-free.ts`: adaptador de segmentos para o ledger
   e cliente existentes; execução exclusivamente gratuita, checkpoint, sem retry incerto.
2. `scripts/verbetes/translation.ts`: carrega o PT aprovado com evidências, resolve
   idiomas pela taxonomia, protege o piloto e produz derivações somente após
   integridade, idioma, terminologia e comparação semântica automáticos aprovados.
3. `scripts/verbetes/model.ts`: proveniência e registro automático distintos da
   aprovação humana. O schema público aceita `validated-translation` e `translationOf`
   opcionais, sem defaults ou migração dos registros antigos.
4. `scripts/verbetes/store.ts`, `publication.ts`, `commands.ts`: conferência da
   origem antes de geração, aprovação/publicação e implantação.
5. `scripts/verbete-operations.ts`: duas opções no prepare existente; nenhum comando,
   workflow GitHub, serviço ou sistema editorial paralelo.
6. `scripts/verbetes/translation.test.ts`: fixtures temporárias; nenhum verbete
   publicado é usado como fixture mutável.
7. `src/content/topic-entry-copy.ts`, `topic-entries.ts`: exibição do estado derivado
   e declaração visível de tradução IA, sem afirmar revisão humana EN/ES.
8. `tests/support/topic-regression.ts`: preserva os sete originais e os dez hashes
   do piloto; reconhece o novo registro apenas com os mesmos gates de origem.
9. `docs/VERBETES_WORKFLOW.md`: operação diária e limitações.

## Homologação requerida

- PT pendente bloqueia; EN/ES recebem hashes próprios e validação derivada, não
  uma aprovação humana herdada ou inventada.
- Referências e evidências históricas são preservadas com origem explícita.
- Original/evidência alterados bloqueiam; números, equações e unidades divergentes
  interrompem a saída.
- Quota e limite financeiro impedem despacho; consumo excedido retém exposição.
- Falhas e respostas incertas não são repetidas; checkpoint completo é reutilizado.
- EN concluído e ES falho: preservar EN, bloquear retry incerto de ES.
- Cada idioma usa uma chamada gratuita para tradução e outra para comparação
  fundamentada de todos os segmentos/idioma/terminologia. Reutiliza `meaningPayload`
  e `decodeMeaning`, além do ledger e das reservas existentes. `uncertain` ou
  `contradiction` bloqueiam, mantendo o motivo e os checkpoints, sem repetir IA
  até obter por acaso um parecer favorável.
- Publicação simulada PT → EN → ES passa pelos mesmos gates sequenciais. PT usa
  aprovação humana; EN/ES usam registro automático. A autorização operacional
  `authorize-derived-publication` usa o mesmo comando e não gera nova aprovação
  científica humana.
- Regressão: sete PT, piloto, artigos, traduções, taxonomia, SEO e configurações
  continuam idênticos ao baseline.

## Limitações e impacto

Verificações automáticas são falíveis e não demonstram equivalência científica
integral. A nova política dispensa segunda aprovação humana apenas quando todas
passam; ambiguidades identificadas e falhas continuam bloqueantes. Os relatórios
distinguem original aprovado por pessoa, produção IA e validação automática.
Não há migração de legados
sem dossiê nem reprocessamento do piloto aprovado. Um verbete longo pode exceder
uma chamada e exigir revisão futura do batching existente. Não há ativação de
inferência em CI sem persistência durável. Publicação real e reconciliação de releases
anteriores estão fora desta alteração. Aprovação e autorização operacional permanecem
separadas, podendo ser concedidas conjuntamente sobre hashes individuais.

Conferência da documentação oficial Cloudflare em 02/12/2026:
https://developers.cloudflare.com/workers-ai/platform/pricing/
O modo Workers Free possui parada no limite do provedor; Workers Paid pode cobrar
excedentes. A adaptação exige a confirmação Free existente e não altera planos.
Nenhuma inferência real foi executada na homologação.

## Resultados locais

- Regressões de verbetes, controles gratuitos, conteúdo e SEO: 139 testes aprovados,
  zero falhas, 7.450 asserções. A cobertura nova foi ampliada em seguida para 15
  cenários específicos de tradução, todos aprovados (52 asserções).
- TypeScript e ESLint aprovados; build local em modo produção aprovado.
- Na versão inicial, nenhum arquivo público fora alterado. Na adaptação da política,
  schema, seleção e declaração visual passam a reconhecer derivações, sem modificar
  registros, URLs, metadados existentes, indexação, configurações ou dependências.
- Um ensaio concorrente ao build excedeu o timeout padrão de um teste Windows;
  a execução isolada posterior passou sem alterar timeout ou asserção. Um cenário
  sintético de orçamento foi corrigido para representar exposição já concluída:
  a reserva ainda aberta acionava corretamente o gate de reconciliação antes do
  limite financeiro. Não houve alteração dos controles de produção para esse teste.
- A suíte integral e os testes visuais Linux são exigidos no PR no SHA final;
  as validações locais não são apresentadas como substitutas do CI.

## Política derivada (atualização solicitada no mesmo PR)

O original mantém `approved` e sua aprovação humana. A tradução que passa os
controles recebe `validated-translation`, `editorialReviewedAt: null`, origem fixa
e registro `validate-derived-translation` em `approval.json` (nome histórico do
arquivo, não natureza humana do registro). Esse registro possui `validatedAt`,
`humanReview: false`, `certification: false`, run e resultados literais. Não contém
declarante, assinatura ou data de revisão humana. A evidência também fixa o hash
da aprovação real PT; mudança desse registro bloqueia as derivações.

O pipeline não publica só porque a tradução terminou. CI, validade, escopo, SHA,
baseline, build, check, dry-run, deploy, smoke e reconciliação continuam obrigatórios.
Este desenvolvimento não executa traduções ou publicações reais.

Homologação da política derivada: 145 testes de regressão aprovados, zero falhas,
7.484 asserções; 20 cenários específicos aprovados, 83 asserções. TypeScript,
ESLint e build de produção aprovados. Timeouts Windows observados durante
concorrência foram reconferidos com sucesso em execução isolada, sem alterar
timeouts ou controles. O CI Linux é exigido novamente no SHA atualizado.

Arquivos do PR técnico (lista completa):

- `docs/VERBETES_WORKFLOW.md`
- `docs/editorial/automacao-traducao-verbetes.md`
- `scripts/i18n-operations/segments-free.ts`
- `scripts/verbete-operations.ts`
- `scripts/verbetes/commands.ts`
- `scripts/verbetes/generate.ts`
- `scripts/verbetes/model.ts`
- `scripts/verbetes/publication.ts`
- `scripts/verbetes/store.ts`
- `scripts/verbetes/translation.test.ts`
- `scripts/verbetes/translation.ts`
- `scripts/verbetes/verify-public.ts`
- `src/content/topic-entries.ts`
- `src/content/topic-entry-copy.ts`
- `src/content/topic-entry-schema.ts`
- `tests/support/topic-regression.ts`
