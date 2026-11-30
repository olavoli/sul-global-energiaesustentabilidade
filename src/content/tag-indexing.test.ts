import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { topicEntries } from "./topic-entries";
import {
  selectiveTagApprovals,
  verifiedTagApproval,
  isTagIndexable,
  MIN_TAG_ARTICLES_FOR_INDEXING,
} from "./tag-indexing";
import { buildTagTopics, tagSlug } from "./tags";
import { articleRecords } from "./generated/articles";
import { createContentRepository } from "./repository";
import { generateSitemap } from "../lib/distribution";
import { tagPageHead } from "../lib/tag-seo";
import { taxonomyTopics, taxonomyAlternates } from "./taxonomy-topics";
import { taxonomyHead } from "../lib/taxonomy-seo";
import { taxonomyCatalog } from "./taxonomy-catalog";
import { resolveEnvironment } from "../config/environment";
import before from "./topic-indexing/tags-before-selective-indexing.test.json";
const copper = topicEntries.find((e) => e.termId === "tag:cobre")!;
const approval = selectiveTagApprovals[0];
const articles = createContentRepository(
  articleRecords,
  false,
  "2026-11-30",
).getPublishedArticles();
const topics = buildTagTopics(articles, "2026-11-30");

test("a exceção exige autorização individual, revisão exata, fontes e ausência de bloqueios", () => {
  expect(MIN_TAG_ARTICLES_FOR_INDEXING).toBe(2);
  expect(verifiedTagApproval("cobre")).toBeDefined();
  expect(verifiedTagApproval("cobre", "pt-BR", copper, [])).toBeUndefined();
  expect(verifiedTagApproval("cobre", "pt-BR", copper, [approval, approval])).toBeUndefined();
  for (const changed of [
    { authorized: false },
    { referencesVerified: false },
    { openBlockers: ["fonte pendente"] },
    { editorialApprovalEvidence: "" },
    { originalContentEvidence: "" },
    { referenceVerificationEvidence: "" },
  ])
    expect(
      verifiedTagApproval("cobre", "pt-BR", copper, [{ ...approval, ...changed }]),
    ).toBeUndefined();
  for (const changed of [
    { status: "prototype" as const },
    { editorialReviewedAt: null },
    { title: "Texto alterado" },
    { sources: [] },
    { definition: { ...copper.definition, paragraphs: ["Outra definição científica."] } },
  ])
    expect(verifiedTagApproval("cobre", "pt-BR", { ...copper, ...changed })).toBeUndefined();
  expect(verifiedTagApproval("hidrogenio-verde")).toBeUndefined();
  expect(verifiedTagApproval("cobre", "en")).toBeUndefined();
  expect(verifiedTagApproval("cobre", "es")).toBeUndefined();
  const { status, editorialReviewedAt, ...content } = copper;
  expect(createHash("sha256").update(JSON.stringify(content)).digest("hex")).toBe(
    "e43c4b9275f193f9eae5d7d50b474d6c97f9ff8137a9983e238425c009e09152",
  );
});

test("matriz de contagem conserva tags comuns e nega cadastro ou aprovação isolados", () => {
  expect(isTagIndexable("sem-verbete", 1)).toBe(false);
  expect(isTagIndexable("hidrogenio-verde", 1)).toBe(false); // Approved text, no individual SEO authorization.
  expect(isTagIndexable("cobre", 0)).toBe(false);
  expect(isTagIndexable("cobre", 1)).toBe(true);
  expect(isTagIndexable("sem-verbete", 2)).toBe(true);
  expect(isTagIndexable("cobre", 1, "en")).toBe(false);
  expect(isTagIndexable("cobre", 1, "es")).toBe(false);
  const real = {
    slug: "one",
    tags: ["cobre"],
    publishedAt: "2026-11-29",
    status: "published",
    isDemo: false,
  };
  for (const changed of [{ status: "draft" }, { isDemo: true }, { publishedAt: "2026-12-01" }])
    expect(buildTagTopics([{ ...real, ...changed }], "2026-11-30")).toHaveLength(0);
  expect(buildTagTopics([real, real], "2026-11-30")[0].articles).toHaveLength(1);
  expect(taxonomyCatalog.some((t) => t.id === "tag:fotocatalise")).toBe(false);
  expect(isTagIndexable("fotocatalise", 1)).toBe(false);
});

test("comparação das 107 tags altera somente Cobre, com links e slugs intactos", () => {
  expect(topics).toHaveLength(107);
  expect(topics.filter((t) => t.indexable)).toHaveLength(40);
  const changes = topics.filter(
    (t) =>
      t.indexable !==
      (before.rows.find((r) => r.slug === t.slug)?.expectedRobots === "index, follow"),
  );
  expect(changes.map((t) => t.slug)).toEqual(["cobre"]);
  for (const t of topics) {
    const old = before.rows.find((r) => r.slug === t.slug)!;
    expect(t.slug).toBe(tagSlug(t.name));
    expect(t.articles.length).toBe(old.articleCount);
    expect(t.articles.map((a) => a.slug).sort()).toEqual(
      old.articles.map((a) => a.url.split("/").at(-1)!).sort(),
    );
    if (t.articles.length === 1 && t.slug !== "cobre") expect(t.indexable).toBe(false);
  }
  for (const slug of ["hidrogenio-verde", "armazenamento-de-energia", "transicao-energetica"])
    expect(topics.find((t) => t.slug === slug)?.indexable).toBe(true);
});

test("robots, sitemap, canonical, descrição e OG usam a mesma decisão de Cobre", () => {
  const xml = generateSitemap(articles, true, []);
  for (const t of topics) {
    expect(xml.includes("/tag/" + t.slug + "</loc>")).toBe(t.indexable);
    expect(tagPageHead(t, true).meta).toContainEqual({
      name: "robots",
      content: t.indexable ? "index, follow" : "noindex, follow",
    });
  }
  const t = topics.find((t) => t.slug === "cobre")!;
  const head = tagPageHead(t, true);
  expect(head.links?.filter((l) => l.rel === "canonical")[0].href).toEndWith("/tag/cobre");
  expect(head.links?.filter((l) => l.rel === "alternate")).toHaveLength(0);
  expect(head.meta).toContainEqual({ title: approval.seo.title });
  expect(head.meta).toContainEqual({ name: "description", content: approval.seo.description });
  expect(head.meta).toContainEqual({ property: "og:title", content: approval.seo.title });
  expect(head.meta).toContainEqual({
    property: "og:description",
    content: approval.seo.description,
  });
  const pt = taxonomyTopics("pt-BR").find((t) => t.term.id === "tag:cobre")!;
  expect(pt.indexable).toBe(true);
  expect(taxonomyHead(pt, true).meta).toContainEqual({ title: approval.seo.title });
  expect(taxonomyAlternates(pt.term)).toHaveLength(0);
  expect(generateSitemap(articles, false, [])).not.toContain("/tag/cobre");
  for (const name of ["development", "preview", "staging"] as const) {
    const env = resolveEnvironment({
      appEnvironment: name,
      publicSiteUrl: "https://preview.example.org",
    });
    expect(env.indexingEnabled).toBe(false);
    expect(tagPageHead(t, env.indexingEnabled).meta).toContainEqual({
      name: "robots",
      content: "noindex, nofollow",
    });
  }
});

test("a autorização PT não promove as coleções EN/ES nem cria traduções de verbetes", () => {
  for (const locale of ["en", "es"] as const) {
    const term = taxonomyTopics(locale, []).find((t) => t.term.id === "tag:cobre")!;
    expect(term.articles).toHaveLength(0);
    expect(term.indexable).toBe(false);
    const head = taxonomyHead(term, true, []);
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex, follow" });
    expect(head.meta).not.toContainEqual({ title: approval.seo.title });
    expect(head.links?.filter((l) => l.rel === "alternate")).toHaveLength(0);
  }
});
