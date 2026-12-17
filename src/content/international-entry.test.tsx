import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createRootRoute,
  createRouter,
  createMemoryHistory,
  RouterContextProvider,
} from "@tanstack/react-router";
import { EditorialLocaleContext } from "./locale-context";
import { internationalEntryCopy, type InternationalEntryCopy } from "./international-entry";
import { TranslationCatalog } from "../components/article/TranslationCatalog";
import { discoveryHead } from "../lib/discovery-seo";
import { discoveryArticles } from "./discovery";
import { generateSitemap, generateRobots } from "../lib/distribution";
import { getPublishedArticles } from "./repository";
import suppliedSpanish from "../../docs/editorial/international-entry-pages/texto-es-fornecido.json";

function render(locale: "en" | "es", query = "") {
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory({ initialEntries: [`/${locale}`] }),
  });
  return renderToStaticMarkup(
    <RouterContextProvider router={router}>
      <EditorialLocaleContext.Provider value={locale}>
        <TranslationCatalog locale={locale} query={query} />
      </EditorialLocaleContext.Provider>
    </RouterContextProvider>,
  );
}

test("es: preserva os treze parágrafos e títulos fornecidos, sem reescrita", () => {
  const { title, subtitle, introduction, sections } = internationalEntryCopy.es;
  expect({ title, subtitle, introduction, sections } as Pick<
    InternationalEntryCopy,
    "title" | "subtitle" | "introduction" | "sections"
  >).toEqual(suppliedSpanish);
  expect(introduction.length + sections.reduce((sum, s) => sum + s.paragraphs.length, 0)).toBe(13);
});

for (const locale of ["en", "es"] as const) {
  test(`${locale}: todo o editorial está no HTML SSR e os detalhes começam recolhidos`, () => {
    const html = render(locale);
    const copy = internationalEntryCopy[locale];
    expect(html.match(/<h1(?:\s|>)/g)).toHaveLength(1);
    expect(html).toContain(copy.title);
    expect(html).toContain(copy.subtitle);
    const regionalParagraph = copy.sections[0].paragraphs[0];
    const sentenceEnd = regionalParagraph.indexOf(". ") + 1;
    const lead = regionalParagraph.slice(0, sentenceEnd);
    const remainder = regionalParagraph.slice(sentenceEnd).trimStart();
    expect(lead.length).toBeGreaterThan(0);
    expect(lead.split(/\s+/).length).toBeLessThanOrEqual(25);
    expect(html.indexOf(lead)).toBeLessThan(html.indexOf("<details"));
    expect(html.indexOf(copy.introduction[1])).toBeGreaterThan(html.indexOf("<details"));
    expect(html.indexOf(remainder)).toBeGreaterThan(html.indexOf("<details"));
    for (const text of [
      lead,
      remainder,
      ...copy.introduction,
      ...copy.sections.flatMap((section, index) =>
        index === 0 ? section.paragraphs.slice(1) : [...section.paragraphs],
      ),
    ]) {
      expect(html.split(text)).toHaveLength(2);
    }
    expect(html.match(/<details[^>]*>/)?.[0]).not.toMatch(/\sopen(?:[=>\s])/);
    expect(html).toContain(`<summary`);
    expect(html).toContain(`lang="${locale}"`);
    expect(html).not.toContain(internationalEntryCopy[locale === "en" ? "es" : "en"].subtitle);
    expect(html).toContain(`action="/${locale}"`);
    expect(html).toContain('name="category"');
    expect(html).toContain('name="tag"');
    expect(html).toContain('role="search"');
    for (const article of discoveryArticles(locale)) {
      expect(html).toContain(`href="${article.sourceHref}"`);
    }
    expect(html).toContain(
      locale === "en"
        ? "Full article in Portuguese (PT-BR)"
        : "Artículo completo en portugués (PT-BR)",
    );
  });

  test(`${locale}: SEO próprio, alternates recíprocos só EN/ES e ItemList com destinos reais`, () => {
    const head = discoveryHead(locale, false, true);
    expect(head.meta).toContainEqual({ title: internationalEntryCopy[locale].title });
    expect(head.meta).toContainEqual({
      name: "description",
      content: internationalEntryCopy[locale].seoDescription,
    });
    expect(head.meta).toContainEqual({ name: "robots", content: "index, follow" });
    expect(head.links[0].href).toEndWith(`/${locale}`);
    expect(
      head.links
        .filter((link) => link.rel === "alternate")
        .map((link) => ("hrefLang" in link ? link.hrefLang : null)),
    ).toEqual(["en", "es"]);
    const schema = JSON.parse(head.scripts[0].children);
    expect(schema["@type"]).toBe("CollectionPage");
    expect(schema.inLanguage).toBe(locale);
    expect(schema.url).toEndWith(`/${locale}`);
    const cards = discoveryArticles(locale);
    expect(schema.mainEntity.numberOfItems).toBe(cards.length);
    expect(schema.mainEntity.itemListElement).toHaveLength(cards.length);
    for (const [index, card] of cards.entries()) {
      const item = schema.mainEntity.itemListElement[index];
      expect(item.position).toBe(index + 1);
      expect(item.name).toBe(card.title);
      expect(item.url).toEndWith(card.canonicalUrl!);
      expect(item["@type"]).toBe("ListItem");
    }
  });

  test(`${locale}: filtros continuam noindex e não anunciam equivalências ou dados da coleção completa`, () => {
    const filtered = discoveryHead(locale, true, true);
    expect(filtered.meta).toContainEqual({ name: "robots", content: "noindex, follow" });
    expect(filtered.links).toHaveLength(1);
    expect(filtered.links[0].href).toEndWith(`/${locale}`);
    expect(filtered.scripts).toHaveLength(0);
    const preview = discoveryHead(locale, false, false);
    expect(preview.meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
    expect(preview.links).toHaveLength(1);
    const empty = render(locale, "absent-international-entry-audit-29472");
    expect(empty).toContain('role="status"');
  });
}

test("sitemap preserva as rotas limpas e robots de ambientes não produtivos continua bloqueado", () => {
  const xml = generateSitemap(getPublishedArticles(), true);
  expect(xml).toContain("/en</loc>");
  expect(xml).toContain("/es</loc>");
  expect(xml).not.toContain("/en/</loc>");
  expect(xml).not.toContain("/es/</loc>");
  expect(generateRobots(false)).toContain("Disallow: /");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  expect(root).toContain("<html lang={languageForPath(pathname)}>");
});
