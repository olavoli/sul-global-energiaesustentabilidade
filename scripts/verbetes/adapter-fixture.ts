/** Temporary synthetic adapter fixture. No subprocess or network is ever executed. */
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname, resolve, basename } from "node:path";
import { fixture, fixtureNow } from "./fixtures";
import { approvedEntry } from "./model";
import { paths, writeJson } from "./store";
import { renderProductionConfig } from "../production-config";
import type { command } from "./commands";
export async function adapterFixture() {
  const f = fixture(),
    slug = "centros-de-dados";
  const root = await mkdtemp(join(tmpdir(), "sg-verbete-adapter-"));
  if (
    dirname(resolve(root)) !== resolve(tmpdir()) ||
    !basename(root).startsWith("sg-verbete-adapter-")
  )
    throw Error("unsafe fixture root");
  await mkdir(join(root, ".git"));
  const p = paths(slug),
    entry = approvedEntry(f.entry, f.evidence, f.approval, fixtureNow);
  for (const [path, value] of [
    [p.entry, entry],
    [p.evidence, f.evidence],
    [p.approval, f.approval],
  ] as const)
    await writeJson(root, path, value);
  const template = await readFile(
    join(process.cwd(), "cloudflare/wrangler.production.template.jsonc"),
    "utf8",
  );
  const db = "00000000-0000-4000-8000-000000000002";
  const config = JSON.parse(renderProductionConfig(template, db));
  const bindings = [
    { name: "ASSETS", type: "assets" },
    { name: "NEWSROOM_DB", type: "d1", id: db },
    { name: "SYNTHETIC_SECRET", type: "secret_text" },
    ...Object.entries(config.vars).map(([name, text]) => ({ name, type: "plain_text", text })),
  ];
  const calls: { cwd: string; args: string[] }[] = [];
  const state = {
    branch: "codex/fixture",
    remote: "https://github.com/olavoli/sul-global-energiaesustentabilidade.git",
    deployed: false,
    fail: "",
    loseMerge: false,
    loseDeploy: false,
    mutateBindings: false,
    work: "",
    holdBuild: undefined as undefined | (() => Promise<void>),
  };
  const mergeSha = "b".repeat(40),
    nextVersion = "00000000-0000-4000-8000-000000000003";
  const runner: typeof command = async (cwd, args) => {
    calls.push({ cwd, args: [...args] });
    const key = args.join(" ");
    if (state.fail && key.includes(state.fail)) throw Error("SYNTHETIC controlled command failure");
    if (key.startsWith("gh pr view")) return JSON.stringify(f.pr);
    if (key.startsWith("gh pr merge")) {
      f.pr.state = "MERGED";
      f.pr.mergeCommit = { oid: mergeSha };
      if (state.loseMerge) throw Error("SYNTHETIC lost merge response");
      return "";
    }
    if (key.startsWith("gh run list")) return JSON.stringify([{ databaseId: 999 }]);
    if (key.startsWith("gh run view"))
      return JSON.stringify({
        status: "completed",
        conclusion: "success",
        jobs: ["quality", "visual"].map((name) => ({ name, conclusion: "success" })),
      });
    if (key === "git rev-parse --git-common-dir") return join(root, ".git");
    if (key === "git branch --show-current") return state.branch;
    if (key === "git remote get-url origin") return state.remote;
    if (key.startsWith("git status")) return "";
    if (key === "git ls-files") return p.entry;
    if (
      key.startsWith("git merge-base") ||
      key.startsWith("git diff --name-only") ||
      key === "git fetch origin main"
    )
      return "";
    if (key === "git rev-parse origin/main") return mergeSha;
    if (key === "git rev-parse HEAD") return cwd === root ? f.authorization.headSha : mergeSha;
    if (key.startsWith("git worktree add")) {
      state.work = args[4];
      await mkdir(state.work, { recursive: true });
      for (const [path, value] of [
        [p.entry, entry],
        [p.evidence, f.evidence],
        [p.approval, f.approval],
      ] as const)
        await writeJson(state.work, path, value);
      return "";
    }
    if (key.startsWith("bunx wrangler deployments list"))
      return JSON.stringify([
        {
          id: "SYNTHETIC DEPLOYMENT",
          created_on: fixtureNow.toISOString(),
          versions: [
            {
              version_id: state.deployed ? nextVersion : f.authorization.productionVersion,
              percentage: 100,
            },
          ],
        },
      ]);
    if (key.startsWith("bunx wrangler versions view"))
      return JSON.stringify({
        id: state.deployed ? nextVersion : f.authorization.productionVersion,
        annotations: {
          "workers/message":
            "SYNTHETIC " + (state.deployed ? mergeSha : f.authorization.productionCommit),
        },
        resources: {
          script_runtime: {
            compatibility_date: config.compatibility_date,
            compatibility_flags: config.compatibility_flags,
          },
          bindings: state.deployed && state.mutateBindings ? bindings.slice(1) : bindings,
        },
      });
    if (key === "bun install --frozen-lockfile") return "SIMULATED install";
    if (key === "bun run build") {
      await state.holdBuild?.();
      await mkdir(join(cwd, ".output/server"), { recursive: true });
      await mkdir(join(cwd, ".output/public"), { recursive: true });
      await writeFile(join(cwd, ".output/server/index.mjs"), "// SYNTHETIC ARTIFACT");
      return "";
    }
    if (key === "bun run production:config") {
      await writeJson(cwd, ".wrangler/production.generated.json", config);
      return "";
    }
    if (key === "bun run production:check" || key === "bun run production:dry-run")
      return "SIMULATED gate success";
    if (key.startsWith("bunx wrangler deploy --config")) {
      if (!args.includes("--keep-vars")) throw Error("missing keep-vars");
      state.deployed = true;
      if (state.loseDeploy) throw Error("SYNTHETIC lost deployment response");
      return "";
    }
    if (key === "bun run smoke:production") return "SIMULATED smoke";
    if (key.startsWith("bun run scripts/verbetes/verify-public.ts"))
      return "SIMULATED public check";
    throw Error("Unrecognized synthetic command (refused): " + key);
  };
  return {
    ...f,
    root,
    slug,
    entry,
    state,
    calls,
    runner,
    now: () => fixtureNow,
    cleanup: () => rm(root, { recursive: true, force: true }),
  };
}
