import { createHash } from "node:crypto";
import { expect, test } from "bun:test";
import { getPublishedTagTopics } from "./tags";
import { getPublishedArticles } from "./repository";
import { tagPageHead } from "../lib/tag-seo";
import { taxonomyTopics, taxonomyAlternates } from "./taxonomy-topics";
import { taxonomyHead } from "../lib/taxonomy-seo";
import { generateSitemap } from "../lib/distribution";
import baseline from "./topic-indexing/tags-main-seo.test.json";

import { topicEntries } from "./topic-entries";
import {
  assertPreservedRegistry,
  assertAuthorizedTopicHead,
  assertTagSitemap,
  loadRegistryProofs,
} from "../../tests/support/topic-regression";

type Head = ReturnType<typeof tagPageHead> | ReturnType<typeof taxonomyHead>;
function metadata(h: Head) {
  const meta: { title?: string; name?: string; property?: string; content?: string }[] = h.meta;
  return {
    title: meta.find((m) => "title" in m)?.title,
    description: meta.find((m) => "name" in m && m.name === "description")?.content,
    robots: meta.find((m) => "name" in m && m.name === "robots")?.content,
    canonical: h.links?.find((l) => l.rel === "canonical")?.href,
    openGraph: Object.fromEntries(
      meta
        .filter((m) => "property" in m && m.property?.startsWith("og:"))
        .map((m) => ["property" in m ? m.property : "", m.content]),
    ),
    alternates: h.links?.filter((l) => l.rel === "alternate") ?? [],
  };
}
const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const withoutCopperChanges = (h: ReturnType<typeof metadata>) => ({
  ...h,
  title: undefined,
  description: undefined,
  robots: undefined,
  openGraph: { ...h.openGraph, "og:title": undefined, "og:description": undefined },
});

test("ART-041/042/043 acrescentam artigos e preservam a regra de dois artigos e os metadados históricos", async () => {
  const proofs = await loadRegistryProofs(topicEntries);
  assertPreservedRegistry(topicEntries, proofs);
  const ptEntries = topicEntries.filter((e) => e.locale === "pt-BR");
  // Use the official origin explicitly: this test validates production metadata, not preview defaults.
  const topics = getPublishedTagTopics();
  const xml = generateSitemap(getPublishedArticles());
  assertTagSitemap(xml);
  const local = {
    "pt-BR": taxonomyTopics("pt-BR"),
    en: taxonomyTopics("en"),
    es: taxonomyTopics("es"),
  };
  expect(topics).toHaveLength(108);
  const art041 = getPublishedArticles().find(
    (a) =>
      a.slug === "pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua",
  )!;
  const art042 = getPublishedArticles().find((a) => a.slug === "a-segunda-vida-dos-metais")!;
  const art043 = getPublishedArticles().find(
    (a) =>
      a.slug === "remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia",
  )!;
  expect(art043.tags).toEqual([
    "saúde pública",
    "financiamento da saúde",
    "atenção primária à saúde",
    "brasil",
  ]);
  expect(art042.tags).toEqual([
    "baterias",
    "reciclagem",
    "economia circular",
    "minerais críticos",
    "materiais",
  ]);
  expect(art041.tags).toEqual([
    "sustentabilidade",
    "materiais",
    "saúde pública",
    "indústria",
    "brasil",
  ]);
  expect(
    topics.filter((t) => !baseline.rows.some((r) => r.slug === t.slug)).map((t) => t.slug),
  ).toEqual(["materiais"]);
  const changed: string[] = [];
  for (const t of topics) {
    const old = baseline.rows.find((r) => r.slug === t.slug)!;
    const pt = local["pt-BR"].find((r) => r.term.kind === "tag" && r.term.sourceKey === t.name)!;
    const head = metadata(tagPageHead(t, true));
    // Resolve the production origin in test environments just as resolveCanonical does in production.
    const production = (value: unknown) =>
      JSON.parse(
        JSON.stringify(value).replaceAll(
          "http://localhost:8080",
          "https://sulglobalenergia.com.br",
        ),
      );
    if (!old) {
      expect(t.slug).toBe("materiais");
      expect(t.articles.map((a) => a.slug)).toEqual([art042.slug, art041.slug]);
      expect(t.indexable).toBe(true);
      expect(head.robots).toBe("index, follow");
      expect(head.canonical).toEndWith("/tag/materiais");
      expect(xml.includes("/tag/materiais</loc>")).toBe(true);
      for (const locale of ["pt-BR", "en", "es"] as const) {
        const topic = local[locale].find((r) => r.term.id === pt.term.id)!;
        expect(topic.indexable).toBe(locale === "pt-BR");
        expect(metadata(taxonomyHead(topic, true)).canonical).toEndWith(topic.path);
      }
      continue;
    }
    expect(t.articles.length).toBe(
      old.articleCount +
        (art041.tags.includes(t.name) ? 1 : 0) +
        (art042.tags.includes(t.name) ? 1 : 0) +
        (art043.tags.includes(t.name) ? 1 : 0),
    );
    const alternates = taxonomyAlternates(pt.term);
    if (
      [
        "saude-publica",
        "economia-circular",
        "atencao-primaria-a-saude",
        "financiamento-da-saude",
      ].includes(t.slug)
    ) {
      expect(old.articleCount).toBe(1);
      expect(t.articles.length).toBe(t.slug === "saude-publica" ? 3 : 2);
      expect(alternates).toEqual([
        { locale: "pt-BR", path: `/tag/${t.slug}` },
        { locale: "x-default", path: `/tag/${t.slug}` },
      ]);
      expect(hash([])).toBe(old.taxonomyAlternatesHash);
    } else expect(hash(production(alternates))).toBe(old.taxonomyAlternatesHash);
    if (hash(production(head)) !== old.headHash) changed.push(t.slug);
    if (
      [
        "saude-publica",
        "economia-circular",
        "atencao-primaria-a-saude",
        "financiamento-da-saude",
      ].includes(t.slug)
    ) {
      expect(t.indexable).toBe(true);
      expect(head.robots).toBe("index, follow");
      expect(hash(production({ ...head, robots: "noindex, follow" }))).toBe(old.headHash);
      expect(old.sitemap).toBe(false);
      expect(xml.includes(`/tag/${t.slug}</loc>`)).toBe(true);
    } else if (t.slug !== "cobre") {
      expect(hash(production(head))).toBe(old.headHash);
      expect(xml.includes("/tag/" + t.slug + "</loc>")).toBe(old.sitemap);
    } else {
      expect(production(withoutCopperChanges(head))).toEqual(
        withoutCopperChanges(baseline.copper.head),
      );
      expect(head.robots).toBe("index, follow");
      expect(head.title).toBe("Cobre: propriedades, usos elétricos e reciclagem — Sul Global");
      expect(head.description).not.toBe(baseline.copper.head.description);
      expect(head.openGraph["og:title"]).toBe(head.title);
      expect(head.openGraph["og:description"]).toBe(head.description);
      expect(xml.includes("/tag/cobre</loc>")).toBe(true);
    }
    for (const locale of ["pt-BR", "en", "es"] as const) {
      const topic = local[locale].find((r) => r.term.id === pt.term.id)!;
      const before = taxonomyHead(topic, true, undefined, ptEntries);
      const after = taxonomyHead(topic, true);
      assertAuthorizedTopicHead(topic, before, after, topicEntries, proofs);
      // The pre-verbete head must still match the immutable baseline exactly.
      // Only the exact approved title/description and their social copies may differ above.
      const result = { indexable: topic.indexable, head: metadata(before) };
      if (t.slug === "cobre" && locale === "pt-BR") {
        expect(result.indexable).toBe(true);
        expect(production(withoutCopperChanges(result.head))).toEqual(
          withoutCopperChanges(baseline.copper.taxonomyHeads[locale].head),
        );
      } else if (
        [
          "saude-publica",
          "economia-circular",
          "atencao-primaria-a-saude",
          "financiamento-da-saude",
        ].includes(t.slug) &&
        locale === "pt-BR"
      ) {
        expect(result.indexable).toBe(true);
        expect(result.head.robots).toBe("index, follow");
        expect(result.head.alternates).toHaveLength(2);
        expect(
          hash(
            production({
              indexable: false,
              head: { ...result.head, robots: "noindex, follow", alternates: [] },
            }),
          ),
        ).toBe(old.taxonomyHeadHashes[locale]);
      } else expect(hash(production(result))).toBe(old.taxonomyHeadHashes[locale]);
    }
  }
  expect(changed).toEqual([
    "atencao-primaria-a-saude",
    "cobre",
    "economia-circular",
    "financiamento-da-saude",
    "saude-publica",
  ]);
  expect(topics.filter((t) => t.indexable)).toHaveLength(45);
});
