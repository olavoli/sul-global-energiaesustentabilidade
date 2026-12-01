import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixture, fixtureNow } from "./fixtures";
import { allowedFiles, type snapshot } from "./commands";
import { paths, readJson, writeJson } from "./store";
import { decisionTemplate, publishApproved } from "./publication";
import { runRelease } from "./release";

async function setup() {
  const root = await mkdtemp(join(tmpdir(), "sg-two-interactions-")),
    f = fixture();
  const slug = f.approval.slug,
    p = paths(slug),
    calls: string[] = [];
  await writeJson(root, p.entry, f.entry);
  await writeJson(root, p.evidence, f.evidence);
  const decision = {
    ...decisionTemplate(slug, f.approval.contentSha256, f.approval.evidenceSha256),
    branch: f.pr.headRefName,
    declaredBy: "SYNTHETIC TEST ONLY",
    declaration: f.approval.declaration,
    authorizedAt: f.authorization.authorizedAt,
    validUntil: f.authorization.validUntil,
  };
  let clock = fixtureNow;
  const baseline = {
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
  } as Awaited<ReturnType<typeof snapshot>>;
  const pr = { ...f.pr, files: allowedFiles(slug).map((path) => ({ path })) };
  const ports = {
    now: () => clock,
    runner: async (_root: string, args: string[]) => {
      calls.push(args.slice(0, 3).join(" "));
      if (args[1] === "remote")
        return "https://github.com/olavoli/sul-global-energiaesustentabilidade.git";
      if (args[1] === "branch") return decision.branch;
      if (args[1] === "rev-parse") return f.authorization.productionCommit;
      if (args[1] === "diff") return p.entry;
      return "";
    },
    readSnapshot: async () => {
      calls.push("snapshot");
      return baseline;
    },
    prepare: async () => {
      calls.push("prepare");
      return {
        prNumber: pr.number,
        sha: pr.headRefOid,
        scopeSha256: f.authorization.scopeSha256,
        url: "https://example.org/synthetic-pr",
      };
    },
    readPR: async () => pr,
    execute: async (_root: string, _slug: string, auth: unknown): Promise<unknown> => {
      calls.push("execute");
      return { simulated: true, auth };
    },
  };
  return {
    root,
    f,
    slug,
    p,
    decision,
    ports,
    calls,
    pr,
    baseline,
    setClock: (value: Date) => {
      clock = value;
    },
    run: () => publishApproved(root, slug, decision, ports),
    cleanup: () => rm(root, { recursive: true, force: true }),
  };
}

test("decisão única aplica aprovação exata e deriva autorização sem renovar validade", async () => {
  const f = await setup();
  try {
    await f.run();
    const approved = (await readJson(f.root, f.p.entry)) as typeof f.f.entry;
    expect(approved.status).toBe("approved");
    expect(approved.editorialReviewedAt).toBe("2026-11-30");
    expect(approved.definition).toEqual(f.f.entry.definition);
    const auth = (await readJson(
      f.root,
      `.wrangler/verbetes/${f.slug}/authorization.json`,
    )) as typeof f.f.authorization;
    expect(auth.headSha).toBe(f.pr.headRefOid);
    expect(auth.validUntil).toBe(f.decision.validUntil);
    expect(auth.authorizedAt).toBe(f.decision.authorizedAt);
    expect(auth.productionCommit).toBe(f.f.authorization.productionCommit);
    expect(f.calls.filter((c) => c === "prepare" || c === "execute")).toEqual([
      "prepare",
      "execute",
    ]);
  } finally {
    await f.cleanup();
  }
});

for (const bad of [
  "absent",
  "content",
  "evidence",
  "source",
  "expired",
  "scope",
  "branch",
  "repository",
  "baseline",
  "pr-scope",
  "sha",
]) {
  test(`publicação bloqueada: ${bad}`, async () => {
    const f = await setup();
    try {
      if (bad === "content") f.decision.contentSha256 = "0".repeat(64);
      if (bad === "evidence") f.decision.evidenceSha256 = "0".repeat(64);
      if (bad === "source")
        await writeJson(f.root, f.p.evidence, {
          ...f.f.evidence,
          unresolvedBlockers: ["Fonte indisponível"],
        });
      if (bad === "expired") f.setClock(new Date(f.decision.validUntil));
      if (bad === "scope") f.decision.scope.push("src/unrelated.ts");
      if (bad === "branch") f.ports.runner = async () => "main";
      if (bad === "repository") f.ports.runner = async () => "https://github.com/wrong/repo";
      if (bad === "baseline")
        f.baseline.version.annotations!["workers/message"] = "Wrong " + "e".repeat(40);
      if (bad === "pr-scope") f.pr.files.push({ path: "src/unrelated.ts" });
      if (bad === "sha")
        f.ports.prepare = async () => ({
          prNumber: 999,
          sha: "b".repeat(40),
          scopeSha256: "0".repeat(64),
          url: "synthetic",
        });
      await expect(
        bad === "absent" ? publishApproved(f.root, f.slug, null, f.ports) : f.run(),
      ).rejects.toThrow();
      expect(f.calls).not.toContain("execute");
    } finally {
      await f.cleanup();
    }
  });
}

test("expiração durante PR bloqueia publicação, sem extensão automática", async () => {
  const f = await setup();
  try {
    const prepare = f.ports.prepare;
    f.ports.prepare = async () => {
      const pr = await prepare();
      f.setClock(new Date(f.decision.validUntil));
      return pr;
    };
    await expect(f.run()).rejects.toThrow("expirada");
    expect(f.calls).not.toContain("execute");
  } finally {
    await f.cleanup();
  }
});

test("retomada reutiliza autorização e journal; não refaz aprovação nem PR", async () => {
  const f = await setup();
  try {
    await f.run();
    const approval = await readJson(f.root, f.p.approval);
    f.ports.execute = async () => {
      throw Error("Deploy já tentado: reconciliar");
    };
    await expect(f.run()).rejects.toThrow("reconciliar");
    expect(f.calls.filter((c) => c === "prepare")).toHaveLength(1);
    expect(await readJson(f.root, f.p.approval)).toEqual(approval);
    f.decision.validUntil = "2026-12-01T14:00:00Z";
    await expect(f.run()).rejects.toThrow("Decisão já registrada difere");
  } finally {
    await f.cleanup();
  }
});

test("falha de validação/CI impede derivar autorização e acionar release", async () => {
  const f = await setup();
  try {
    f.ports.prepare = async () => {
      throw Error("CI ou build falhou");
    };
    await expect(f.run()).rejects.toThrow("CI ou build");
    expect(f.calls).not.toContain("execute");
    await expect(
      readJson(f.root, `.wrangler/verbetes/${f.slug}/authorization.json`),
    ).rejects.toThrow();
  } finally {
    await f.cleanup();
  }
});

for (const failBuild of [false, true]) {
  test(`declaração única usa sequência oficial simulada; falha de build=${failBuild}`, async () => {
    const f = await setup(),
      steps: string[] = [];
    try {
      f.ports.execute = async (_root, _slug, authorization) =>
        runRelease(
          { slug: f.slug, contentHash: f.decision.contentSha256, authorization, history: [] },
          {
            now: () => fixtureNow,
            pr: async () => f.pr,
            record: async () => {},
            run: async (step) => {
              steps.push(step);
              if (step === "merge") {
                f.pr.state = "MERGED";
                Object.assign(f.pr, { mergeCommit: { oid: "b".repeat(40) } });
                return "b".repeat(40);
              }
              if (step === "build") {
                if (failBuild) throw Error("Falha sintética de build");
                return "f".repeat(64);
              }
              return "synthetic-success";
            },
          },
        );
      if (failBuild) {
        await expect(f.run()).rejects.toThrow("Falha sintética");
        expect(steps).not.toContain("deploy");
        expect(steps).not.toContain("dry-run");
      } else {
        await f.run();
        expect(steps).toEqual([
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
      }
    } finally {
      await f.cleanup();
    }
  });
}

test("cadastro aprovado já presente no baseline não é republicado pelo novo comando", async () => {
  const f = await setup();
  try {
    const runner = f.ports.runner;
    f.ports.runner = async (root, args) =>
      args[1] === "ls-tree"
        ? f.p.entry
        : args[1] === "show"
          ? JSON.stringify({ status: "approved" })
          : runner(root, args);
    await expect(f.run()).rejects.toThrow("já publicado");
    expect(f.calls).not.toContain("prepare");
    expect(f.calls).not.toContain("execute");
  } finally {
    await f.cleanup();
  }
});

for (const changed of ["content", "evidence"]) {
  test(`alteração posterior de ${changed} invalida a decisão e bloqueia a retomada`, async () => {
    const f = await setup();
    try {
      await f.run();
      if (changed === "content") {
        const entry = (await readJson(f.root, f.p.entry)) as typeof f.f.entry;
        entry.definition.paragraphs[0] += " Alteração científica não autorizada.";
        await writeJson(f.root, f.p.entry, entry);
      } else
        await writeJson(f.root, f.p.evidence, {
          ...f.f.evidence,
          unresolvedBlockers: ["Nova limitação"],
        });
      await expect(f.run()).rejects.toThrow();
      expect(f.calls.filter((c) => c === "execute")).toHaveLength(1);
    } finally {
      await f.cleanup();
    }
  });
}
