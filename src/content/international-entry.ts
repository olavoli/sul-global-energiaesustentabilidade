import type { TranslationLocale } from "./translation-schema";

export interface InternationalEntryCopy {
  title: string;
  subtitle: string;
  introduction: readonly string[];
  sections: readonly { title: string; paragraphs: readonly string[] }[];
  contextLabel: string;
  collectionTitle: string;
  seoDescription: string;
}

/** ES: owner-supplied text preserved. EN: favourable editorial review with five requested refinements. */
export const internationalEntryCopy = {
  en: {
    title: "Sul Global – Energy, Science and Sustainability",
    subtitle: "Understanding a changing world from the Global South",
    introduction: [
      "The future of energy, science and sustainability cannot be understood from a single geographical or economic perspective. Climate change, technological innovation, environmental degradation and growing demand for natural resources are interconnected challenges that cross national borders, yet affect each society differently.",
      "Sul Global – Energy and Sustainability is a Brazilian digital publication dedicated to science communication, technological advances, environmental analysis and the relationships between energy, society and sustainable development.",
      "Our editorial approach connects scientific knowledge with the challenges facing contemporary societies. From renewable energy and advanced materials to water security, industrial decarbonisation and environmental governance, we examine how scientific discoveries and technological change influence everyday life, economic development and public decision-making.",
    ],
    sections: [
      {
        title: "Why the Global South matters",
        paragraphs: [
          "Latin America, Africa and Asia occupy a strategic position in the transformation of the global economy. These regions bring together significant natural resources, biodiversity, scientific and industrial capabilities, and diverse socioeconomic contexts.",
          "Yet access to technology, investment, infrastructure and the benefits of sustainable development remains unequal.",
          "Understanding the energy transition therefore means looking beyond indicators of renewable electricity generation or emissions reductions. It also means examining who controls technology supply chains, how natural resources are managed, where environmental impacts are concentrated and how the benefits of innovation are distributed.",
          "From Brazil and Latin America to China, India, Southeast Asia and African countries, Sul Global seeks to broaden the geographical scope of scientific and environmental debate, connecting these regions with developments in Europe and North America.",
        ],
      },
      {
        title: "Science, technology and society",
        paragraphs: [
          "Our publications cover renewable energy, energy efficiency, hydrogen, energy storage, critical minerals, materials science, water resources, environmental pollution, artificial intelligence, the circular economy and public policy.",
          "We aim to make complex scientific topics accessible to a broad audience while retaining their technical foundations, uncertainties and social implications. We value scientific literature, institutional reports, transparent sources and critical analysis.",
          "We believe that science communication can contribute to better-informed public debate and a deeper understanding of the relationships between technological progress, environmental responsibility and human development.",
        ],
      },
      {
        title: "Explore our English-language collection",
        paragraphs: [
          "This section offers English-language titles and editorial summaries of articles published by Sul Global. Each publication identifies the language in which the full article is available.",
          "Readers can explore our collection by category, topic or keyword, and access the original articles, their scientific references and accompanying visual materials.",
          "We invite you to explore the transformations shaping our shared future, with particular attention to the knowledge, challenges and opportunities emerging from the Global South.",
        ],
      },
    ],
    contextLabel: "About Sul Global and this collection",
    collectionTitle: "Articles and analysis",
    seoDescription:
      "Science, energy and sustainability from a Global South perspective. Explore research, technology and environmental analysis with sources and regional context.",
  },
  es: {
    title: "Sul Global – Energía, Ciencia y Sostenibilidad",
    subtitle: "Comprender un mundo en transformación desde el Sur Global",
    introduction: [
      "El futuro de la energía, la ciencia y la sostenibilidad no puede comprenderse desde una única perspectiva geográfica o económica. El cambio climático, la innovación tecnológica, la degradación ambiental y la creciente demanda de recursos naturales constituyen desafíos interconectados que trascienden las fronteras nacionales, aunque afectan de manera diferente a cada sociedad.",
      "Sul Global – Energía y Sostenibilidad es una plataforma editorial digital brasileña dedicada a la divulgación científica, los avances tecnológicos, el análisis ambiental y las relaciones entre energía, sociedad y desarrollo sostenible.",
      "Nuestra propuesta editorial busca acercar el conocimiento científico a los desafíos de las sociedades contemporáneas. Desde las energías renovables y los materiales avanzados hasta la seguridad hídrica, la descarbonización industrial y la gobernanza ambiental, analizamos cómo los descubrimientos científicos y las transformaciones tecnológicas influyen en la vida cotidiana, el desarrollo económico y las decisiones públicas.",
    ],
    sections: [
      {
        title: "La importancia del Sur Global",
        paragraphs: [
          "América Latina, África y Asia ocupan una posición estratégica en la transformación de la economía mundial. Estas regiones reúnen importantes recursos naturales, biodiversidad, capacidades científicas e industriales y una amplia diversidad de realidades sociales.",
          "Sin embargo, el acceso a la tecnología, las inversiones, las infraestructuras y los beneficios del desarrollo sostenible continúa siendo desigual.",
          "Comprender la transición energética exige, por tanto, ir más allá de los indicadores de generación eléctrica renovable o de reducción de emisiones. También implica analizar quién controla las cadenas tecnológicas, cómo se gestionan los recursos naturales, dónde se concentran los impactos ambientales y de qué manera se distribuyen los beneficios de la innovación.",
          "Desde Brasil y América Latina hasta China, India, el Sudeste Asiático y los países africanos, Sul Global busca ampliar el horizonte geográfico del debate científico y ambiental, estableciendo conexiones con los acontecimientos de Europa y América del Norte.",
        ],
      },
      {
        title: "Ciencia, tecnología y sociedad",
        paragraphs: [
          "Nuestras publicaciones abordan las energías renovables, la eficiencia energética, el hidrógeno, el almacenamiento de energía, los minerales críticos, la ciencia de materiales, los recursos hídricos, la contaminación ambiental, la inteligencia artificial, la economía circular y las políticas públicas.",
          "Nuestro propósito es acercar temas científicos complejos a un público amplio, sin descuidar sus fundamentos técnicos, sus incertidumbres ni sus implicaciones sociales. Valoramos la literatura científica, los informes institucionales, la transparencia de las fuentes y el análisis crítico.",
          "Consideramos que la divulgación científica puede contribuir a un debate público mejor informado y a una comprensión más profunda de las relaciones entre progreso tecnológico, responsabilidad ambiental y desarrollo humano.",
        ],
      },
      {
        title: "Explore nuestra colección en español",
        paragraphs: [
          "Esta sección ofrece títulos y resúmenes editoriales en español de los artículos publicados por Sul Global. Cada publicación identifica el idioma en el que está disponible el artículo completo.",
          "Los lectores pueden explorar nuestra colección por categorías, temas o palabras clave, además de acceder a los artículos originales, sus referencias científicas y sus materiales visuales.",
          "Le invitamos a descubrir las transformaciones que están configurando nuestro futuro común, prestando especial atención a los conocimientos, desafíos y oportunidades que emergen del Sur Global.",
        ],
      },
    ],
    contextLabel: "Sobre Sul Global y esta colección",
    collectionTitle: "Artículos y análisis",
    seoDescription:
      "Ciencia, energía y sostenibilidad desde el Sur Global. Explore divulgación científica, tecnología y análisis ambiental con fuentes y contexto regional.",
  },
} as const satisfies Record<TranslationLocale, InternationalEntryCopy>;
