import { topicEntrySchema } from "../../src/content/topic-entry-schema";
/** UI fixture only: no scientific assertion, verified source, human approval or authoring record. */
export function compactPreviewFixture() {
  return topicEntrySchema.parse({
    termId: "tag:eficiencia-energetica",
    locale: "pt-BR",
    format: "compact",
    status: "prototype",
    sourceCheckedAt: "2000-01-01",
    editorialReviewedAt: null,
    title: "Exemplo compacto — fixture técnica",
    editorialClassification: "Testes de interface · Exemplo sintético",
    subtitle: "",
    definition: {
      title: "Definição sintética",
      paragraphs: [
        "Este parágrafo é uma fixture sintética usada exclusivamente para demonstrar o formato compacto da Biblioteca Científica. Ele permite observar a largura da coluna, a legibilidade, os espaçamentos e a passagem para as referências e os artigos relacionados. Não apresenta uma definição científica, não representa um verbete aprovado e não deve ser publicado. As duas referências abaixo são exemplos fictícios, destinados apenas aos testes de apresentação e navegação por teclado. O cadastro real de artigos fornece os cartões relacionados automaticamente. Nenhuma aprovação humana, pesquisa documental ou autorização de publicação é simulada como decisão real.",
      ],
      sourceIds: ["fixture-a", "fixture-b"],
    },
    sections: [],
    sources: [
      {
        id: "fixture-a",
        citation:
          "FIXTURE A — referência fictícia não verificada; URL e data sintéticas para testes.",
        url: "https://example.org/fixture-a",
      },
      {
        id: "fixture-b",
        citation:
          "FIXTURE B — referência fictícia não verificada; URL e data sintéticas para testes.",
        url: "https://example.org/fixture-b",
      },
    ],
  });
}
