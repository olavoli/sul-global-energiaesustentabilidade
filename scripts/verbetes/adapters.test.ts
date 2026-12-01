import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { adapterFixture } from "./adapter-fixture";
import { executeRelease } from "./commands";
import { writeJson, paths } from "./store";
const run = (f: Awaited<ReturnType<typeof adapterFixture>>, auth: unknown = f.authorization) =>
  executeRelease(f.root, f.slug, auth, { runner: f.runner, now: f.now });
const mutations = (f: Awaited<ReturnType<typeof adapterFixture>>) =>
  f.calls.filter(
    (c) =>
      (c.args[0] === "gh" && c.args[1] === "pr" && c.args[2] === "merge") ||
      (c.args[0] === "bunx" && c.args[2] === "deploy"),
  );
test("adaptadores: sem aprovação ou autorização não alcançam operações externas", async () => {
  const f = await adapterFixture();
  try {
    await writeJson(f.root, paths(f.slug).entry, {
      ...f.entry,
      status: "prototype",
      editorialReviewedAt: null,
    });
    await expect(run(f)).rejects.toThrow("ainda não aprovado");
    expect(f.calls).toHaveLength(0);
    await writeJson(
      f.root,
      paths(f.slug).entry,
      (f.entry = { ...f.entry, status: "approved", editorialReviewedAt: "2026-11-30" }),
    );
    await expect(run(f, null)).rejects.toThrow();
    expect(mutations(f)).toHaveLength(0);
  } finally {
    await f.cleanup();
  }
});
test("GitHub: SHA e CI incorretos bloqueiam merge", async () => {
  for (const bad of ["sha", "ci"]) {
    const f = await adapterFixture();
    try {
      if (bad === "sha") f.pr.headRefOid = "c".repeat(40);
      else f.pr.statusCheckRollup[0].conclusion = "FAILURE";
      await expect(run(f)).rejects.toThrow();
      expect(mutations(f)).toHaveLength(0);
    } finally {
      await f.cleanup();
    }
  }
});
test("GitHub: branch e origin incorretos são recusados antes de merge", async () => {
  for (const bad of ["branch", "repo"]) {
    const f = await adapterFixture();
    try {
      if (bad === "branch") f.state.branch = "main";
      else f.state.remote = "https://github.com/wrong/repo.git";
      await expect(run(f)).rejects.toThrow(/Branch|Origin/);
      expect(mutations(f)).toHaveLength(0);
    } finally {
      await f.cleanup();
    }
  }
});
test("adaptadores: retomada real do journal repete gates e não repete merge", async () => {
  const f = await adapterFixture();
  try {
    f.state.fail = "production:dry-run";
    await expect(run(f)).rejects.toThrow("dry-run");
    expect(mutations(f).filter((c) => c.args[0] === "gh")).toHaveLength(1);
    expect(mutations(f).filter((c) => c.args[0] === "bunx")).toHaveLength(0);
    f.state.fail = "";
    const result = await run(f);
    expect(mutations(f).filter((c) => c.args[0] === "gh")).toHaveLength(1);
    expect(mutations(f).filter((c) => c.args[0] === "bunx")).toHaveLength(1);
    expect(f.calls.filter((c) => c.args.join(" ") === "bun run build")).toHaveLength(2);
    expect((result.active as { phase: string }).phase).toBe("validated");
    const rows = (
      await readFile(join(f.root, ".wrangler/verbetes", f.slug, "release.jsonl"), "utf8")
    )
      .trim()
      .split("\n")
      .map((s) => JSON.parse(s));
    expect(rows.some((r) => r.step === "deploy" && r.state === "completed")).toBe(true);
  } finally {
    await f.cleanup();
  }
});
test("Cloudflare: build pendente impede check, dry-run e deploy", async () => {
  const f = await adapterFixture();
  let finish!: () => void, started!: () => void;
  const entered = new Promise<void>((r) => (started = r));
  const hold = new Promise<void>((r) => (finish = r));
  try {
    f.state.holdBuild = async () => {
      started();
      await hold;
    };
    const job = run(f);
    await entered;
    expect(f.calls.some((c) => c.args.includes("production:dry-run"))).toBe(false);
    expect(f.calls.some((c) => c.args[0] === "bunx" && c.args[2] === "deploy")).toBe(false);
    finish();
    await job;
  } finally {
    finish?.();
    await f.cleanup();
  }
});
test("Cloudflare: falha de build não executa deploy", async () => {
  const f = await adapterFixture();
  try {
    f.state.fail = "bun run build";
    await expect(run(f)).rejects.toThrow("build");
    expect(f.calls.some((c) => c.args.includes("production:dry-run"))).toBe(false);
    expect(mutations(f).filter((c) => c.args[0] === "bunx")).toHaveLength(0);
  } finally {
    await f.cleanup();
  }
});
test("Cloudflare: divergência de bindings após envio exige reconciliação", async () => {
  const f = await adapterFixture();
  try {
    f.state.mutateBindings = true;
    await expect(run(f)).rejects.toThrow("bindings");
    await expect(run(f)).rejects.toThrow("Deploy já tentado");
    expect(mutations(f).filter((c) => c.args[0] === "bunx")).toHaveLength(1);
  } finally {
    await f.cleanup();
  }
});
test("adaptadores: respostas perdidas de merge/deploy nunca são repetidas", async () => {
  for (const phase of ["merge", "deploy"]) {
    const f = await adapterFixture();
    try {
      f.state.loseMerge = phase === "merge";
      f.state.loseDeploy = phase === "deploy";
      await expect(run(f)).rejects.toThrow("incerto");
      const count = mutations(f).length;
      await expect(run(f)).rejects.toThrow(/incerto|Deploy já tentado/);
      expect(mutations(f)).toHaveLength(count);
    } finally {
      await f.cleanup();
    }
  }
});
