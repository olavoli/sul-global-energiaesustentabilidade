import { test, expect } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixture } from "./fixtures";
import { approvedEntry, revision, digest, automaticValidationSchema } from "./model";
import { paths, writeJson, readJson, inspect } from "./store";
import {
  prepareTranslations,
  translationSegments,
  translatedPrototype,
  assertTranslationOrigin,
  verifyDerivedTranslation,
} from "./translation";
import { freeSegments } from "../i18n-operations/segments-free";
import { loadBook, append } from "../i18n-operations/ledger";
import { fingerprint } from "../i18n-operations/policy";
import type { FreeSnapshot } from "../i18n-operations/free-policy";
import type { Transport } from "../i18n-real-pilot/adapters";
import { runRelease } from "./release";
import { main } from "../verbete-operations";
import { decisionTemplate, publishApproved } from "./publication";
import { allowedFiles } from "./commands";
import { generateManaged } from "./store";
import { topicEntryReviewText } from "../../src/content/topic-entry-copy";
import { getTopicEntry } from "../../src/content/topic-entries";
import { taxonomyHead } from "../../src/lib/taxonomy-seo";
import { discoveryTopics } from "../../src/content/discovery";

const credentials = { account: "a".repeat(32), token: "SYNTHETIC" };
const quota = (): FreeSnapshot => ({
  accountHash: fingerprint(credentials.account),
  day: new Date().toISOString().slice(0, 10),
  asOf: new Date().toISOString(),
  plan: "workers-free",
  planEvidence: "SYNTHETIC FREE PLAN FOR OFFLINE TEST",
  allConsumersCovered: true,
  authoritativeUpperBound: true,
  usageUpperNeurons: 0,
  unobservedUpperNeurons: 0,
});
async function temporary(fn: (root: string, f: ReturnType<typeof fixture>) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "sg-topic-translation-")),
    f = fixture();
  const previous = process.env.I18N_EXECUTION_MODE;
  process.env.I18N_EXECUTION_MODE = "free-only";
  try {
    await writeJson(
      root,
      paths(f.approval.slug).entry,
      approvedEntry(f.entry, f.evidence, f.approval, new Date()),
    );
    await writeJson(root, paths(f.approval.slug).evidence, f.evidence);
    await writeJson(root, paths(f.approval.slug).approval, f.approval);
    await fn(root, f);
  } finally {
    if (previous === undefined) delete process.env.I18N_EXECUTION_MODE;
    else process.env.I18N_EXECUTION_MODE = previous;
    await rm(root, { recursive: true, force: true });
  }
}
function fake(override?: () => Response) {
  let calls = 0;
  const transport: Transport = async (_url, init) => {
    calls++;
    if (override) return override();
    const body = JSON.parse(String(init.body));
    const leaves = JSON.parse(body.messages[1].content) as { id: string; text: string }[];
    return Response.json({
      success: true,
      result: {
        response: body.messages[0].content.includes("do not translate or rewrite")
          ? {
              findings: leaves.map((s) => ({
                id: s.id,
                outcome: "equivalent",
                rationale: "SYNTHETIC language and meaning assessment only.",
                resolvedSignals: [],
              })),
            }
          : {
              translations: leaves.map((s) => ({
                id: s.id,
                text: "SYNTHETIC translated fixture: " + s.text,
              })),
            },
        usage: { prompt_tokens: 50, completion_tokens: 50, neurons: 1 },
      },
    });
  };
  return { transport, count: () => calls };
}
const opts = (transport: Transport) => ({
  credentials,
  freeQuota: { read: async () => quota() },
  transport,
  persist: async () => {},
});

test("PT approval produces derived EN/ES validations without fictitious human approval", () =>
  temporary(async (root, f) => {
    const mock = fake(),
      result = await prepareTranslations(root, f.approval.slug, opts(mock.transport));
    expect(mock.count()).toBe(4);
    expect(result.publication).toBe(false);
    for (const locale of ["en", "es"]) {
      const key = locale + "--" + f.approval.slug,
        p = paths(key);
      const entry = (await readJson(root, p.entry)) as typeof f.entry;
      expect(entry.status).toBe("validated-translation");
      expect(entry.editorialReviewedAt).toBeNull();
      expect(entry.sources).toEqual(f.entry.sources);
      const evidence = (await readJson(root, p.evidence)) as typeof f.evidence & {
        translationOrigin: { contentSha256: string };
      };
      expect(evidence.translationOrigin.contentSha256).toBe(revision(f.entry));
      const record = automaticValidationSchema.parse(await readJson(root, p.approval));
      expect(record.humanReview).toBe(false);
      expect(record.certification).toBe(false);
      expect("declaredBy" in record).toBe(false);
      expect((await inspect(root, key)).next).toContain("exigir CI");
    }
    await prepareTranslations(root, f.approval.slug, opts(mock.transport));
    expect(mock.count()).toBe(4);
    expect(
      (await loadBook(join(root, "i18n/storage"))).events.filter(
        (e) => e.kind === "free-quota-reserve",
      ),
    ).toHaveLength(4);
    expect(
      (await generateManaged(root)).filter((e) => e.status === "validated-translation"),
    ).toHaveLength(2);
  }));
test("pending PT cannot dispatch", () =>
  temporary(async (root, f) => {
    await writeJson(root, paths(f.approval.slug).entry, f.entry);
    const mock = fake();
    await expect(prepareTranslations(root, f.approval.slug, opts(mock.transport))).rejects.toThrow(
      "not-approved",
    );
    expect(mock.count()).toBe(0);
  }));

test("existing prepare CLI exposes offline translation plan without writes or inferred approval", () =>
  temporary(async (root, f) => {
    const result = await main(["prepare", "--slug", f.approval.slug, "--translations"], root);
    expect(result).toMatchObject({
      publication: false,
      results: [
        { key: "en--" + f.approval.slug, state: "offline-plan" },
        { key: "es--" + f.approval.slug, state: "offline-plan" },
      ],
    });
    await expect(readJson(root, paths("en--" + f.approval.slug).entry)).rejects.toThrow();
    await expect(
      main(["prepare", "--slug", f.approval.slug, "--execute-free"], root),
    ).rejects.toThrow("exige --translations");
  }));
test("approved pilot is preserved even without public entries", () =>
  temporary(async (root, f) => {
    await writeJson(root, "docs/editorial/piloto-tags-internacionais/revisoes-e-evidencias.json", [
      { workflowKey: "en--" + f.approval.slug },
      { workflowKey: "es--" + f.approval.slug },
    ]);
    const mock = fake();
    await prepareTranslations(root, f.approval.slug, opts(mock.transport));
    expect(mock.count()).toBe(0);
  }));
test("changed original invalidates translated approval and generation", () =>
  temporary(async (root, f) => {
    const mock = fake();
    await prepareTranslations(root, f.approval.slug, opts(mock.transport));
    const key = "en--" + f.approval.slug,
      evidence = await readJson(root, paths(key).evidence);
    const changed = { ...f.entry, title: "SYNTHETIC changed original" };
    const ev = { ...f.evidence, contentSha256: revision(changed) };
    const ap = { ...f.approval, contentSha256: revision(changed), evidenceSha256: digest(ev) };
    await writeJson(root, paths(f.approval.slug).entry, approvedEntry(changed, ev, ap, new Date()));
    await writeJson(root, paths(f.approval.slug).evidence, ev);
    await writeJson(root, paths(f.approval.slug).approval, ap);
    await expect(assertTranslationOrigin(root, key, evidence)).rejects.toThrow("source-changed");
    expect((await inspect(root, key)).blockers).toContain(
      "translation-source-changed-review-required",
    );
  }));
test("quota exhausted prevents all inference", () =>
  temporary(async (root, f) => {
    const mock = fake();
    await expect(
      prepareTranslations(root, f.approval.slug, {
        ...opts(mock.transport),
        freeQuota: { read: async () => ({ ...quota(), usageUpperNeurons: 10000 }) },
      }),
    ).rejects.toThrow("free-quota");
    expect(mock.count()).toBe(0);
  }));

test("shared financial per-source limit blocks before dispatch", () =>
  temporary(async (root, f) => {
    const dir = join(root, "i18n/storage");
    await append(dir, await loadBook(dir), "reserve", "synthetic-existing-exposure", {
      article: f.approval.slug,
      month: new Date().toISOString().slice(0, 7),
      pool: "regular",
      reserved: 150000000,
    });
    await append(dir, await loadBook(dir), "complete", "synthetic-existing-exposure", {
      checkpointHash: "synthetic-prior-completed-run",
    });
    const mock = fake();
    await expect(prepareTranslations(root, f.approval.slug, opts(mock.transport))).rejects.toThrow(
      "article-budget",
    );
    expect(mock.count()).toBe(0);
  }));

test("original changed during request prevents checkpoint and draft materialization", () =>
  temporary(async (root, f) => {
    const ok = fake();
    const transport: Transport = async (...args) => {
      await writeJson(root, paths(f.approval.slug).entry, {
        ...f.entry,
        title: "Changed during inference",
      });
      return ok.transport(...args);
    };
    await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow();
    await expect(readJson(root, paths("en--" + f.approval.slug).entry)).rejects.toThrow();
    expect(ok.count()).toBe(1);
  }));

test("paid activation cannot enable topic inference", () =>
  temporary(async (root, f) => {
    const old = process.env.I18N_OPERATIONS_ALLOW_PAID;
    process.env.I18N_OPERATIONS_ALLOW_PAID = "1";
    const mock = fake();
    try {
      await expect(
        prepareTranslations(root, f.approval.slug, opts(mock.transport)),
      ).rejects.toThrow("free-only-required");
      expect(mock.count()).toBe(0);
    } finally {
      if (old === undefined) delete process.env.I18N_OPERATIONS_ALLOW_PAID;
      else process.env.I18N_OPERATIONS_ALLOW_PAID = old;
    }
  }));
test("failed or uncertain dispatch is not repeated on resume", () =>
  temporary(async (root, f) => {
    const mock = fake(() => {
      throw Error("simulated network failure");
    });
    await expect(
      prepareTranslations(root, f.approval.slug, opts(mock.transport)),
    ).rejects.toThrow();
    await expect(prepareTranslations(root, f.approval.slug, opts(mock.transport))).rejects.toThrow(
      "reconcile-before-retry",
    );
    expect(mock.count()).toBe(1);
  }));
test("partial EN completion resumes only missing ES with no retry of uncertain ES", () =>
  temporary(async (root, f) => {
    const ok = fake();
    let calls = 0;
    const transport: Transport = async (...args) => {
      if (++calls === 3) throw Error("simulated ES outage");
      return ok.transport(...args);
    };
    await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow();
    expect(
      ((await readJson(root, paths("en--" + f.approval.slug).entry)) as typeof f.entry).status,
    ).toBe("validated-translation");
    await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow(
      "reconcile-before-retry",
    );
    expect(calls).toBe(3);
  }));
test("numbers, equations and units cannot change silently", () => {
  const f = fixture(),
    e = {
      ...f.entry,
      definition: {
        ...f.entry.definition,
        paragraphs: ["SYNTHETIC exemplo científico com 52 kWh e $E=mc^2$ para teste."],
      },
    };
  const mapped = Object.fromEntries(
    translationSegments(e).map((s) => [s.id, "Translated: " + s.text]),
  );
  expect(translatedPrototype(e, "en", mapped).sources).toEqual(e.sources);
  mapped["block-0-p-0"] = mapped["block-0-p-0"].replace("52", "53");
  expect(() => translatedPrototype(e, "en", mapped)).toThrow("scientific-divergence");
});
test("completed inference checkpoint resumes without new financial consumption", () =>
  temporary(async (root, f) => {
    const mock = fake(),
      input = {
        identity: f.approval.slug,
        revision: revision(f.entry),
        locale: "en" as const,
        segments: translationSegments(f.entry),
        assertCurrent: async () => {},
      };
    const a = await freeSegments(root, input, opts(mock.transport));
    const b = await freeSegments(root, input, opts(mock.transport));
    expect(a).toEqual(b);
    expect(mock.count()).toBe(1);
  }));
test("excess usage retains ledger exposure and prevents retry", () =>
  temporary(async (root, f) => {
    const mock = fake(() =>
      Response.json({
        success: true,
        result: {
          response: {},
          usage: { prompt_tokens: 1000000, completion_tokens: 1000000, neurons: 1 },
        },
      }),
    );
    await expect(prepareTranslations(root, f.approval.slug, opts(mock.transport))).rejects.toThrow(
      "usage-exceeds-reservation",
    );
    const book = await loadBook(join(root, "i18n/storage"));
    expect([...book.runs.values()][0].state).toBe("failed");
    expect([...book.runs.values()][0].calculated).toBeGreaterThan(0);
  }));
test("PT EN ES simulated publication uses existing approval and sequential release gates", () =>
  temporary(async (root, f) => {
    await prepareTranslations(root, f.approval.slug, opts(fake().transport));
    for (const key of [f.approval.slug, "en--" + f.approval.slug, "es--" + f.approval.slug]) {
      const p = paths(key),
        raw = await readJson(root, p.entry),
        ev = await readJson(root, p.evidence);
      const entry = raw as typeof f.entry;
      const approval =
        key === f.approval.slug
          ? {
              ...f.approval,
              slug: key,
              contentSha256: revision(entry),
              evidenceSha256: digest(ev),
            }
          : await readJson(root, p.approval);
      if (key !== f.approval.slug)
        expect(() => approvedEntry(entry, ev, f.approval, new Date())).toThrow();
      const approved = approvedEntry(entry, ev, approval, new Date());
      const steps: string[] = [];
      let merged = false;
      await runRelease(
        {
          slug: key,
          contentHash: revision(approved),
          history: [],
          authorization: {
            ...f.authorization,
            slug: key,
            contentSha256: revision(approved),
          },
        },
        {
          now: () => new Date("2026-11-30T12:00:00Z"),
          pr: async () =>
            merged ? { ...f.pr, state: "MERGED", mergeCommit: { oid: f.pr.headRefOid } } : f.pr,
          record: async () => {},
          run: async (step) => {
            steps.push(step);
            if (step === "merge") merged = true;
            return step === "merge"
              ? f.pr.headRefOid
              : step === "build"
                ? "a".repeat(64)
                : "simulated";
          },
        },
      );
      expect(steps.slice(-6)).toEqual(["build", "check", "dry-run", "deploy", "smoke", "public"]);
    }
  }));

for (const outcome of ["uncertain", "contradiction"] as const) {
  test(`automatic ${outcome} blocks, records the reason and cannot be retried into approval`, () =>
    temporary(async (root, f) => {
      const ok = fake();
      let calls = 0;
      const transport: Transport = async (...args) => {
        calls++;
        const response = await ok.transport(...args),
          json = await response.json();
        if (json.result.response.findings) json.result.response.findings[0].outcome = outcome;
        return Response.json(json);
      };
      await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow(
        "ambiguity-or-divergence",
      );
      expect(
        await readJson(root, `.wrangler/verbetes/en--${f.approval.slug}/translation-block.json`),
      ).toMatchObject({
        reason: "translation-ambiguity-or-divergence",
        humanReview: false,
        publicationAllowed: false,
      });
      await expect(readJson(root, paths("en--" + f.approval.slug).entry)).rejects.toThrow();
      await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow(
        "ambiguity-or-divergence",
      );
      expect(calls).toBe(2);
    }));
}

test("wrong target language is explicitly assessed and an uncertain language finding blocks", () =>
  temporary(async (root, f) => {
    const ok = fake();
    let checked = false;
    const transport: Transport = async (...args) => {
      const body = JSON.parse(String(args[1].body));
      const response = await ok.transport(...args),
        json = await response.json();
      if (json.result.response.findings) {
        expect(body.messages[0].content).toContain("Wrong or mixed language");
        checked = true;
        json.result.response.findings[0].outcome = "uncertain";
        json.result.response.findings[0].rationale = "SYNTHETIC wrong target language detected.";
      }
      return Response.json(json);
    };
    await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow(
      "ambiguity-or-divergence",
    );
    expect(checked).toBe(true);
  }));

test("derived publication reuses operational authorization without manufacturing human EN approval", () =>
  temporary(async (root, f) => {
    await prepareTranslations(root, f.approval.slug, opts(fake().transport));
    const key = "en--" + f.approval.slug,
      p = paths(key);
    const entry = (await readJson(root, p.entry)) as typeof f.entry,
      evidence = await readJson(root, p.evidence);
    const before = await readJson(root, p.approval),
      now = new Date();
    const decision = {
      ...decisionTemplate(key, revision(entry), digest(evidence), true),
      branch: "codex/synthetic",
      declaredBy: "SYNTHETIC operational authorization only",
      declaration:
        "SIMULATION: authorize publication; this is not human review of the translation.",
      authorizedAt: new Date(+now - 1000).toISOString(),
      validUntil: new Date(+now + 3600000).toISOString(),
    };
    const baseline = {
      deployment: "synthetic",
      percentage: 100,
      version: {
        id: f.authorization.productionVersion,
        annotations: { "workers/message": "SYNTHETIC " + f.authorization.productionCommit },
        resources: {
          bindings: [],
          script_runtime: { compatibility_date: "2026-09-24", compatibility_flags: [] },
        },
      },
    };
    let reachedRelease = false;
    await publishApproved(root, key, decision, {
      now: () => now,
      runner: async (_root, args) => {
        if (args[1] === "remote")
          return "https://github.com/olavoli/sul-global-energiaesustentabilidade";
        if (args[1] === "branch") return decision.branch;
        if (args[1] === "rev-parse") return f.authorization.productionCommit;
        if (args[1] === "diff") return p.entry;
        return "";
      },
      readSnapshot: async () => baseline,
      prepare: async () => ({
        prNumber: f.pr.number,
        sha: f.pr.headRefOid,
        scopeSha256: "a".repeat(64),
        url: "https://example.org/synthetic-pr",
      }),
      readPR: async () => ({
        ...f.pr,
        headRefName: decision.branch,
        files: allowedFiles(key).map((path) => ({ path })),
      }),
      execute: async () => {
        reachedRelease = true;
        return { simulated: true };
      },
    });
    expect(reachedRelease).toBe(true);
    expect(await readJson(root, p.approval)).toEqual(before);
    expect(((await readJson(root, p.entry)) as typeof f.entry).editorialReviewedAt).toBeNull();
    expect(topicEntryReviewText(entry)).toContain("no human review");
    const topic = discoveryTopics("en").find((t) => t.term.id === entry.termId)!;
    expect(getTopicEntry(topic.slug, "en", [entry])).toEqual(entry);
    const beforeHead = taxonomyHead(topic, true, undefined, []),
      afterHead = taxonomyHead(topic, true, undefined, [entry]);
    expect(afterHead.links).toEqual(beforeHead.links);
    expect(afterHead.meta.find((m) => "name" in m && m.name === "robots")).toEqual(
      beforeHead.meta.find((m) => "name" in m && m.name === "robots"),
    );
  }));

test("forged human review, altered findings, references, or missing validation cannot promote derived content", () =>
  temporary(async (root, f) => {
    await prepareTranslations(root, f.approval.slug, opts(fake().transport));
    const key = "en--" + f.approval.slug,
      p = paths(key),
      entry = (await readJson(root, p.entry)) as typeof f.entry;
    const evidence = await readJson(root, p.evidence),
      record = automaticValidationSchema.parse(await readJson(root, p.approval));
    expect(() =>
      approvedEntry(
        entry,
        evidence,
        {
          ...f.approval,
          slug: key,
          contentSha256: revision(entry),
          evidenceSha256: digest(evidence),
        },
        new Date(),
      ),
    ).toThrow("sem aprovação humana fictícia");
    expect(() => approvedEntry(entry, evidence, undefined, new Date())).toThrow();
    expect(() =>
      verifyDerivedTranslation(f.entry, entry, { ...record, findings: record.findings.slice(1) }),
    ).toThrow();
    expect(() =>
      verifyDerivedTranslation(
        f.entry,
        { ...entry, sources: [{ ...entry.sources[0], url: "https://example.org/changed" }] },
        record,
      ),
    ).toThrow();
    const bad = {
      ...record,
      findings: record.findings.map((v, i) => (i ? v : { ...v, targetQuote: "Forged quote" })),
    };
    expect(() => verifyDerivedTranslation(f.entry, entry, bad)).toThrow("ungrounded");
    expect(() => automaticValidationSchema.parse({ ...record, humanReview: true })).toThrow();
  }));
