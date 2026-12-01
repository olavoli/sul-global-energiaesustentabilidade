# Dossiê científico e editorial — Redes elétricas

Estado: prototype. Revisão exata: 74e312662b6b8826eb3da1aab1a38ba9fbaf3ebc5a4f7bf00e92ff800e48fadd.



Classificação: Sistemas elétricos · Infraestrutura energética. Fontes consultadas em: 2026-12-01.

## Definição científica

Redes elétricas são conjuntos de linhas, subestações, transformadores e equipamentos de proteção e controle que conectam a geração ao consumo de eletricidade. A transmissão transporta energia entre regiões e grandes instalações; a distribuição atende os consumidores e também recebe geração conectada localmente. Sua operação exige coordenar os fluxos de potência e manter condições adequadas de tensão e frequência. No Brasil, o Sistema Interligado Nacional permite intercâmbios de energia entre subsistemas. Planejamento, manutenção e modernização das redes são necessários para integrar novas fontes e atender à demanda com segurança.

Fontes: ons-sin, epe-eletricidade, iea-redes

## Fontes e evidências

### ons-sin
Operador Nacional do Sistema Elétrico. O que é o SIN [Internet]. ONS; [s.d.] [citado 2026 dez 1].
https://www.ons.org.br/paginas/sobre-o-sin/o-que-e-o-sin

verified; consulta 2026-12-01; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: definicao.
Página original acessada em HTML: descreve a interconexão dos subsistemas, os intercâmbios e a integração geração/transmissão para segurança. Sustenta a frase específica sobre o SIN; não fundamenta sozinha a definição de distribuição ou controle de frequência. Não foram importadas estatísticas ou afirmações históricas de composição da geração. Data editorial não identificada: s.d.

### epe-eletricidade
Empresa de Pesquisa Energética. Energia elétrica [infográfico na Internet]. ABCD Energia; [s.d.] [citado 2026 dez 1].
https://www.epe.gov.br/sites-pt/abcdenergia/PublishingImages/Infogr%C3%A1ficos/eletrica.png

verified; consulta 2026-12-01; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: definicao.
Imagem original obtida a partir do link Energia elétrica na página institucional https://www.epe.gov.br/pt/abcdenergia/infograficos, aberta e inspecionada visualmente. Itens 2, 4 e 5 apresentam distribuição, subestações/transformação de tensão e transmissão desde a geração até o consumidor. Sustenta esses componentes e funções; não foi reproduzida a simplificação de que toda geração usa turbinas. Data editorial não identificada: s.d.

### iea-redes
International Energy Agency. Electricity grids and secure energy transitions [Internet]. Paris: IEA; 2023. Versão revisada, novembro de 2023 [citado 2026 dez 1].
https://iea.blob.core.windows.net/assets/ea2ff609-8180-4312-8de9-494bcf21696d/ElectricityGridsandSecureEnergyTransitions.pdf

verified; consulta 2026-12-01; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: definicao.
PDF primário de 130 páginas acessado; versão revisada de novembro de 2023 na ficha. Capítulo 1, em especial Grids 101, e discussão de interconexões na p. 28 impressa sustentam componentes, coordenação/frequência e redes. Resumo executivo e capítulo 3 sustentam planejamento/modernização e integração de recursos distribuídos. Não se apresenta frequência uniforme em toda interconexão (HVDC pode conectar sistemas assíncronos), nem garantia absoluta de segurança ou ausência de impactos. Não se importaram números ou projeções.

## Gates e decisões

Decisão editorial registrada (não é autorização de publicação):
```json
null
```

Validação local registrada (não substitui CI no SHA final):
```json
{
  "revision": "74e312662b6b8826eb3da1aab1a38ba9fbaf3ebc5a4f7bf00e92ff800e48fadd",
  "state": "prototype",
  "evidenceSha256": "dc201d609fe18bf1a76f9f6e5c148934e4a8d60d283e702376b0b2b0e09b1917",
  "approvalSha256": "74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b",
  "completedAt": "2026-12-01T13:39:03.182Z",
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

Próxima ação: Solicitar declaração humana vinculada aos hashes; executar review --apply somente depois.

## Retomada científica e separação do release — 2026-12-01

Texto, três referências e evidências copiados integralmente da branch original codex/verbetes-compactos, sem reiniciar a pesquisa. Definição de 88 palavras e hashes preservados. ONS, infográfico institucional da EPE e PDF primário da IEA foram reconferidos nesta rodada; as evidências individuais registram o alcance e as limitações de cada fonte. Nenhuma passagem exigiu correção científica.

Este PR é rascunho para revisão de conteúdo, não PR de release aprovado: status prototype e editorialReviewedAt null, sem arquivo de aprovação, autorização de publicação ou inclusão no índice gerado. O workflow review --pr continua exigindo approved; não foi alterado nem utilizado para promover este protótipo. Após decisão humana sobre a revisão exata, utilizar o review oficial para homologar e revalidar antes de qualquer release.

Validação oficial prepare --validate concluída: 135 testes em 16 arquivos, 4.547 asserções, zero falhas; schema/proveniência, TypeScript, ESLint e build de produção aprovados. Renderização estática da definição e das três referências conferida, sem índice redundante. Seis artigos relacionados obtidos automaticamente pela taxonomia existente. Seis verbetes publicados idênticos, 107 tags preservadas (40 indexáveis / 67 noindex). Nenhum artigo, tradução, metadado SEO ou configuração foi alterado.

A flexibilização do limite de palavras está isolada no PR #46. Este conteúdo já satisfaz o schema atual, portanto o PR científico não incorpora código do PR técnico. Não houve merge ou deploy.
