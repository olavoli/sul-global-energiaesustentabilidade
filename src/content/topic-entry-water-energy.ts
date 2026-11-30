/** Approval effective after the integral check; see docs/editorial/verbetes/agua-e-energia/etapa10-aprovacao.md. */
export const waterEnergyDraft = {
  termId: "tag:agua-e-energia",
  locale: "pt-BR",
  status: "approved",
  sourceCheckedAt: "2026-11-30",
  editorialReviewedAt: "2026-11-30",
  title: "Água e energia",
  editorialClassification: "Recursos hídricos · Sistemas energéticos",
  subtitle: "Do rio à tomada: por que a segurança energética também depende da segurança hídrica.",
  readingNote:
    "Retirada, consumo e retorno são medidas diferentes. Avalie também onde, quando e com que qualidade a água está disponível.",
  definition: {
    title: "O que é a relação entre água e energia?",
    paragraphs: [
      "Água e energia formam um sistema de dependências: a disponibilidade hídrica influencia atividades energéticas, enquanto captar, tratar e distribuir água exige energia. Estudar essa relação permite reconhecer efeitos de uma decisão sobre o outro setor, considerando também os territórios e as pessoas atendidas.",
    ],
    sourceIds: ["iea-nexo-2020", "unesco-agua-energia"],
  },
  sections: [
    {
      id: "nexo-agua-energia",
      kind: "context",
      title: "O nexo água-energia",
      paragraphs: [
        "Quando falta água, determinadas atividades energéticas podem enfrentar restrições. Quando falta eletricidade, sistemas de captação, tratamento e distribuição de água também podem ser comprometidos. Essa dependência mútua exige planejamento integrado, pois decisões tomadas isoladamente podem transferir vulnerabilidades entre setores.",
        "O artigo “A inteligência artificial tem sede? A disputa por água e energia na nova geografia dos data centers” aplica essa perspectiva à infraestrutura digital: ela demanda eletricidade e pode utilizar água na refrigeração. Esse caso ajuda a enxergar a ligação entre serviços cotidianos e infraestrutura física, mas não esgota o tema, que inclui geração elétrica, saneamento e outros usos produtivos.",
      ],
      sourceIds: ["iea-nexo-2020", "unesco-agua-energia"],
    },
    {
      id: "captacao-consumo-retorno",
      kind: "other",
      title: "Captação, consumo e retorno",
      paragraphs: [
        "Retirada, ou captação, é o volume extraído de um manancial para determinado uso. Consumo é a parcela retirada que não retorna diretamente ao corpo hídrico, como a água que evapora. Retorno é a parcela devolvida após a utilização. Por isso, volume captado e volume consumido não são sinônimos.",
        "Devolver água não significa restabelecer todas as condições anteriores. Temperatura, qualidade, local e momento do retorno importam para os usos seguintes. Comparações precisam explicitar o manancial, o período e os processos considerados, em vez de reduzir situações distintas a um único total de litros.",
      ],
      sourceIds: ["ana-conjuntura-2025", "usgs-termeletricas"],
    },
    {
      id: "agua-geracao-eletrica",
      kind: "production",
      title: "Água na geração elétrica",
      paragraphs: [
        "Nas hidrelétricas, a água que atravessa turbinas participa da conversão de energia em eletricidade. Esse uso é classificado como não consuntivo, mas isso não significa ausência de impacto: a operação de reservatórios interfere na disponibilidade para outros usos. A presença de reservatórios também pode modificar o balanço hídrico pela evaporação. A parcela atribuível à geração elétrica depende das condições locais e da metodologia utilizada. Não se deve atribuir automaticamente toda a evaporação à geração elétrica, sobretudo em reservatórios de usos múltiplos.",
        "Em muitas termelétricas, a água participa da produção de vapor e da remoção de calor. Sistemas de passagem única captam água, transferem calor e a devolvem mais aquecida. Sistemas com recirculação reutilizam água, mas podem perder parte dela por evaporação em torres. Uma instalação que capta menos água não necessariamente consome menos: a quantidade evaporada e a parcela devolvida dependem da tecnologia de resfriamento e das condições de operação.",
      ],
      sourceIds: [
        "ana-outros-usos",
        "iea-weo-nexo",
        "usgs-termeletricas",
        "ana-evaporacao-reservatorios",
      ],
    },
    {
      id: "energia-abastecimento",
      kind: "applications",
      title: "Energia no abastecimento de água",
      paragraphs: [
        "Captar água, vencer desníveis, transportá-la e manter pressão nas redes exige trabalho, frequentemente fornecido por bombas elétricas. O consumo energético depende da origem da água, do percurso e do funcionamento dos equipamentos. Não existe um valor universal de eletricidade por volume abastecido.",
        "O tratamento de água e de esgoto também utiliza energia. As exigências variam conforme a qualidade de entrada e o processo necessário. Reduzir perdas na distribuição pode poupar a energia já empregada na água que não chega ao usuário; eficiência energética e qualidade do serviço precisam ser avaliadas em conjunto.",
      ],
      sourceIds: ["iea-weo-nexo", "iea-nexo-2020"],
    },
    {
      id: "seguranca-conflitos-planejamento",
      kind: "challenges",
      title: "Segurança hídrica, conflitos e planejamento",
      paragraphs: [
        "A disponibilidade média de água de um país não descreve a situação de cada bacia. Sazonalidade, qualidade e distribuição territorial condicionam o atendimento à população e às atividades econômicas. A gestão precisa considerar usos múltiplos e reconhecer que benefícios e impactos podem alcançar grupos e lugares diferentes.",
        "Planejar o nexo exige reunir informações de oferta, demanda e vulnerabilidade, além de discutir prioridades com os setores e as comunidades envolvidos. Uma solução favorável a um empreendimento pode criar dificuldades para outros usuários. Segurança energética e segurança hídrica requerem coordenação: nenhuma tecnologia, isoladamente, elimina conflitos ou garante resultados em qualquer território.",
      ],
      sourceIds: ["ana-conjuntura-2025", "ana-outros-usos", "unesco-agua-energia", "iea-nexo-2020"],
    },
  ],
  sources: [
    {
      id: "iea-nexo-2020",
      citation:
        "International Energy Agency. Introduction to the water-energy nexus [Internet]. Paris: IEA; 2020 mar 23. Referência conceitual; projeções históricas não são utilizadas neste verbete.",
      url: "https://www.iea.org/articles/introduction-to-the-water-energy-nexus",
    },
    {
      id: "unesco-agua-energia",
      citation:
        "UNESCO World Water Assessment Programme. Water and Energy (2014). In: United Nations World Water Development Reports [Internet]. Paris: UNESCO; [data da página não indicada]. Apresentação institucional da edição de 2014.",
      url: "https://www.unesco.org/reports/wwdr/en/reports",
    },
    {
      id: "ana-conjuntura-2025",
      citation:
        "Agência Nacional de Águas e Saneamento Básico. Usos da água. In: Conjuntura dos Recursos Hídricos no Brasil 2025 [Internet]. Brasília: ANA; 2025.",
      url: "https://conjuntura2025.ana.gov.br/usos-da-agua.html",
    },
    {
      id: "usgs-termeletricas",
      citation:
        "United States Geological Survey. Thermoelectric Power Water Use [Internet]. Water Resources Mission Area; 2026 set 2. Conceitos técnicos; estatísticas dos Estados Unidos não são extrapoladas ao Brasil.",
      url: "https://www.usgs.gov/mission-areas/water-resources/science/thermoelectric-power-water-use",
    },
    {
      id: "ana-outros-usos",
      citation:
        "Agência Nacional de Águas e Saneamento Básico. Outros usos [Internet]. Brasília: ANA; [data editorial não indicada].",
      url: "https://www.gov.br/ana/pt-br/assuntos/gestao-das-aguas/usos-da-agua/outros-usos/outros-usos",
    },
    {
      id: "iea-weo-nexo",
      citation:
        "International Energy Agency. Water Energy Nexus: excerpt from the World Energy Outlook 2016. Paris: OECD/IEA; 2016. Excerto disponibilizado na página institucional em 20 mar 2017; utilizado para fundamentos técnicos.",
      url: "https://www.iea.org/reports/water-energy-nexus",
    },
    {
      id: "ana-evaporacao-reservatorios",
      citation:
        "Agência Nacional de Águas e Saneamento Básico. ANA aprimora base técnica sobre evaporação de água de reservatórios no Brasil [Internet]. Brasília: ANA; 2021 nov 8 [atualizado 2022 nov 18].",
      url: "https://www.gov.br/ana/pt-br/assuntos/noticias-e-eventos/noticias/ana-aprimora-base-tecnica-sobre-evaporacao-de-agua-de-reservatorios-no-brasil/",
    },
  ],
};
