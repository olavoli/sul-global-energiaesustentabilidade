import { expect, test } from "bun:test";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { topicEntrySchema, definitionWordCount, type TopicEntry } from "./topic-entry-schema";
import { topicEntries, getTopicEntry } from "./topic-entries";
import { TopicEntryContent } from "../components/article/TopicEntryContent";
import { fixture, fixtureNow } from "../../scripts/verbetes/fixtures";
import { revision, digest, approvedEntry, sourceBlockers } from "../../scripts/verbetes/model";
import { paths, writeJson, inspect, generateManaged } from "../../scripts/verbetes/store";
import { main } from "../../scripts/verbete-operations";
import { verifyPublic } from "../../scripts/verbetes/verify-public";
import { getPublishedTagTopics, getTagTopic } from "./tags";
import { tagPageHead } from "../lib/tag-seo";
function compact() {
  const f = fixture();
  const entry = topicEntrySchema.parse({
    ...f.entry,
    format: "compact",
    subtitle: "",
    sections: [],
    definition: { ...f.entry.definition, paragraphs: [Array(90).fill("Sintético").join(" ")] },
  });
  const evidence = {
    ...f.evidence,
    contentSha256: revision(entry),
    sources: f.evidence.sources.map((s) => ({ ...s, supportedBlocks: ["definicao"] })),
  };
  const approval = {
    ...f.approval,
    contentSha256: revision(entry),
    evidenceSha256: digest(evidence),
  };
  return { entry, evidence, approval };
}
async function temporary(fn: (root: string) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "sg-compact-"));
  try {
    await fn(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
for (const words of [10, 79, 80, 100, 101, 150])
  test(`compact aceita ${words} palavras sem limite editorial rígido`, () => {
    const { entry } = compact();
    expect(
      topicEntrySchema.safeParse({
        ...entry,
        title: "Título não entra na contagem",
        definition: { ...entry.definition, paragraphs: [Array(words).fill("Palavra").join(" ")] },
      }).success,
    ).toBe(true);
  });
test("compact exige formato explícito, um parágrafo e nenhuma seção", () => {
  const { entry } = compact();
  expect(() => topicEntrySchema.parse({ ...entry, format: undefined })).toThrow();
  expect(() =>
    topicEntrySchema.parse({
      ...entry,
      definition: {
        ...entry.definition,
        paragraphs: [...entry.definition.paragraphs, ...entry.definition.paragraphs],
      },
    }),
  ).toThrow();
  expect(() => topicEntrySchema.parse({ ...entry, sections: fixture().entry.sections })).toThrow();
  expect(definitionWordCount(["  água-energia\n sistemas elétricos  "])).toBe(3);
});
const historicalTermIds = [
  "tag:hidrogenio-verde",
  "tag:cobre",
  "tag:armazenamento-de-energia",
  "tag:transicao-energetica",
  "tag:agua-e-energia",
  "tag:centros-de-dados",
];
function historicalPortugueseEntries(entries: readonly TopicEntry[]) {
  // Taxonomy IDs are shared across languages; these historical records are the PT-BR originals.
  return entries.filter((e) => e.locale === "pt-BR" && historicalTermIds.includes(e.termId));
}

test("seis verbetes completos não ganham campos/defaults nem mudam hashes", () => {
  const historical = historicalPortugueseEntries(topicEntries);
  expect(historical).toHaveLength(6);
  expect(historical.map((e) => e.termId).sort()).toEqual([...historicalTermIds].sort());
  for (const entry of historical) {
    expect(entry.format).toBeUndefined();
    expect(topicEntrySchema.parse(entry)).toEqual(entry);
    expect(entry.sections.length).toBeGreaterThan(0);
  }
  expect(revision(getTopicEntry("centros-de-dados")!)).toBe(
    "9097077ee6f3ffde60b0f01632b6a6402f7fdf212306f494a9b2eabcf1758dc4",
  );
  expect(() => topicEntrySchema.parse({ ...fixture().entry, sections: [] })).toThrow();
});

for (const locale of ["en", "es"] as const)
  test(`edição ${locale} sintética aprovada não altera os seis históricos PT-BR`, () => {
    const international = topicEntrySchema.parse({
      ...fixture().entry,
      termId: "tag:armazenamento-de-energia",
      locale,
      status: "approved",
      editorialReviewedAt: "2026-11-30",
    });
    const before = historicalPortugueseEntries(topicEntries);
    const historical = historicalPortugueseEntries([...topicEntries, international]);
    expect(historical).toHaveLength(6);
    expect(historical.every((e) => e.locale === "pt-BR")).toBe(true);
    expect(historical.map((e) => e.termId).sort()).toEqual([...historicalTermIds].sort());
    expect(historical.map((e) => digest(e))).toEqual(before.map((e) => digest(e)));
  });
test("fontes e evidências continuam obrigatórias e a revisão é exata", () => {
  const f = compact();
  expect(() => topicEntrySchema.parse({ ...f.entry, sources: [] })).toThrow();
  expect(sourceBlockers(f.entry, f.evidence, fixtureNow)).toEqual([]);
  expect(sourceBlockers(f.entry, undefined, fixtureNow).length).toBeGreaterThan(0);
  expect(
    sourceBlockers(
      f.entry,
      { ...f.evidence, sources: f.evidence.sources.map((s) => ({ ...s, result: "failed" })) },
      fixtureNow,
    ).length,
  ).toBeGreaterThan(0);
  expect(() => approvedEntry(f.entry, f.evidence, undefined, fixtureNow)).toThrow();
  expect(approvedEntry(f.entry, f.evidence, f.approval, fixtureNow).status).toBe("approved");
  expect(() =>
    approvedEntry(
      {
        ...f.entry,
        definition: {
          ...f.entry.definition,
          paragraphs: [f.entry.definition.paragraphs[0] + " alterado"],
        },
      },
      f.evidence,
      f.approval,
      fixtureNow,
    ),
  ).toThrow();
});
test("render compacto oculta índice/título duplicado e preserva fontes; completo preserva navegação", () => {
  const f = compact();
  const html = renderToStaticMarkup(<TopicEntryContent entry={f.entry} />);
  expect(html).not.toContain("Neste verbete");
  expect(html).not.toContain("Guia de leitura");
  expect(html).not.toContain("definicao-title");
  expect(html).toContain('id="fontes"');
  expect(html).toContain('id="fonte-fixture-source"');
  expect(html).toContain("nenhuma aprovação");
  const full = renderToStaticMarkup(<TopicEntryContent entry={fixture().entry} />);
  expect(full).toContain("Neste verbete");
  expect(full).toContain("definicao-title");
});
test("CLI cria compacto por padrão e mantém criação completa explícita", () =>
  temporary(async (root) => {
    await main(["prepare", "--slug", "redes-eletricas", "--create"], root);
    const p = paths("redes-eletricas");
    const e = JSON.parse(await readFile(join(root, p.entry), "utf8"));
    expect(e.format).toBe("compact");
    expect(e.sections).toEqual([]);
    expect(e.editorialReviewedAt).toBeNull();
    await expect(
      main(["prepare", "--slug", "redes-eletricas", "--create"], root),
    ).rejects.toThrow();
    await main(
      ["prepare", "--slug", "eficiencia-energetica", "--format", "full", "--create"],
      root,
    );
    const full = JSON.parse(
      await readFile(join(root, paths("eficiencia-energetica").entry), "utf8"),
    );
    expect(full.format).toBeUndefined();
    expect(full.sections.length).toBeGreaterThan(0);
    await expect(
      main(["review", "--slug", "redes-eletricas", "--format", "compact"], root),
    ).rejects.toThrow();
  }));
test("review e gerador exigem aprovação; protótipo compacto não entra no índice", () =>
  temporary(async (root) => {
    const f = compact(),
      p = paths("centros-de-dados");
    await writeJson(root, p.entry, f.entry);
    await writeJson(root, p.evidence, f.evidence);
    await generateManaged(root);
    expect(
      await readFile(join(root, "src/content/generated/topic-entries.ts"), "utf8"),
    ).not.toContain("tag:centros-de-dados");
    await writeJson(root, "synthetic-decision.json", f.approval);
    await main(
      ["review", "--slug", "centros-de-dados", "--approval", "synthetic-decision.json", "--apply"],
      root,
    );
    expect((await inspect(root, "centros-de-dados", fixtureNow)).state).toBe("approved");
    expect(await readFile(join(root, "src/content/generated/topic-entries.ts"), "utf8")).toContain(
      'format: "compact"',
    );
  }));
test("política SEO, canonical, artigos e registro público não promovem protótipo", () => {
  const topics = getPublishedTagTopics();
  expect(topics).toHaveLength(107);
  expect(topics.filter((t) => t.indexable)).toHaveLength(40);
  const t = getTagTopic("redes-eletricas")!;
  expect(t.articles.length).toBeGreaterThanOrEqual(2);
  expect(tagPageHead(t, true).meta).toContainEqual({ name: "robots", content: "index, follow" });
  expect(tagPageHead(t, true).links?.find((l) => l.rel === "canonical")?.href).toEndWith(
    "/tag/redes-eletricas",
  );
});
test("verificação pública aceita a definição compacta sem h2 repetido, com os mesmos gates", () =>
  temporary(async (root) => {
    const f = compact(),
      p = paths("centros-de-dados");
    const entry = approvedEntry(f.entry, f.evidence, f.approval, fixtureNow);
    await writeJson(root, p.entry, entry);
    await writeJson(root, p.evidence, f.evidence);
    await writeJson(root, p.approval, f.approval);
    const origin = "https://sulglobalenergia.com.br",
      topic = getTagTopic("centros-de-dados")!,
      head = tagPageHead(topic, true);
    const meta = head.meta
      .filter((m) => "property" in m && m.property?.startsWith("og:"))
      .map((m) =>
        "property" in m && "content" in m && m.content
          ? `<meta property="${m.property}" content="${m.content.replaceAll("http://localhost:8080", origin)}">`
          : "",
      )
      .join("");
    const html = `${meta}<meta name="robots" content="noindex, follow"><link rel="canonical" href="${origin}/tag/centros-de-dados">${renderToStaticMarkup(<TopicEntryContent entry={entry} />)}${topic.articles.map((a) => `<a href="/artigo/${a.slug}">artigo</a>`).join("")}`;
    const xml = getPublishedTagTopics()
      .filter((t) => t.indexable)
      .map((t) => `<loc>${origin}/tag/${t.slug}</loc>`)
      .join("");
    const result = await verifyPublic(
      root,
      "centros-de-dados",
      async (url) => new Response(String(url).endsWith("sitemap.xml") ? xml : html),
    );
    expect(result.status).toBe(200);
  }));

test("prévia técnica usa fixture sintética independente de cadastro editorial", async () => {
  const { compactPreviewFixture } = await import("../../scripts/visual/compact-fixture");
  const entry = compactPreviewFixture();
  expect(entry.status).toBe("prototype");
  expect(entry.editorialReviewedAt).toBeNull();
  expect(definitionWordCount(entry.definition.paragraphs)).toBe(93);
  expect(entry.sections).toEqual([]);
  expect(entry.definition.paragraphs[0]).toContain("não deve ser publicado");
  expect(entry.sources.every((s) => new URL(s.url).hostname === "example.org")).toBe(true);
  const html = renderToStaticMarkup(<TopicEntryContent entry={entry} />);
  expect(html).toContain("referência fictícia não verificada");
  expect(html).not.toContain("Neste verbete");
});
