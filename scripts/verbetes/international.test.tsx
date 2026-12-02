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
import { generateManaged, paths, writeJson, inspect } from "./store";
import { workflowTopic } from "./topic";
import { main } from "../verbete-operations";
import { verifyPublic } from "./verify-public";
import { fixture } from "./fixtures";
import { allowedFiles } from "./commands";
import { decisionTemplate, publishApproved } from "./publication";
import { runRelease } from "./release";

const now = new Date("2026-12-01T23:59:00Z");
const origin = "https://sulglobalenergia.com.br";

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

test("sete verbetes, hashes publicados e política das 107 tags preservados", () => {
  expect(topicEntries).toHaveLength(7);
  expect(digest(topicEntries)).toBe(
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
    for (const t of topics) expect(getTopicEntry(t.slug, locale)).toBeUndefined();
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
