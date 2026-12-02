# Dossiê científico e editorial — Power grids and flexibility

Estado: approved. Revisão exata: 2e902389a93306d2f5b74937fe6ffe8fb34b6665d3a80035738483e118ae16f6.



Classificação: Power systems · Energy infrastructure. Fontes consultadas em: 2026-12-01.

## Scientific definition

Electricity grids connect generation and consumers through transmission and distribution lines, substations, transformers, protection and control equipment. Their operation must balance supply and demand while keeping voltage and frequency within operating limits. Power-system flexibility is the ability to adjust generation, consumption or storage in response to changes, over different timescales. Flexible demand, storage, dispatchable generation and interconnections can contribute, but are not interchangeable. Network capacity and location constrain what is feasible. Planning, maintenance and coordinated operation are essential: installing more renewable generation alone does not ensure that electricity can reach users reliably.

Fontes: iea-grids, iea-flexibility

## Fontes e evidências

### iea-grids
International Energy Agency. Electricity Grids and Secure Energy Transitions. Paris: IEA; 2023. Revised November 2023.
https://iea.blob.core.windows.net/assets/ea2ff609-8180-4312-8de9-494bcf21696d/ElectricityGridsandSecureEnergyTransitions.pdf

verified; consulta 2026-12-01; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: definicao.
Grids 101: linhas, transformadores, subestações, controle, frequência e limites de conexão. Relatório de 2023; não utilizado para estatísticas atuais.

### iea-flexibility
International Energy Agency. Introduction to System Integration of Renewables. Paris: IEA; 11 March 2020.
https://www.iea.org/reports/introduction-to-system-integration-of-renewables

verified; consulta 2026-12-01; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: definicao.
Define flexibilidade em múltiplas escalas temporais e distingue geração, redes/interconexões, armazenamento e recursos distribuídos; soluções dependem do sistema.

## Gates e decisões

Decisão editorial registrada (não é autorização de publicação):
```json
{
  "decision": "approve-editorial-content",
  "slug": "en--redes-eletricas",
  "contentSha256": "2e902389a93306d2f5b74937fe6ffe8fb34b6665d3a80035738483e118ae16f6",
  "evidenceSha256": "dc426873deee62eaf22be84a7e931b2c7ec760c239fea6330ae6a2e152237edd",
  "reviewedAt": "2026-12-01",
  "declaredBy": "Responsável editorial do Sul Global",
  "declaration": "O responsável editorial autorizou expressamente, por 24 horas, a integração do PR #50 e a publicação coordenada dos dez verbetes EN/ES aprovados. A autorização abrange PRs de conteúdo, CI, merges protegidos, deploy e smoke, sem novas confirmações intermediárias dentro do escopo aprovado. A aprovação editorial única está vinculada aos dez pares de hashes oficiais da seção Normalização técnica do documento docs/editorial/piloto-tags-internacionais/revisao-editorial.md. Não alterar definições, referências, evidências, hashes, sete PT-BR, artigos, traduções, política das 107 tags ou configurações; não contornar gates nem repetir operações incertas."
}
```

Validação local registrada (não substitui CI no SHA final):
```json
{
  "revision": "2e902389a93306d2f5b74937fe6ffe8fb34b6665d3a80035738483e118ae16f6",
  "state": "approved",
  "evidenceSha256": "dc426873deee62eaf22be84a7e931b2c7ec760c239fea6330ae6a2e152237edd",
  "approvalSha256": "9fe8e521f0741e0a1e58ef599937bded3d063ee5af319cc389d747edfd7e1899",
  "completedAt": "2026-12-02T01:23:44.585Z",
  "checks": [
    "content:validate",
    "testes locais de fluxo/schema/SEO/produção (suíte integral obrigatória no CI)",
    "typecheck",
    "lint",
    "build production"
  ]
}
```

Pendências: Nenhuma nos controles documentais locais; publicação ainda exige autorização independente e CI.

Próxima ação: Preparar PR e exigir CI; release exige autorização independente.
