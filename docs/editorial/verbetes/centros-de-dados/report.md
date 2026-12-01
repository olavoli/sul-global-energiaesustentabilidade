# Dossiê científico e editorial — Centros de dados

Estado: approved. Revisão exata: 9097077ee6f3ffde60b0f01632b6a6402f7fdf212306f494a9b2eabcf1758dc4.

A infraestrutura física da vida digital: eletricidade, processamento, calor e recursos naturais.

Classificação: Infraestrutura digital · Energia e sustentabilidade. Fontes consultadas em: 2026-11-30.

## O que são centros de dados?

Centros de dados são instalações que reúnem equipamentos de processamento, armazenamento e comunicação, acompanhados dos sistemas necessários ao seu funcionamento. Neles, servidores executam tarefas computacionais, dispositivos armazenam informações e redes permitem sua circulação. A chamada nuvem depende dessa infraestrutura física, que precisa de eletricidade e controle térmico para prestar serviços digitais.

Fontes: iea-demanda

## Da informação aos serviços digitais

Um centro de dados pode sustentar aplicações empresariais, armazenamento remoto, cópias de segurança e serviços de inteligência artificial. Treinar um modelo e utilizá-lo para responder a solicitações são atividades computacionais distintas; ambas dependem de equipamentos físicos. Nem todo centro de dados é dedicado à inteligência artificial.

Existem instalações próprias de organizações, serviços de nuvem e espaços de colocation, nos quais clientes alojam seus equipamentos em infraestrutura compartilhada. Esses arranjos distribuem de maneiras diferentes a responsabilidade pelos sistemas de tecnologia da informação e pelos serviços de alimentação elétrica e refrigeração.

Fontes: iea-demanda, doe-projeto

## Equipamentos, continuidade e controle térmico

Servidores, armazenamento e equipamentos de rede são organizados em racks e conectados à distribuição elétrica. Sistemas de alimentação ininterrupta (UPS) fornecem energia temporária durante falhas no suprimento elétrico, enquanto geradores de reserva podem sustentar a operação por períodos mais longos, conforme o projeto e a disponibilidade de combustível. Redundância significa dispor de componentes ou caminhos adicionais; não equivale a garantia absoluta de continuidade.

Parte importante da eletricidade utilizada se transforma em calor que precisa ser removido. O projeto deve coordenar distribuição elétrica, circulação de ar ou líquidos e condições térmicas dos equipamentos. Acrescentar refrigeração sem compreender a carga e os fluxos de calor pode produzir desperdícios.

Fontes: iea-demanda, doe-projeto

## Potência, energia e trabalho computacional

Potência é a taxa de uso de energia, expressa em quilowatts (kW) ou megawatts (MW). Consumo de energia é a quantidade acumulada durante um período, expressa em quilowatts-hora (kWh) ou megawatts-hora (MWh). A demanda elétrica descreve a potência requerida, instantaneamente ou como média em um intervalo de medição declarado.

A capacidade instalada ou projetada não informa, sozinha, o consumo efetivo: é preciso conhecer a carga ao longo do tempo e o que a capacidade anunciada abrange. Potência dos equipamentos de informática, capacidade da conexão elétrica e capacidade de sistemas de reserva são grandezas que não devem ser intercambiadas.

A carga computacional também importa. Melhorar a utilização dos servidores e reduzir trabalho desnecessário pode diminuir energia por serviço prestado. Esse resultado deve ser acompanhado junto ao consumo absoluto: maior eficiência por tarefa não garante redução do total quando o volume de tarefas cresce.

Fontes: eia-medicao, doe-projeto, iea-demanda

## Água, calor e alternativas de refrigeração

Retirada ou captação é a água obtida para determinado uso. Consumo corresponde à parcela que não retorna diretamente aos corpos hídricos, como a água evaporada; retorno é a parcela devolvida após o uso. Assim, o volume que circula repetidamente em um circuito não deve ser contado como nova captação a cada passagem.

Torres evaporativas rejeitam calor utilizando evaporação e precisam de reposição de água. Sistemas secos transferem calor ao ar sem depender desse mecanismo, mas seu desempenho e sua demanda elétrica variam com as condições externas. Não existe uma alternativa universalmente superior: reduzir água no local pode aumentar a eletricidade necessária.

Refrigeração líquida junto aos componentes e rejeição final do calor são etapas diferentes. Um circuito fechado no interior do centro pode estar ligado a equipamentos externos que evaporam água. Portanto, a expressão “resfriamento líquido” não basta para determinar o consumo hídrico.

Além da água consumida na instalação, há consumo indireto associado à geração da eletricidade utilizada. Sua estimativa depende das tecnologias de geração e da localização. Para estimar a pegada hídrica total, é necessário explicitar os limites do levantamento, distinguir os componentes direto e indireto e verificar se há sobreposição entre eles, evitando dupla contagem.

Fontes: ana-usos, lbnl-2024, doe-projeto

## PUE, WUE e planejamento territorial

PUE (Power Usage Effectiveness) é a razão entre a energia total da instalação e a energia dos equipamentos de tecnologia da informação, medidas na mesma fronteira e no mesmo período. É adimensional. Um valor menor indica menor parcela relativa de energia destinada à infraestrutura de apoio; não mede a produtividade dos servidores, nem representa uma avaliação completa de sustentabilidade.

WUE (Water Usage Effectiveness), na abordagem local aqui adotada, relaciona o consumo de água da instalação à energia utilizada pelos equipamentos de tecnologia da informação, geralmente em litros por quilowatt-hora (L/kWh). Seu cálculo exige declarar os usos hídricos incluídos e o período de medição. A água retirada e posteriormente devolvida não deve ser confundida com a parcela consumida. Já indicadores que incorporam a água utilizada na geração da eletricidade possuem uma fronteira de análise diferente.

Comparações exigem condições compatíveis de medição, clima, carga e tecnologia. Uma média anual pode ocultar períodos críticos. PUE e WUE devem ser examinados junto aos volumes absolutos de energia e água, à disponibilidade hídrica e às necessidades de outros usuários. Um bom indicador relativo não elimina pressões locais.

O planejamento deve considerar a capacidade da rede elétrica e os recursos da bacia hidrográfica. A matriz elétrica fisicamente disponível e contratos de compra de energia são informações diferentes. Recuperar calor também requer condições técnicas e consumidores próximos que possam utilizá-lo; sua existência não deve ser presumida.

Esses conceitos ajudam a compreender por que centros de dados não podem ser avaliados apenas pela quantidade de servidores ou pela eficiência de suas instalações. Sua relação com os sistemas elétricos, a disponibilidade hídrica e as condições locais exige análise integrada, especialmente quando há expansão acelerada da demanda computacional.

Fontes: tgg-pue, lbnl-2024, ana-usos, iea-oferta, doe-projeto

## Fontes e evidências

### iea-demanda
International Energy Agency. Energy and AI: energy demand from AI [Internet]. Paris: IEA; 2025 [citado 2026 nov 30].
https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai

verified; consulta 2026-11-30; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: definicao, funcoes, infraestrutura, eletricidade.
Capítulo acessado integralmente em HTML; publicação do relatório em 10 abr 2025 confirmada na página principal. Subseção What is a data centre? identifica servidores, armazenamento, redes, UPS, geradores e refrigeração; seção de demanda discute carga e ganhos de eficiência. Sustenta definição, funções e componentes; não se importaram projeções ou participações quantitativas. A distinção entre eficiência por tarefa e total é síntese conceitual, não resultado quantitativo atribuído à IEA.

### doe-projeto
Van Geet O, Sickinger D. Best practices guide for energy-efficient data center design [Internet]. United States Department of Energy, Federal Energy Management Program; 2024 jul [citado 2026 nov 30].
https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design_0.pdf

verified; consulta 2026-11-30; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: funcoes, infraestrutura, eletricidade, agua-calor, indicadores-planejamento.
PDF de 48 páginas acessado; capa Revised July 2024 e autores Otto Van Geet e David Sickinger na p. iii. Seções 2, 5, 6, 7 e 8 sustentam colocation, utilização, equipamentos, sistemas elétricos/térmicos, refrigeração líquida, recuperação de calor e indicadores. Seção 8.3 usa annual site water usage; o verbete explicita que adota consumo, conforme LBNL, sem apresentar essa escolha como definição normativa universal. Não se prescrevem classes de redundância nem temperaturas. Reconsulta em 30/11/2026: seção 6.1.1 (p. 24 impressa) descreve UPS de reserva e tecnologias possíveis; seção 8.3 (p. 30) relaciona água anual local à energia IT, em L/kWh, e distingue a fronteira de fonte. A explicação de autonomia é qualitativa e condicionada ao projeto, sem tempo garantido ou hipótese de que todo UPS usa baterias.

### eia-medicao
United States Energy Information Administration. Electricity explained: measuring electricity [Internet]. Washington (DC): EIA; [s.d.] [citado 2026 nov 30].
https://www.eia.gov/energyexplained/electricity/measuring-electricity.php

verified; consulta 2026-11-30; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: eletricidade.
Página Measuring electricity acessada diretamente: blocos Electricity is measured in Watts and kilowatts e Electricity use over time is measured in Watthours. Sustenta distinção entre potência e energia; delimitação de demanda e de capacidade anunciada é explicação dimensional aplicada, não definição tarifária ou normativa. Data editorial não encontrada: referência registra s.d., sem inventar ano.

### ana-usos
Agência Nacional de Águas e Saneamento Básico. Conjuntura dos recursos hídricos no Brasil 2025: usos da água [Internet]. Brasília: ANA; 2025 [citado 2026 nov 30].
https://conjuntura2025.ana.gov.br/usos-da-agua.html

verified; consulta 2026-11-30; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: agua-calor, indicadores-planejamento.
Página institucional do Conjuntura 2025 acessada diretamente. Seção Usos da água distingue retirada, consumo e retorno e discute manancial/tempo, desigualdade espacial e temporal e planejamento por bacia. Sustenta balanço hídrico e contexto territorial; não foi adotada fórmula universal retirada menos retorno sem fronteira temporal/espacial. Não se utilizaram números nacionais.

### lbnl-2024
Shehabi A, Smith SJ, Hubbard A, Newkirk A, Lei N, Siddik MAB, et al. 2024 United States data center energy usage report [Internet]. Berkeley: Lawrence Berkeley National Laboratory; 2024 dez. Report No.: LBNL-2001637 [citado 2026 nov 30].
https://eta-publications.lbl.gov/sites/default/files/2024-12/lbnl-2024-united-states-data-center-energy-usage-report_1.pdf

verified; consulta 2026-11-30; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: agua-calor, indicadores-planejamento.
PDF completo de 79 páginas acessado no arquivo _1.pdf. Capa e ficha conferidas; seção Data Center Infrastructure Electricity and Water Modeling, pp. 39–46 impressas, e Water and Emission Impacts, pp. 55–58, distinguem consumo direto/indireto, WUE local/fonte, clima e trade-offs PUE/WUE. WUE é consumo em litros dividido por energia IT em kWh. Relatório modela EUA: não se extrapolaram estimativas para Brasil ou instalação específica. URL sem sufixo redirecionou a verificação antirrobô; utilizada cópia oficial _1.pdf acessível. Reconsulta em 30/11/2026: p. 39 impressa define consumo de água/energia IT e L/kWh; p. 45 distingue site/source; pp. 56–57 distinguem consumo hídrico da geração elétrica. Confirma o parágrafo autorizado de WUE com numerador de consumo, não retirada. A prevenção de dupla contagem é uma ressalva metodológica sobre a agregação de componentes com fronteiras explícitas.

### tgg-pue
Avelar V, Azevedo D, French A, editors. PUE: a comprehensive examination of the metric [Internet]. The Green Grid; 2012. White paper 49 [citado 2026 nov 30].
https://datacenters.lbl.gov/sites/default/files/WP49-PUE%20A%20Comprehensive%20Examination%20of%20the%20Metric_v6.pdf

verified; consulta 2026-11-30; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: indicadores-planejamento.
PDF primário WP49 de 83 páginas hospedado no LBNL acessado. Editores e ano 2012 conferidos na capa. Pp. 8–11 e orientações de medição esclarecem razão total/IT e que PUE não mede produtividade/completude da eficiência; documentam efeito da carga e fronteira. Referência histórica de fundamentos, sem afirmar conformidade com edição atual de norma ISO. Não foram reproduzidas tabelas ou figuras.

### iea-oferta
International Energy Agency. Energy and AI: energy supply for AI [Internet]. Paris: IEA; 2025 [citado 2026 nov 30].
https://www.iea.org/reports/energy-and-ai/energy-supply-for-ai

verified; consulta 2026-11-30; responsável declarado: Codex — conferência documental assistida por IA; sem aprovação humana; blocos: indicadores-planejamento.
Capítulo HTML acessado diretamente; parágrafo que delimita a análise distingue matriz da eletricidade fisicamente consumida da matriz contratual dos operadores. Usado somente para essa distinção de planejamento, sem números/projeções ou afirmações de fornecimento renovável garantido.

## Gates e decisões

Decisão editorial registrada (não é autorização de publicação):
```json
{
  "decision": "approve-editorial-content",
  "slug": "centros-de-dados",
  "contentSha256": "9097077ee6f3ffde60b0f01632b6a6402f7fdf212306f494a9b2eabcf1758dc4",
  "evidenceSha256": "e242ba6e19b63827e71fd67ecd18bc1db001f3a1d278e8e58d058a3d2944fdce",
  "reviewedAt": "2026-11-30",
  "declaredBy": "Responsável editorial do Sul Global",
  "declaration": "Aprovo expressamente o conteúdo científico e editorial do verbete Centros de dados, revisão SHA-256 9097077ee6f3ffde60b0f01632b6a6402f7fdf212306f494a9b2eabcf1758dc4. Autorizo o Codex a registrar a aprovação e preparar o PR pelo novo workflow, mantendo as evidências e validações. Não autorizo merge nem deploy."
}
```

Validação local registrada (não substitui CI no SHA final):
```json
{
  "revision": "9097077ee6f3ffde60b0f01632b6a6402f7fdf212306f494a9b2eabcf1758dc4",
  "state": "approved",
  "evidenceSha256": "e242ba6e19b63827e71fd67ecd18bc1db001f3a1d278e8e58d058a3d2944fdce",
  "approvalSha256": "5ed778771cef8b04e974297d7a530450a50eb4f9b824c29a26b3bf340a9b3f7d",
  "completedAt": "2026-12-01T02:40:50.058Z",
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
