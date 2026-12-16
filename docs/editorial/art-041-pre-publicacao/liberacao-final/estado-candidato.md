# ART-041 — candidato aprovado, publicação pendente de CI/release

16/12/2026. A declaração mais recente identificou Google Gemini, https://gemini.google.com/, plano Google AI Plus e Nano Banana 3.0. Evidências e termos oficiais em `servico-confirmado-e-direitos.json`. O impedimento de identificação do serviço foi encerrado. Mantidas as condições aplicáveis, sem atribuir Creative Commons, exclusividade ou direitos de terceiros.

Autorização eletrônica de imagens/logotipo/derivados e de publicação condicional já registrada no dossiê, sem exigência de assinatura manuscrita. COI continua avaliado, com vínculo de proprietário explicitamente preservado. Nenhuma autorização adicional foi presumida.

Pesquisa ready-for-writing validada, zero perguntas abertas/impedimentos. Content review: zero erros/avisos. Transições oficiais, cada uma com dry-run antes de apply: draft/review-ready → review → approved. approvedAt gerado pelo comando oficial na data real. Não houve published.

Publish-check em contexto de produção: aprovado na reexecução. Primeira execução caiu por crash do Bun (Illegal instruction). TypeScript passou. ESLint: primeira execução saiu com 134, “Zone Allocation failed - process out of memory”; reexecução isolada passou. Suíte integral inicial: interrompida após timeouts em testes i18n e erro de stderr vazio em child process; arquivo approval.test.ts reexecutado isoladamente: 8 aprovados, zero falhas. Não houve alteração de timeout, fixture, asserções compartilhadas, dependências ou configuração. Causa específica dos crashes não determinada; não se declara suíte integral aprovada.

Tentativa de transição published foi rejeitada pela revisão automática antes da execução, devido à suíte integral/CI ainda não aprovados. Nenhuma transição foi executada por meio alternativo. O candidato permanece approved até cumprir os controles.

Conteúdo científico, 20 referências, imagens, autoria, título e Nota de Transparência preservados. Somente licenças descritivas documentadas, estágio/estado/datas oficiais e briefing administrativo atualizados. Teste ART-041 adaptado para conferir approved e os fundamentos de licença; conserva integridade do texto e PNGs.

Build de produção e validações completas serão registrados com seus resultados reais antes de release. Nenhum merge/deploy executado nesta etapa.

Atualização técnica: TypeScript aprovado; ESLint aprovado na reexecução isolada; build de produção aprovado (exit 0, artefato server/index.mjs gerado). Suíte integral sendo repetida sem tarefas pesadas concorrentes. Publicação continua pendente de suíte/CI e release.
