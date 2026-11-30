# ART-040 — transição de publicação autorizada

A autorização definitiva do responsável editorial cobre a transição oficial, atualização do PR #40, merge condicionado a quality e visual e deploy oficial com preservação de configurações.

- `content:publish-check`: zero erros e zero avisos.
- `content:status <slug> published`: dry-run aprovado, seguido de `--apply` oficial.
- `approvedAt` preservado: 2026-11-29.
- `publishedAt` gerado pelo comando oficial: 2026-11-30 (data UTC da execução; não é nova data de aprovação humana).
- Corpo MDX, 25 referências, quatro PNGs, cinco pontos-chave, duas tabelas, destaque e Nota de Transparência preservados. Nenhum outro artigo alterado.
- Catálogo gerado atualizado; cartões EN/ES de descoberta apontam ao original português e não constituem traduções completas.
- Teste específico do ART-040 e expectativa de catálogo de staging acompanham o estado publicado autorizado; guardas de staging preservadas.
- Testes afetados no ambiente oficial do CI: 29 aprovados, zero falhas, 2.328 asserções. Uma execução inicial com variáveis de produção herdadas rejeitou o cookie local de staging (401); repetição sem essas variáveis, conforme o workflow CI, passou sem mudanças no controle de autenticação.
- Build de produção/MDX aprovado. O merge e deploy permanecem condicionados ao CI do novo SHA e aos gates production:check/production:dry-run.
- Rollback registrado: deployment dfb1d5a1-f5e5-42bd-89d9-191932dd52a5; versão 09daf651-b731-4268-87e3-6305e8600a24 (100%); commit 070364bdd25d72938f001091d131da27b57d4882.
- Nenhuma migração, chamada de IA paga, alteração de segredo ou ação em redes sociais autorizada por este procedimento.
