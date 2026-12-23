/** Test-only assertions. No runtime policy, publication workflow or human decision is defined here. */
import { expect } from "bun:test";
import proposals from "../../docs/editorial/piloto-tags-internacionais/revisoes-e-evidencias.json";
import {
  topicEntryKey,
  type TopicEntry,
  isPublishableTopicEntry,
} from "../../src/content/topic-entry-schema";
import { assertTranslationOrigin } from "../../scripts/verbetes/translation";
import {
  approvedEntry,
  digest,
  evidenceSchema,
  parseEntry,
  revision,
} from "../../scripts/verbetes/model";
import { paths, readJson } from "../../scripts/verbetes/store";
import type { LocalizedTopic } from "../../src/content/taxonomy-topics";
import { getPublishedTagTopics } from "../../src/content/tags";
import { discoveryTopics } from "../../src/content/discovery";

// Immutable full-record hashes from published main c409595656ad6283625ed1c12b9fcc453f5f23ef.
// These cover all text, references, classification, review dates and status, not just IDs/counts.
const portuguese = new Map([
  ["tag:hidrogenio-verde", "85470d0de7ed3b46c57de41ceae467702e3ebe7497a736a071c8a188cfe6d445"],
  ["tag:cobre", "1b614fef107741a91e7028da829b6468ddc08819689f8554cd5e9ee2135c50f7"],
  [
    "tag:armazenamento-de-energia",
    "c966b2d9b9d6d487b8b18f94af7df1a4dce5dc8c883180500bbebd8361860086",
  ],
  ["tag:transicao-energetica", "1c58cefd214e58a99b9ecd987d437f87fcc4af3f0554eb6e4778429b87c0c552"],
  ["tag:agua-e-energia", "3fc33da4c1b7127995caf5ac3d44d4c946187534fb55f702fadbcfe6d5d73c10"],
  ["tag:centros-de-dados", "cb9d7a6c1c093fbdda5d171c638ba2ca9357b8476b9d74c654f34fd30d5a83c0"],
  ["tag:redes-eletricas", "479d0bfa3466cdb1ebd1fd50fecfe51f27417fad6926ede84f0173eef69187b2"],
]);
export interface RegistryProof {
  entry: unknown;
  evidence: unknown;
  approval: unknown;
}
export type RegistryProofs = ReadonlyMap<string, RegistryProof>;
type TopicHead = {
  meta: readonly { title?: string; name?: string; property?: string; content?: string }[];
  links?: readonly { rel: string; href: string; hrefLang?: string }[];
  scripts?: readonly { type: string; children: string }[];
};

export async function loadRegistryProofs(entries: readonly TopicEntry[], root = process.cwd()) {
  const proofs = new Map<string, RegistryProof>();
  for (const entry of entries.filter((e) => e.locale !== "pt-BR")) {
    const key = topicEntryKey(entry.termId, entry.locale),
      p = paths(key);
    const evidence = await readJson(root, p.evidence);
    await assertTranslationOrigin(root, key, evidence);
    proofs.set(key, {
      entry: await readJson(root, p.entry),
      evidence,
      approval: await readJson(root, p.approval),
    });
  }
  return proofs;
}

export function assertPreservedRegistry(
  entries: readonly TopicEntry[],
  proofs: RegistryProofs = new Map(),
  now = new Date(),
) {
  const keys = entries.map((e) => topicEntryKey(e.termId, e.locale));
  expect(new Set(keys).size, "duplicate theme/locale").toBe(entries.length);
  const pt = entries.filter((e) => e.locale === "pt-BR");
  expect(pt.map((e) => e.termId).sort(), "seven original PT identities").toEqual(
    [...portuguese.keys()].sort(),
  );
  for (const entry of pt) {
    const expected = portuguese.get(entry.termId);
    if (!expected) throw Error("Unexpected Portuguese entry");
    expect(digest(entry), `historical PT record: ${entry.termId}`).toBe(expected);
  }
  for (const entry of entries) {
    parseEntry(entry);
    expect(
      isPublishableTopicEntry(entry),
      "public registry requires human approval or validated derivation",
    ).toBe(true);
    if (entry.locale === "pt-BR") continue;
    assertInternationalEntry(entry, proofs, now);
  }
}

function assertInternationalEntry(entry: TopicEntry, proofs: RegistryProofs, now: Date) {
  const key = topicEntryKey(entry.termId, entry.locale),
    authorized = proposals.find((p) => p.workflowKey === key);
  const proof = proofs.get(key);
  expect(proof, `approval/evidence required: ${key}`).toBeDefined();
  if (!proof) throw Error("Approval/evidence required");
  // Preserve the ten already authorized pilot revisions without imposing a total catalog limit.
  if (authorized) {
    expect(revision(parseEntry(authorized.entry))).toBe(authorized.contentSha256);
    expect(digest(evidenceSchema.parse(authorized.evidence))).toBe(authorized.evidenceSha256);
    expect(revision(entry), `exact approved pilot content: ${key}`).toBe(authorized.contentSha256);
    expect(
      digest(evidenceSchema.parse(proof.evidence)),
      `exact approved pilot evidence: ${key}`,
    ).toBe(authorized.evidenceSha256);
  }
  // Reuse the official scientific, revision, evidence and approval/date checks.
  const source = parseEntry(proof.entry);
  expect(
    isPublishableTopicEntry(source),
    "source file must have completed editorial transition",
  ).toBe(true);
  const approved = approvedEntry(source, proof.evidence, proof.approval, now);
  expect(digest(approved), `registry equals approved source: ${key}`).toBe(digest(entry));
}

/** Only editorial title/description and matching social copies may differ; compare the whole head. */
export function assertAuthorizedTopicHead(
  topic: LocalizedTopic,
  before: TopicHead,
  after: TopicHead,
  entries: readonly TopicEntry[],
  proofs: RegistryProofs = new Map(),
  now = new Date(),
) {
  const entry = entries.find((e) => e.locale === topic.locale && e.termId === topic.term.id);
  if (topic.locale === "pt-BR" || !entry) {
    expect(after).toEqual(before);
    return;
  }
  assertInternationalEntry(entry, proofs, now);
  const title = `${entry.title} — Sul Global`,
    description = entry.definition.paragraphs[0];
  const expected = {
    ...before,
    meta: before.meta.map((m) => {
      if ("title" in m) return { ...m, title };
      if ("name" in m && ["description", "twitter:description"].includes(m.name ?? ""))
        return { ...m, content: description };
      if ("name" in m && m.name === "twitter:title") return { ...m, content: title };
      if ("property" in m && m.property === "og:title") return { ...m, content: title };
      if ("property" in m && m.property === "og:description") return { ...m, content: description };
      return m;
    }),
  };
  expect(after).toEqual(expected);
}

export function assertTagSitemap(xml: string) {
  const pt = getPublishedTagTopics();
  expect(pt).toHaveLength(108);
  const materials = pt.find((t) => t.slug === "materiais")!;
  expect(materials.articles.map((a) => a.slug)).toEqual([
    "a-segunda-vida-dos-metais",
    "pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua",
  ]);
  expect(materials.indexable).toBe(true);
  expect(pt.filter((t) => t.indexable)).toHaveLength(43);
  const paths = pt.filter((t) => t.indexable).map((t) => `/tag/${t.slug}`);
  for (const locale of ["en", "es"] as const) {
    const topics = discoveryTopics(locale).filter(
      (t) => t.term.kind === "tag" && t.articles.length,
    );
    expect(topics).toHaveLength(108);
    expect(topics.filter((t) => t.indexable)).toHaveLength(42);
    paths.push(...topics.filter((t) => t.indexable).map((t) => t.path));
  }
  const actual = [
    ...xml
      .replaceAll("http://localhost:8080", "https://sulglobalenergia.com.br")
      .matchAll(/<loc>([^<]+)<\/loc>/g),
  ]
    .map((m) => m[1])
    .filter((url) => /\/(?:(?:en|es)\/)?(?:tag|tema)\//.test(url));
  expect(new Set(actual).size, "duplicate tag URLs in sitemap").toBe(actual.length);
  expect(actual.sort(), "exact indexable tag URLs in all three languages").toEqual(
    paths.map((p) => "https://sulglobalenergia.com.br" + p).sort(),
  );
}
