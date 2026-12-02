import { expect, test } from "bun:test";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createRootRoute,
  createRouter,
  createMemoryHistory,
  RouterProvider,
} from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import proposals from "../../docs/editorial/piloto-tags-internacionais/revisoes-e-evidencias.json";
import {
  topicEntrySchema,
  topicEntryKey,
  topicEntryIdentity,
} from "../../src/content/topic-entry-schema";
import { topicEntries, getTopicEntry } from "../../src/content/topic-entries";
import { taxonomyCatalog } from "../../src/content/taxonomy-catalog";
import { discoveryTopics } from "../../src/content/discovery";
import { getPublishedTagTopics } from "../../src/content/tags";
import { taxonomyHead } from "../../src/lib/taxonomy-seo";
import { TaxonomyPage } from "../../src/components/article/TaxonomyPage";
import { approvedEntry, revision, digest, sourceBlockers } from "./model";
import { generateManaged, paths, writeJson, readJson, inspect } from "./store";
import { workflowTopic } from "./topic";
import { main } from "../verbete-operations";
import { verifyPublic } from "./verify-public";
import { fixture } from "./fixtures";
import { allowedFiles } from "./commands";
import { decisionTemplate, publishApproved } from "./publication";
import { runRelease } from "./release";

import {
  assertPreservedRegistry,
  assertAuthorizedTopicHead,
  assertTagSitemap,
  loadRegistryProofs,
  type RegistryProof,
} from "../../tests/support/topic-regression";
import { generateSitemap } from "../../src/lib/distribution";
import { getPublishedArticles } from "../../src/content/repository";
import { legacyTopicEntries } from "../../src/content/topic-entries-legacy";

const now = new Date("2026-12-01T23:59:00Z");
const origin = "https://sulglobalenergia.com.br";

function authorizedFixtures(count = 10) {
  const proofs = new Map<string, RegistryProof>();
  const entries = proposals.slice(0, count).map((p) => {
    const entry = topicEntrySchema.parse(p.entry),
      approval = syntheticApproval(entry, p.evidence);
    const approved = approvedEntry(entry, p.evidence, approval, now);
    proofs.set(topicEntryKey(entry.termId, entry.locale), {
      entry: approved,
      evidence: p.evidence,
      approval,
    });
    return approved;
  });
  return { entries: [...topicEntries.filter((e) => e.locale === "pt-BR"), ...entries], proofs };
}

test("aprovação oficial individual permite acréscimos EN/ES sem novo limite total", () => {
  // Synthetic future revision only: no real content or decision is written.
  const f = fixture();
  const entry = topicEntrySchema.parse({ ...f.entry, locale: "en" });
  const evidence = { ...f.evidence, contentSha256: revision(entry) };
  const approval = {
    ...f.approval,
    slug: topicEntryKey(entry.termId, entry.locale),
    contentSha256: revision(entry),
    evidenceSha256: digest(evidence),
  };
  const approved = approvedEntry(entry, evidence, approval, now);
  const entries = [...topicEntries.filter((e) => e.locale === "pt-BR"), approved];
  const proofs = new Map([[approval.slug, { entry: approved, evidence, approval }]]);
  assertPreservedRegistry(entries, proofs, now);
  const topic = discoveryTopics("en").find((t) => t.term.id === entry.termId)!;
  const before = taxonomyHead(topic, true, undefined, []),
    after = taxonomyHead(topic, true, undefined, entries);
  assertAuthorizedTopicHead(topic, before, after, entries, proofs, now);
  expect(after.meta).toContainEqual({ name: "robots", content: "noindex, follow" });
  expect(() => assertPreservedRegistry(entries, new Map(), now)).toThrow();
});

for (let count = 0; count <= 10; count++) {
  test(`registro e SEO aceitam acumulação sequencial de ${count}/10 revisões autorizadas`, () =>
    temporary(async (root) => {
      const f = authorizedFixtures(count);
      // Copy immutable PT provenance into the temporary registry; no original is ever changed.
      for (const slug of ["centros-de-dados", "redes-eletricas"]) {
        const p = paths(slug);
        for (const file of [p.entry, p.evidence, p.approval])
          await writeJson(root, file, await readJson(process.cwd(), file));
      }
      for (const [key, proof] of f.proofs) {
        const p = paths(key);
        await writeJson(root, p.entry, proof.entry);
        await writeJson(root, p.evidence, proof.evidence);
        await writeJson(root, p.approval, proof.approval);
      }
      const managed = await generateManaged(root, false, now);
      await generateManaged(root, true, now);
      const entries = [...legacyTopicEntries, ...managed],
        proofs = await loadRegistryProofs(entries, root);
      assertPreservedRegistry(entries, proofs, now);
      expect(entries.filter((e) => e.locale !== "pt-BR")).toHaveLength(count);
      assertTagSitemap(generateSitemap(getPublishedArticles()));
      const pt = entries.filter((e) => e.locale === "pt-BR");
      for (const locale of ["en", "es"] as const) {
        const topics = discoveryTopics(locale).filter(
          (t) => t.term.kind === "tag" && t.articles.length,
        );
        expect(topics).toHaveLength(107);
        expect(topics.filter((t) => t.indexable)).toHaveLength(39);
        for (const topic of topics)
          assertAuthorizedTopicHead(
            topic,
            taxonomyHead(topic, true, undefined, pt),
            taxonomyHead(topic, true, undefined, entries),
            entries,
            proofs,
            now,
          );
      }
      for (const entry of entries.filter((e) => e.locale !== "pt-BR")) {
        const topic = discoveryTopics(entry.locale as "en" | "es").find(
          (t) => t.term.id === entry.termId,
        )!;
        const html = await renderPage(topic, entry);
        expect(getTopicEntry(topic.slug, entry.locale, entries)).toEqual(entry);
        expect(html).toContain(entry.definition.paragraphs[0].replaceAll("&", "&amp;"));
        expect((html.match(/id="fonte-/g) ?? []).length).toBe(entry.sources.length);
        for (const article of topic.articles) expect(html).toContain(article.canonicalUrl!);
      }
    }));
}

test("preservação rejeita remoção, duplicação e alterações de cada um dos sete PT", () => {
  const f = authorizedFixtures();
  expect(() =>
    assertPreservedRegistry(
      [...f.entries, { ...f.entries[0], termId: "tag:eficiencia-energetica" }],
      f.proofs,
      now,
    ),
  ).toThrow();
  for (const entry of f.entries.filter((e) => e.locale === "pt-BR")) {
    expect(() =>
      assertPreservedRegistry(
        f.entries.filter((e) => e !== entry),
        f.proofs,
        now,
      ),
    ).toThrow();
    expect(() => assertPreservedRegistry([...f.entries, entry], f.proofs, now)).toThrow();
    for (const changed of [
      {
        ...entry,
        definition: {
          ...entry.definition,
          paragraphs: [entry.definition.paragraphs[0] + " ALTERADO."],
        },
      },
      {
        ...entry,
        sources: entry.sources.map((s, i) =>
          i ? s : { ...s, url: "https://example.org/changed" },
        ),
      },
      { ...entry, editorialReviewedAt: "2026-12-01" },
    ]) {
      // A date already equal to the proposed value is not a mutation.
      if (digest(changed) === digest(entry)) continue;
      expect(() =>
        assertPreservedRegistry(
          f.entries.map((e) => (e === entry ? changed : e)),
          f.proofs,
          now,
        ),
      ).toThrow();
    }
  }
});

test("internacionais exigem revisão autorizada, identidade única e prova individual válida", () => {
  const f = authorizedFixtures(),
    entry = f.entries.find((e) => e.locale === "en")!,
    key = topicEntryKey(entry.termId, entry.locale);
  expect(() => assertPreservedRegistry([...f.entries, entry], f.proofs, now)).toThrow();
  expect(() => assertPreservedRegistry(f.entries, new Map(), now)).toThrow();
  for (const mutate of [
    (p: RegistryProof) => ({ ...p, approval: null }),
    (p: RegistryProof) => ({
      ...p,
      entry: { ...entry, status: "prototype", editorialReviewedAt: null },
    }),
    (p: RegistryProof) => ({
      ...p,
      evidence: {
        ...proposals[0].evidence,
        sources: proposals[0].evidence.sources.map((s, i) =>
          i ? s : { ...s, evidence: s.evidence + " ALTERADO" },
        ),
      },
    }),
    (p: RegistryProof) => ({
      ...p,
      approval: { ...syntheticApproval(entry, p.evidence), slug: "es--redes-eletricas" },
    }),
  ]) {
    const proofs = new Map(f.proofs);
    proofs.set(key, mutate(proofs.get(key)!));
    expect(() => assertPreservedRegistry(f.entries, proofs, now)).toThrow();
  }
  for (const changed of [
    { ...entry, status: "prototype" as const, editorialReviewedAt: null },
    { ...entry, termId: "tag:centros-de-dados" },
    {
      ...entry,
      definition: {
        ...entry.definition,
        paragraphs: [entry.definition.paragraphs[0] + " Changed."],
      },
    },
    { ...entry, editorialReviewedAt: "2026-12-02" },
  ])
    expect(() =>
      assertPreservedRegistry(
        f.entries.map((e) => (e === entry ? changed : e)),
        f.proofs,
        now,
      ),
    ).toThrow();
});

test("revisões do piloto não podem trocar texto ou evidência mesmo com hashes recalculados", () => {
  const original = proposals[0];
  for (const field of ["content", "evidence"]) {
    const f = authorizedFixtures(),
      source = topicEntrySchema.parse(original.entry);
    const changed =
      field === "content"
        ? {
            ...source,
            definition: {
              ...source.definition,
              paragraphs: [source.definition.paragraphs[0] + " Changed."],
            },
          }
        : source;
    const evidence = {
      ...original.evidence,
      contentSha256: revision(changed),
      sources: original.evidence.sources.map((s, i) =>
        field === "evidence" && i === 0 ? { ...s, evidence: s.evidence + " Changed." } : s,
      ),
    };
    const approval = syntheticApproval(changed, evidence);
    const approved = approvedEntry(changed, evidence, approval, now);
    const key = topicEntryKey(approved.termId, approved.locale);
    f.proofs.set(key, { entry: approved, evidence, approval });
    expect(() =>
      assertPreservedRegistry(
        f.entries.map((e) => (topicEntryKey(e.termId, e.locale) === key ? approved : e)),
        f.proofs,
        now,
      ),
    ).toThrow();
  }
});

test("SEO rejeita qualquer mudança fora dos seis campos editoriais exatos autorizados", () => {
  const f = authorizedFixtures(),
    pt = f.entries.filter((e) => e.locale === "pt-BR");
  for (const locale of ["en", "es"] as const) {
    const topic = discoveryTopics(locale).find((t) => t.term.id === "tag:redes-eletricas")!;
    const before = taxonomyHead(topic, true, undefined, pt),
      after = taxonomyHead(topic, true, undefined, f.entries);
    assertAuthorizedTopicHead(topic, before, after, f.entries, f.proofs, now);
    const mutateMeta = (key: string, value: string) => ({
      ...after,
      meta: after.meta.map((m) =>
        ("name" in m && m.name === key) || ("property" in m && m.property === key)
          ? { ...m, content: value }
          : m,
      ),
    });
    const variants = [
      {
        ...after,
        links: after.links?.map((l) =>
          l.rel === "canonical" ? { ...l, href: "https://example.org/duplicate" } : l,
        ),
      },
      {
        ...after,
        links: [
          ...(after.links ?? []),
          { rel: "alternate", hrefLang: "fr", href: "https://example.org/fr" },
        ],
      },
      mutateMeta("robots", "noindex, follow"),
      mutateMeta("og:url", "https://example.org/changed"),
      mutateMeta("og:locale", "fr_FR"),
      mutateMeta("description", "Unauthorized summary"),
      mutateMeta("og:description", "Unauthorized social copy"),
      mutateMeta("twitter:title", "Unauthorized title"),
      { ...after, meta: [...after.meta, { name: "unexpected", content: "injected" }] },
      { ...after, scripts: [] },
      {
        ...after,
        meta: after.meta.map((m) => ("title" in m ? { ...m, title: "Unauthorized title" } : m)),
      },
    ];
    for (const changed of variants)
      expect(() =>
        assertAuthorizedTopicHead(topic, before, changed, f.entries, f.proofs, now),
      ).toThrow();
    expect(() =>
      assertAuthorizedTopicHead(topic, before, after, f.entries, new Map(), now),
    ).toThrow();
    const other = discoveryTopics(locale).find((t) => t.term.id === "tag:cobre")!;
    const untouched = taxonomyHead(other, true, undefined, pt);
    expect(() =>
      assertAuthorizedTopicHead(
        other,
        untouched,
        { ...untouched, meta: [{ title: "Not authorized" }] },
        f.entries,
        f.proofs,
        now,
      ),
    ).toThrow();
    assertAuthorizedTopicHead(
      topic,
      taxonomyHead(topic, false, undefined, pt),
      taxonomyHead(topic, false, undefined, f.entries),
      f.entries,
      f.proofs,
      now,
    );
  }
});

for (const locale of ["en", "es"] as const) {
  test(`duas interações e gates sequenciais reutilizados em ${locale}, sem rede`, () =>
    temporary(async (root) => {
      const proposal = proposals.find((p) => p.entry.locale === locale)!;
      const entry = topicEntrySchema.parse(proposal.entry),
        key = topicEntryKey(entry.termId, locale);
      const f = fixture(),
        steps: string[] = [];
      const pr = { ...f.pr, files: allowedFiles(key).map((path) => ({ path })) };
      const decision = {
        ...decisionTemplate(key, revision(entry), digest(proposal.evidence)),
        branch: pr.headRefName,
        declaredBy: "SYNTHETIC TEST ONLY",
        declaration: f.approval.declaration,
        authorizedAt: "2026-12-01T12:00:00Z",
        validUntil: "2026-12-02T12:00:00Z",
      };
      await writeJson(root, paths(key).entry, entry);
      await writeJson(root, paths(key).evidence, proposal.evidence);
      const snapshot = {
        deployment: "synthetic",
        percentage: 100,
        version: {
          id: f.authorization.productionVersion,
          annotations: { "workers/message": "Synthetic " + f.authorization.productionCommit },
          resources: {
            bindings: [],
            script_runtime: { compatibility_date: "2026-09-24", compatibility_flags: [] },
          },
        },
      };
      await publishApproved(root, key, decision, {
        now: () => now,
        runner: async (_root, args) => {
          if (args[1] === "remote")
            return "https://github.com/olavoli/sul-global-energiaesustentabilidade.git";
          if (args[1] === "branch") return decision.branch;
          if (args[1] === "rev-parse") return f.authorization.productionCommit;
          if (args[1] === "diff") return paths(key).entry;
          return "";
        },
        readSnapshot: async () => snapshot,
        prepare: async () => {
          steps.push("prepare-pr-ci");
          return {
            prNumber: pr.number,
            sha: pr.headRefOid,
            scopeSha256: "f".repeat(64),
            url: "https://example.org/synthetic",
          };
        },
        readPR: async () => pr,
        execute: async (_root, slug, authorization) =>
          runRelease(
            { slug, contentHash: revision(entry), authorization, history: [] },
            {
              now: () => now,
              pr: async () => pr,
              record: async () => {},
              run: async (step) => {
                steps.push(step);
                if (step === "merge") {
                  pr.state = "MERGED";
                  pr.mergeCommit = { oid: "b".repeat(40) };
                  return "b".repeat(40);
                }
                return step === "build" ? "f".repeat(64) : "synthetic-success";
              },
            },
          ),
      });
      expect(steps).toEqual([
        "prepare-pr-ci",
        "preflight",
        "snapshot",
        "merge",
        "post-merge-ci",
        "checkout",
        "install",
        "build",
        "check",
        "dry-run",
        "deploy",
        "smoke",
        "public",
      ]);
      expect((await inspect(root, key, now)).state).toBe("approved");
      expect(
        (await inspect(root, topicEntryKey(entry.termId, locale === "en" ? "es" : "en"), now))
          .state,
      ).toBe("prototype-incomplete");
    }));
}
async function renderPage(
  topic: Parameters<typeof TaxonomyPage>[0]["topic"],
  entry: Parameters<typeof TaxonomyPage>[0]["entry"],
) {
  const routeTree = createRootRoute({
    component: () => <TaxonomyPage topic={topic} entry={entry} />,
  });
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return renderToStaticMarkup(<RouterProvider router={router} />);
}
async function temporary(fn: (root: string) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "sg-international-"));
  try {
    await fn(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
// Decisions exist only inside temporary tests; never write them to real editorial dossiers.
function syntheticApproval(entry: ReturnType<typeof topicEntrySchema.parse>, evidence: unknown) {
  return {
    decision: "approve-editorial-content",
    slug: topicEntryKey(entry.termId, entry.locale),
    contentSha256: revision(entry),
    evidenceSha256: digest(evidence),
    reviewedAt: "2026-12-01",
    declaredBy: "SYNTHETIC TEST ONLY",
    declaration: "SIMULAÇÃO EXCLUSIVA DE TESTE; não representa aprovação humana.",
  };
}
for (const proposal of proposals) {
  test(`schema, evidências, aprovação por idioma e renderização: ${proposal.key}`, async () => {
    const entry = topicEntrySchema.parse(proposal.entry),
      key = topicEntryKey(entry.termId, entry.locale);
    expect(revision(entry)).toBe(proposal.contentSha256);
    expect(digest(proposal.evidence)).toBe(proposal.evidenceSha256);
    expect(sourceBlockers(entry, proposal.evidence, now)).toEqual([]);
    expect(entry.status).toBe("prototype");
    expect(entry.editorialReviewedAt).toBeNull();
    expect(() => approvedEntry(entry, proposal.evidence, undefined, now)).toThrow();
    const approval = syntheticApproval(entry, proposal.evidence);
    const approved = approvedEntry(entry, proposal.evidence, approval, now);
    expect(() =>
      approvedEntry(
        { ...entry, locale: entry.locale === "en" ? "es" : "en" },
        proposal.evidence,
        approval,
        now,
      ),
    ).toThrow();
    expect(() =>
      approvedEntry(
        {
          ...entry,
          definition: {
            ...entry.definition,
            paragraphs: [entry.definition.paragraphs[0] + " Changed."],
          },
        },
        proposal.evidence,
        approval,
        now,
      ),
    ).toThrow();
    const term = taxonomyCatalog.find((t) => t.id === entry.termId)!;
    expect(getTopicEntry(term.editions[entry.locale].slug, entry.locale, [entry])).toBeUndefined();
    expect(getTopicEntry(term.editions[entry.locale].slug, entry.locale, [approved])).toEqual(
      approved,
    );
    expect(getTopicEntry(term.editions[entry.locale].slug, "pt-BR", [approved])).toBeUndefined();
    const topic = discoveryTopics(entry.locale as "en" | "es").find(
      (t) => t.term.id === entry.termId,
    )!;
    const html = await renderPage(topic, approved);
    expect(html).toContain(entry.definition.paragraphs[0].replaceAll("&", "&amp;"));
    expect(html).toContain(entry.locale === "en" ? "Related articles" : "Artículos relacionados");
    expect(html).not.toContain("Neste verbete");
    expect(html).not.toContain("Revisão editorial");
    expect((html.match(/id="fonte-/g) ?? []).length).toBe(entry.sources.length);
    expect(topic.articles.every((a) => a.fullTextLocale === "pt-BR")).toBe(true);
    for (const a of topic.articles) expect(html).toContain(a.canonicalUrl!);
    const head = taxonomyHead(topic, true);
    expect(head.links?.find((l) => l.rel === "canonical")?.href).toEndWith(topic.path);
    expect(head.meta).toContainEqual({ name: "robots", content: "index, follow" });
    expect(taxonomyHead(topic, false).meta).toContainEqual({
      name: "robots",
      content: "noindex, nofollow",
    });
    expect(workflowTopic(key)?.path).toBe(topic.path);
    await temporary(async (root) => {
      await writeJson(root, paths(key).entry, approved);
      await writeJson(root, paths(key).evidence, proposal.evidence);
      await writeJson(root, paths(key).approval, approval);
      expect((await inspect(root, key, now)).blockers).toEqual([]);
      expect(await generateManaged(root, false, now)).toEqual([approved]);
      await generateManaged(root, true, now);
    });
  });
}

test("sete verbetes, hashes publicados e política das 107 tags preservados", async () => {
  assertPreservedRegistry(topicEntries, await loadRegistryProofs(topicEntries));
  expect(digest(topicEntries.filter((e) => e.locale === "pt-BR"))).toBe(
    "1a47692d166f7b82e4ffbe01b22d053d3957608677222f1357c330e048856648",
  );
  const topics = getPublishedTagTopics();
  expect(topics).toHaveLength(107);
  expect(topics.filter((t) => t.indexable)).toHaveLength(40);
  for (const locale of ["en", "es"] as const) {
    const topics = discoveryTopics(locale).filter(
      (t) => t.term.kind === "tag" && t.articles.length,
    );
    expect(topics).toHaveLength(107);
    expect(topics.filter((t) => t.indexable)).toHaveLength(39);
    for (const t of topics)
      expect(getTopicEntry(t.slug, locale)).toEqual(
        topicEntries.find((e) => e.termId === t.term.id && e.locale === locale),
      );
  }
});

test("metadados simulados das 107 tags mantêm robots, canonical e hreflang em EN/ES", () => {
  const entries = proposals.map((p) => {
    const entry = topicEntrySchema.parse(p.entry);
    return approvedEntry(entry, p.evidence, syntheticApproval(entry, p.evidence), now);
  });
  for (const locale of ["en", "es"] as const) {
    for (const topic of discoveryTopics(locale).filter(
      (t) => t.term.kind === "tag" && t.articles.length,
    )) {
      const before = taxonomyHead(topic, true, undefined, []);
      const after = taxonomyHead(topic, true, undefined, entries);
      expect(after.links).toEqual(before.links);
      expect(after.meta.find((m) => "name" in m && m.name === "robots")).toEqual(
        before.meta.find((m) => "name" in m && m.name === "robots"),
      );
      const entry = entries.find((e) => e.termId === topic.term.id && e.locale === locale);
      if (!entry) expect(after).toEqual(before);
      else {
        expect(after.meta).toContainEqual({ title: `${entry.title} — Sul Global` });
        expect(after.meta).toContainEqual({
          name: "description",
          content: entry.definition.paragraphs[0],
        });
        expect(after.meta).toContainEqual({
          property: "og:description",
          content: entry.definition.paragraphs[0],
        });
      }
    }
  }
});

test("CLI existente isola caminhos, scaffold e estado por locale, sem sobrescrever PT", () =>
  temporary(async (root) => {
    await main(["prepare", "--slug", "redes-eletricas", "--locale", "en", "--create"], root);
    const raw = JSON.parse(await readFile(join(root, paths("en--redes-eletricas").entry), "utf8"));
    expect(raw.locale).toBe("en");
    expect(raw.title).toBe("Power grids");
    expect((await inspect(root, "redes-eletricas")).state).toBe("prototype-incomplete");
    await expect(
      main(["prepare", "--slug", "redes-eletricas", "--locale", "fr"], root),
    ).rejects.toThrow();
    await expect(
      main(["prepare", "--slug", "en--redes-eletricas", "--locale", "es"], root),
    ).rejects.toThrow();
    expect(() => topicEntryIdentity("fr--redes-eletricas")).toThrow();
    expect(paths("en--redes-eletricas")).not.toEqual(paths("es--redes-eletricas"));
  }));

test("verificação pública localizada mantém texto, fontes, canonical e sitemap; falha se divergir", () =>
  temporary(async (root) => {
    const proposal = proposals[0],
      entry = topicEntrySchema.parse(proposal.entry);
    const key = topicEntryKey(entry.termId, entry.locale),
      approval = syntheticApproval(entry, proposal.evidence);
    const approved = approvedEntry(entry, proposal.evidence, approval, now);
    await writeJson(root, paths(key).entry, approved);
    await writeJson(root, paths(key).evidence, proposal.evidence);
    await writeJson(root, paths(key).approval, approval);
    const topic = discoveryTopics("en").find((t) => t.term.id === entry.termId)!;
    const head = taxonomyHead(topic, true);
    const meta = renderToStaticMarkup(
      <>
        {head.meta.map((m, i) =>
          "property" in m ? (
            <meta
              key={i}
              property={m.property}
              content={m.content.replaceAll("http://localhost:8080", origin)}
            />
          ) : null,
        )}
      </>,
    );
    const html = `${meta}<meta name="robots" content="index, follow"><link rel="canonical" href="${origin}${topic.path}">${await renderPage(topic, approved)}`;
    const xml = [
      ...getPublishedTagTopics()
        .filter((t) => t.indexable)
        .map((t) => `/tag/${t.slug}`),
      ...["en", "es"].flatMap((l) =>
        discoveryTopics(l as "en" | "es")
          .filter((t) => t.indexable && t.term.kind === "tag")
          .map((t) => t.path),
      ),
    ]
      .map((p) => `<loc>${origin}${p}</loc>`)
      .join("");
    expect(
      (
        await verifyPublic(
          root,
          key,
          async (url) => new Response(String(url).endsWith("sitemap.xml") ? xml : html),
        )
      ).status,
    ).toBe(200);
    await expect(
      verifyPublic(
        root,
        key,
        async (url) =>
          new Response(
            String(url).endsWith("sitemap.xml")
              ? xml
              : html.replace(entry.definition.paragraphs[0], "DIVERGENTE"),
          ),
      ),
    ).rejects.toThrow();
    expect(
      JSON.parse(await readFile(join(root, `.wrangler/verbetes/${key}/public.json`), "utf8"))
        .canonical,
    ).toBe(origin + topic.path);
  }));

test("sitemap rejeita remoções, duplicações, noindex, URLs alteradas e páginas sem conteúdo", () => {
  const xml = generateSitemap(getPublishedArticles());
  assertTagSitemap(xml);
  const first = getPublishedTagTopics().find((t) => t.indexable)!;
  const match = xml.match(new RegExp(`<loc>[^<]+/tag/${first.slug}</loc>`))![0];
  for (const changed of [
    xml.replace(match, ""),
    xml.replace("</urlset>", match + "</urlset>"),
    xml.replace("</urlset>", "<loc>https://sulglobalenergia.com.br/tag/agricultura</loc></urlset>"),
    xml.replace("/en/tag/power-grids", "/en/tag/duplicate-grid"),
    xml.replace(
      "</urlset>",
      "<loc>https://sulglobalenergia.com.br/en/tema/invalid-route</loc></urlset>",
    ),
    xml.replace(
      "</urlset>",
      "<loc>https://sulglobalenergia.com.br/es/tema/unapproved-blank</loc></urlset>",
    ),
  ])
    expect(() => assertTagSitemap(changed)).toThrow();
});
