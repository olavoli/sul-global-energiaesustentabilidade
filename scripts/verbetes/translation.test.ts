import { test, expect } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixture } from "./fixtures";
import { approvedEntry, revision, digest } from "./model";
import { paths, writeJson, readJson, inspect } from "./store";
import {
  prepareTranslations,
  translationSegments,
  translatedPrototype,
  assertTranslationOrigin,
} from "./translation";
import { freeSegments } from "../i18n-operations/segments-free";
import { loadBook, append } from "../i18n-operations/ledger";
import { fingerprint } from "../i18n-operations/policy";
import type { FreeSnapshot } from "../i18n-operations/free-policy";
import type { Transport } from "../i18n-real-pilot/adapters";
import { runRelease } from "./release";
import { main } from "../verbete-operations";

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
        response: {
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

test("PT approval produces sequential EN/ES prototypes, linked evidence, no automatic approval or overwrites", () =>
  temporary(async (root, f) => {
    const mock = fake(),
      result = await prepareTranslations(root, f.approval.slug, opts(mock.transport));
    expect(mock.count()).toBe(2);
    expect(result.publication).toBe(false);
    for (const locale of ["en", "es"]) {
      const key = locale + "--" + f.approval.slug,
        p = paths(key);
      const entry = (await readJson(root, p.entry)) as typeof f.entry;
      expect(entry.status).toBe("prototype");
      expect(entry.editorialReviewedAt).toBeNull();
      expect(entry.sources).toEqual(f.entry.sources);
      const evidence = (await readJson(root, p.evidence)) as typeof f.evidence & {
        translationOrigin: { contentSha256: string };
      };
      expect(evidence.translationOrigin.contentSha256).toBe(revision(f.entry));
      await expect(readJson(root, p.approval)).rejects.toThrow();
      expect((await inspect(root, key)).next).toContain("declaração humana");
    }
    await prepareTranslations(root, f.approval.slug, opts(mock.transport));
    expect(mock.count()).toBe(2);
    expect(
      (await loadBook(join(root, "i18n/storage"))).events.filter(
        (e) => e.kind === "free-quota-reserve",
      ),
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
      if (++calls === 2) throw Error("simulated ES outage");
      return ok.transport(...args);
    };
    await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow();
    expect(
      ((await readJson(root, paths("en--" + f.approval.slug).entry)) as typeof f.entry).status,
    ).toBe("prototype");
    await expect(prepareTranslations(root, f.approval.slug, opts(transport))).rejects.toThrow(
      "reconcile-before-retry",
    );
    expect(calls).toBe(2);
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
      const approval = {
        ...f.approval,
        slug: key,
        contentSha256: revision(entry),
        evidenceSha256: digest(ev),
      };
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
