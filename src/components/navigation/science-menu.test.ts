import { sourceTerm, taxonomyPath } from "@/content/taxonomy-catalog";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { articleRecords } from "@/content/generated/articles";

test("Ciência e Políticas Públicas compartilham somente o dropdown, com URLs independentes", () => {
  const menu = readFileSync("src/components/navigation/ScienceMenu.tsx", "utf8");
  expect(menu).toContain("DropdownMenuTrigger");
  for (const slug of ["ciencia", "politicas-publicas"] as const) {
    expect(menu).toContain(`href={taxonomyPath(sourceTerm("category", "${slug}"), locale)}`);
    expect(taxonomyPath(sourceTerm("category", slug), "pt-BR")).toBe(`/categoria/${slug}`);
  }
  expect(taxonomyPath(sourceTerm("category", "ciencia"), "en")).toBe("/en/category/science");
  expect(taxonomyPath(sourceTerm("category", "politicas-publicas"), "es")).toBe(
    "/es/categoria/politicas-publicas",
  );
  expect(menu).toContain("DropdownMenuItem asChild");
  for (const file of [
    "src/components/layout/SiteHeader.tsx",
    "src/components/navigation/MobileMenu.tsx",
  ])
    expect(readFileSync(file, "utf8")).toContain("<ScienceMenu");
});

test("bibliografia manual do ART-031 conserva os 22 números e não desativa outros artigos", () => {
  const source = readFileSync("content/articles/a-pandemia-salvou-o-sus.mdx", "utf8");
  expect(
    [...source.split("## Referências Bibliográficas")[1].matchAll(/^\[(\d+)\]/gm)].map((m) =>
      Number(m[1]),
    ),
  ).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
  expect(
    articleRecords
      .filter((article) => "referencesInBody" in article && article.referencesInBody)
      .map((article) => article.slug)
      .sort(),
  ).toEqual([
    "a-inteligencia-artificial-tem-sede-a-disputa-por-agua-e-energia-na-nova-geografia-dos-data-centers",
    "a-pandemia-salvou-o-sus",
    "a-segunda-vida-dos-metais",
    "a-termodinamica-do-dinheiro-o-que-falta-para-o-hidrogenio-verde-decolar-em-santa-catarina-ate-2030",
    "agrivoltaica-e-possivel-colher-alimentos-e-eletricidade-na-mesma-terra",
    "hidrogenio-verde-em-santa-catarina-da-pesquisa-a-industria",
    "hidrogenio-verde-onde-santa-catarina-pode-produzir-armazenar-e-consumir",
    "pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua",
    "remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia",
    "terras-raras-o-brasil-pode-construir-sua-independencia-tecnologica-ate-2040-parte-3",
    "terras-raras-o-brasil-tem-os-minerais-mas-quem-domina-a-tecnologia-parte-2",
    "terras-raras-os-17-elementos-que-movem-a-tecnologia-parte-1",
    "transicao-energetica-justa-em-santa-catarina-quem-recupera-o-territorio-e-constroi-o-futuro-depois-do-carvao-parte-3",
  ]);
  expect(readFileSync("src/routes/artigo.$slug.tsx", "utf8")).toMatch(
    /!article\.referencesInBody\s*&&\s*\(?\s*<SourceList/,
  );
});
