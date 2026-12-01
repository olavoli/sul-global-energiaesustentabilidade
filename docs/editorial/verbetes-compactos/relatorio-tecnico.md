# PR técnico — suporte a verbetes compactos

Branch isolada: codex/verbetes-compactos-tecnico, criada de main 649634f7c4bab99edb61951b0a04d9b2c9c0314c. O checkout codex/verbetes-compactos e seus arquivos científicos permanecem preservados.

## Escopo

Somente schema, apresentação, workflow, testes, fixture e documentação técnica. Nenhum cadastro, evidência, aprovação ou texto científico de Redes elétricas foi copiado. Nenhuma alteração no índice gerado, artigos, traduções, taxonomia, autorizações anteriores, bindings ou configurações de produção.

A prévia foi desacoplada: importa compactPreviewFixture(), nunca content/topic-entries/*.json. TOPIC_PREVIEW_FIXTURE=compact seleciona uma fixture de 93 palavras, duas referências example.org e data fixa de teste, explicitamente fictícias e sem pesquisa/aprovação humana. A identidade usa uma tag já existente somente para exercitar cartões automáticos. Não cria tag ou registro editorial. A prévia continua em loopback com noindex/nofollow/noarchive e no-store; arquivos privados continuam bloqueados.

## Contrato e compatibilidade

format: compact permite sections: [] e exige uma definição de um parágrafo, sem limite rígido de palavras. Clareza e concisão permanecem orientações editoriais. Título, classificação, fontes e cartões não contam. O formato completo mantém suas seções e subtítulo, e a ausência do novo campo não injeta defaults nem modifica hashes antigos. Referências continuam obrigatórias e proporcionais às afirmações; evidências por fonte/bloco e aprovação da revisão exata não são dispensadas.

O compacto oculta índice e títulos repetidos, preservando referências e artigos relacionados. Gerador e review reutilizam os mecanismos existentes. O verificador público foi adaptado à ausência do h2 repetido e reutiliza o contrato SmokeFetcher, sem modificar gates de autorização, CI, escopo, merge ou deploy.

## Preservação e regressão

Comparação integral dos seis registros publicados com o checkout do commit aprovado: igualdade exata de texto, fontes, status e datas. Hash do conjunto: 10798d75c10c1c951ccef6713ef233a8e20236d3aa9c5626058dbf73366a7c77. Não há diff em content/, src/content/generated/, dados legados, política de indexação, canonical, hreflang/x-default, artigos ou EN/ES.

107 tags preservadas: 40 elegíveis, 67 noindex. Nenhum protótipo foi promovido. Arquivos científicos originais são comparados por SHA-256 privado antes/depois da separação.

Validação dirigida: validateLocal, com content:validate, testes de ambos os formatos, schema, evidências, gerador, CLI, revisão, verificação pública simulada, regressão de SEO, TypeScript, ESLint e build de produção. Os resultados finais do CI Linux quality/visual ficam vinculados ao SHA final do PR; testes Windows locais não substituem esses gates.

Prévia sintética conferida em 1440, 768 e 390 px: sem índice ou overflow, 93 palavras, duas fontes fictícias e nove cartões reais automáticos. Sem pageerror. Contraste: definição 17,68:1, referências 6,91:1. Foco de teclado visível. Capturas/logs permanecem em .wrangler/homologation e não integram o PR.

## Arquivos do pacote

- docs/VERBETES_WORKFLOW.md
- docs/editorial/verbetes-compactos/relatorio-tecnico.md
- scripts/verbete-operations.ts
- scripts/verbetes/commands.ts
- scripts/verbetes/store.ts
- scripts/verbetes/verify-public.ts
- scripts/visual/compact-fixture.ts
- scripts/visual/preview-server.ts
- scripts/visual/topic-preview-entry.tsx
- src/components/article/TopicEntryContent.tsx
- src/content/topic-entry-compact.test.tsx
- src/content/topic-entry-schema.ts
- src/routes/tag.$slug.tsx

## Limites

Não contém nem publica Redes elétricas. A fixture não é fonte verificada nem decisão editorial. Não houve merge, deploy, tradução ou inferência paga. Integração técnica depende de autorização expressa posterior ao CI. A publicação futura de conteúdo mantém aprovação individual e autorização independente.

Validação local final: 135 testes aprovados em 16 arquivos, zero falhas, 4.547 asserções; content:validate, TypeScript, ESLint e build de produção concluídos com sucesso. Treze testes novos cobrem o contrato compacto e a fixture independente. Os SHA-256 dos arquivos científicos no checkout original foram reconferidos e permanecem iguais. As 27 advertências editoriais preexistentes não foram alteradas. CI remoto será registrado na descrição do PR no SHA final.

## Simplificação posterior ao PR #45 — 2026-12-01

Removido somente o limite obrigatório de palavras; formato compacto mantém um parágrafo, sections: [], referências e vínculos automáticos. Definição curta e clara passa a orientação editorial. As validações comuns de texto não vazio, fontes, evidências, revisão exata, CI e autorizações permanecem. Nenhuma alteração em componentes, geradores, workflow de autorização ou indexação.

Validação desta adaptação: 137 testes locais em 16 arquivos, 4.549 asserções, zero falhas; TypeScript, ESLint e build de produção aprovados. O primeiro ensaio no sandbox Windows teve EPERM em renomeações temporárias; a mesma seleção fora da restrição passou sem mudanças de testes ou permissões. Os seis verbetes históricos continuam protegidos pelos testes de regressão; o diff não inclui conteúdo, índices gerados, traduções, taxonomia ou configurações. CI Linux integral permanece exigido no novo PR.
