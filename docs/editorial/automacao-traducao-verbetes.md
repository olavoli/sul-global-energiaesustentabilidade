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
   idiomas pela taxonomia, protege o piloto e produz apenas protótipos derivados.
3. `scripts/verbetes/model.ts`: proveniência opcional nas evidências; não muda o
   conteúdo nem a serialização dos registros antigos.
4. `scripts/verbetes/store.ts`, `publication.ts`, `commands.ts`: conferência da
   origem antes de geração, aprovação/publicação e implantação.
5. `scripts/verbete-operations.ts`: duas opções no prepare existente; nenhum comando,
   workflow GitHub, serviço ou sistema editorial paralelo.
6. `scripts/verbetes/translation.test.ts`: fixtures temporárias; nenhum verbete
   publicado é usado como fixture mutável.
7. `docs/VERBETES_WORKFLOW.md`: operação diária e limitações.

## Homologação requerida

- PT pendente bloqueia; EN/ES recebem hashes próprios e não aprovação herdada.
- Referências e evidências históricas são preservadas com origem explícita.
- Original/evidência alterados bloqueiam; números, equações e unidades divergentes
  interrompem a saída.
- Quota e limite financeiro impedem despacho; consumo excedido retém exposição.
- Falhas e respostas incertas não são repetidas; checkpoint completo é reutilizado.
- EN concluído e ES falho: preservar EN, bloquear retry incerto de ES.
- Publicação simulada PT → EN → ES passa pelos mesmos gates sequenciais e aprovação
  individual, sem rede, PR, merge ou deploy reais.
- Regressão: sete PT, piloto, artigos, traduções, taxonomia, SEO e configurações
  continuam idênticos ao baseline.

## Limitações e impacto

Não se promete revisão científica automática. A validação determinística detecta
divergências delimitadas e não substitui leitura humana. Não há migração de legados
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
- Nenhum arquivo de `content/`, `src/`, taxonomia, configuração Cloudflare,
  workflows CI ou dependências foi alterado. O schema de conteúdo permanece igual;
  somente o schema das evidências aceita proveniência opcional sem defaults.
- Um ensaio concorrente ao build excedeu o timeout padrão de um teste Windows;
  a execução isolada posterior passou sem alterar timeout ou asserção. Um cenário
  sintético de orçamento foi corrigido para representar exposição já concluída:
  a reserva ainda aberta acionava corretamente o gate de reconciliação antes do
  limite financeiro. Não houve alteração dos controles de produção para esse teste.
- A suíte integral e os testes visuais Linux são exigidos no PR no SHA final;
  as validações locais não são apresentadas como substitutas do CI.
