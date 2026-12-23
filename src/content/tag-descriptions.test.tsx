import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createRootRoute,
  createRouter,
  createMemoryHistory,
  RouterContextProvider,
} from "@tanstack/react-router";
import { tagDescriptions, tagEditorialDescription } from "./tag-descriptions";
import { taxonomyCatalog, taxonomyLocales } from "./taxonomy-catalog";
import { buildTagTopics, getPublishedTagTopics } from "./tags";
import { discoveryTopics } from "./discovery";
import { getTopicEntry } from "./topic-entries";
import { TaxonomyPage } from "../components/article/TaxonomyPage";
import { TagTopicPageView } from "../routes/tag.$slug";

test("107 IDs e 321 descrições correspondem literalmente ao pacote revisado", async () => {
  const raw = await readFile("docs/editorial/tag-descriptions/pacote-revisado.md", "utf8");
  expect(createHash("sha256").update(raw).digest("hex")).toBe(
    "ee144a647dd8dba474e6680d52e4c74be9bdac4f24f38f902dc5f1b47a7b955d",
  );
  const blocks = raw.split(/^### /m).slice(1);
  expect(blocks).toHaveLength(107);
  expect(tagDescriptions).toHaveLength(107);
  expect(new Set(tagDescriptions.map((t) => t.termId)).size).toBe(107);
  expect(tagDescriptions.map((t) => t.termId).sort()).toEqual(
    getPublishedTagTopics()
      .filter((t) => t.slug !== "materiais")
      .map((t) => `tag:${t.slug}`)
      .sort(),
  );
  const withoutDescription = getPublishedTagTopics().filter(
    (t) => !tagDescriptions.some((entry) => entry.termId === `tag:${t.slug}`),
  );
  expect(withoutDescription.map((t) => t.slug)).toEqual(["materiais"]);
  expect(withoutDescription[0].indexable).toBe(true);
  const oneArticle = buildTagTopics(
    withoutDescription[0].articles.filter((a) => a.slug !== "a-segunda-vida-dos-metais"),
  );
  expect(oneArticle.find((t) => t.slug === "materiais")?.indexable).toBe(false);
  expect(withoutDescription[0].articles.map((a) => a.slug)).toEqual([
    "a-segunda-vida-dos-metais",
    "pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua",
  ]);
  for (const block of blocks) {
    const id = block.match(/\(`(tag:[^`]+)`\)/)![1];
    const term = taxonomyCatalog.find((t) => t.id === id)!;
    const names = block
      .split("\n")
      .find((l) => l.startsWith("|Nome atual|"))!
      .trim()
      .split("|")
      .slice(2, -1);
    const slugs = block
      .split("\n")
      .find((l) => l.startsWith("|Slug atual|"))!
      .trim()
      .split("|")
      .slice(2, -1)
      .map((s) => s.replaceAll("`", ""));
    for (const [i, locale] of taxonomyLocales.entries()) {
      expect(term.editions[locale].label).toBe(names[i]);
      expect(term.editions[locale].slug).toBe(slugs[i]);
      const marker = `* **${locale === "pt-BR" ? "PT-BR" : locale.toUpperCase()}:** `;
      const literal = block
        .split("\n")
        .find((l) => l.startsWith(marker))!
        .slice(marker.length)
        .replace(/\r$/, "");
      expect(literal.trim().length).toBeGreaterThan(0);
      expect(tagEditorialDescription(id, locale)).toBe(literal);
    }
  }
  expect(tagEditorialDescription("tag:unknown", "en")).toBeUndefined();
  expect(tagEditorialDescription("category:energia", "pt-BR")).toBeUndefined();
});

test("PT-BR exibe a descrição sem substituir o verbete aprovado", () => {
  const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() });
  const render = (view: React.ReactNode) =>
    renderToStaticMarkup(<RouterContextProvider router={router}>{view}</RouterContextProvider>);
  const topics = getPublishedTagTopics();
  const plain = topics.find((t) => t.slug === "agricultura")!;
  expect(render(<TagTopicPageView topic={plain} />)).toContain(
    tagEditorialDescription("tag:agricultura", "pt-BR")!,
  );
  const topic = topics.find((t) => t.slug === "agua-e-energia")!;
  const entry = getTopicEntry(topic.slug)!;
  const html = render(<TagTopicPageView topic={topic} entry={entry} />);
  expect(html).toContain(entry.definition.paragraphs[0]);
  expect(html).not.toContain(tagEditorialDescription(entry.termId, "pt-BR")!);
});

for (const locale of ["en", "es"] as const) {
  test(`${locale}: descrição localizada e prioridade do verbete existente`, () => {
    const topics = discoveryTopics(locale);
    const plain = topics.find((t) => t.term.id === "tag:agricultura")!;
    expect(renderToStaticMarkup(<TaxonomyPage topic={{ ...plain, articles: [] }} />)).toContain(
      tagEditorialDescription(plain.term.id, locale)!,
    );
    const topic = topics.find((t) => t.term.id === "tag:redes-eletricas")!;
    const entry = getTopicEntry(topic.slug, locale)!;
    const html = renderToStaticMarkup(<TaxonomyPage topic={{ ...topic, articles: [] }} />);
    expect(html).toContain(entry.definition.paragraphs[0]);
    expect(html).not.toContain(tagEditorialDescription(topic.term.id, locale)!);
  });
}
