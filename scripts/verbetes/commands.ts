import { topicEntryKey } from "../../src/content/topic-entry-schema";
import { mkdir, appendFile, readFile, readdir, rm, stat, lstat, open } from "node:fs/promises";
import { resolve, join, dirname, basename } from "node:path";
import { createHash } from "node:crypto";
import {
  approvedEntry,
  revision,
  releaseGate,
  scopeHash,
  type PullRequest,
  type ReleaseAuthorization,
} from "./model";
import {
  paths,
  readJson,
  optionalJson,
  safePath,
  writeJson,
  recordValidation,
  writeReport,
} from "./store";
import { workflowTopic } from "./topic";
import {
  compareWithActiveWorker,
  assertProductionConfig,
  productionDryRunArguments,
} from "../production-config";
import { runRelease, type Event, type Step } from "./release";
import { recoverTransientCI } from "./ci-recovery";

export const repository = "olavoli/sul-global-energiaesustentabilidade";
export async function appendEvent(path: string, event: Event) {
  const file = await open(path, "a", 0o600);
  try {
    await file.writeFile(JSON.stringify(event) + "\n");
    await file.sync();
  } finally {
    await file.close();
  }
}
export const releaseDeployArguments = (message: string) => [
  "bunx",
  "wrangler",
  "deploy",
  ...productionDryRunArguments().filter((a) => a !== "--dry-run"),
  "--message",
  message,
];
export async function command(
  root: string,
  args: string[],
  env: NodeJS.ProcessEnv = {},
  label = args.slice(0, 3).join("-"),
) {
  const child = Bun.spawn(args, {
    cwd: root,
    env: { ...process.env, ...env },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [out, err, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  const log = await safePath(
    root,
    ".wrangler/verbetes/logs/" + label.replace(/[^a-z0-9-]/gi, "-") + ".log",
    false,
  );
  await mkdir(dirname(log), { recursive: true });
  let safe = out + "\n" + err;
  for (const [key, value] of Object.entries({ ...process.env, ...env }))
    if (value && /TOKEN|SECRET|PASSWORD|DATABASE_ID|ACCOUNT_ID|API_KEY/i.test(key))
      safe = safe.split(value).join("[PROTEGIDO]");
  await appendFile(log, safe);
  if (code !== 0)
    throw Error(
      `Comando ${args.slice(0, 3).join(" ")} falhou (${code}); diagnóstico local em ${log}.`,
    );
  return out.trimEnd();
}
export async function lock<T>(root: string, fn: () => Promise<T>) {
  const dir = await safePath(root, ".wrangler/verbetes/operation.lock", false);
  await mkdir(join(root, ".wrangler/verbetes"), { recursive: true });
  try {
    await mkdir(dir);
  } catch {
    throw Error(
      "Operação concorrente ou lock pendente. Verificar processo/journal; não remover automaticamente.",
    );
  }
  try {
    return await fn();
  } finally {
    await rm(dir, { recursive: true });
  }
}
export const productionEnv = {
  VITE_APP_ENV: "production",
  VITE_PUBLIC_SITE_URL: "https://sulglobalenergia.com.br",
  VITE_ALLOW_DEMO_CONTENT: "false",
};
export const localTests = [
  "scripts/verbetes/publication.test.ts",
  "scripts/verbetes/ci-recovery.test.ts",
  "scripts/verbetes/workflow.test.ts",
  "scripts/verbetes/adapters.test.ts",
  "src/content/topic-entry-compact.test.tsx",
  "scripts/verbetes/international.test.tsx",
  "src/content/topic-entry-water-energy.test.tsx",
  "src/content/topic-entries.test.tsx",
  "src/content/topic-entries-stage3.test.tsx",
  "src/content/topic-entries-stage4.test.tsx",
  "src/content/tag-indexing.test.ts",
  "src/content/tag-seo-main-regression.test.ts",
  "src/content/tags.test.ts",
  "src/content/taxonomy-localization.test.tsx",
  "src/content/discovery.test.ts",
  "src/lib/tag-seo.test.ts",
  "src/lib/seo.test.ts",
  "scripts/production-config.test.ts",
  "scripts/production-smoke.test.ts",
];
export async function validateLocal(root: string) {
  // Await each tool; failed tests never become an implicit waiver.
  for (const args of [
    ["bun", "run", "content:validate"],
    ["bun", "test", ...localTests],
    ["bun", "run", "typecheck"],
    ["bun", "run", "lint"],
    ["bun", "run", "build"],
  ]) {
    console.log(`Validando: ${args.join(" ")}`);
    await command(root, args, args.at(-1) === "build" ? productionEnv : {});
  }
}
export function allowedFiles(slug: string) {
  const p = paths(slug);
  return [
    p.entry,
    p.evidence,
    p.approval,
    `docs/editorial/verbetes/${slug}/report.md`,
    "src/content/generated/topic-entries.ts",
  ];
}
export async function pullRequest(root: string, number: number, runner = command) {
  return JSON.parse(
    await runner(root, [
      "gh",
      "pr",
      "view",
      String(number),
      "--repo",
      repository,
      "--json",
      "number,state,headRefOid,mergeable,baseRefName,headRefName,files,statusCheckRollup,mergeCommit",
    ]),
  ) as PullRequest;
}
async function waitFor(check: () => Promise<boolean>, label: string) {
  const deadline = Date.now() + 20 * 60_000;
  do {
    if (await check()) return;
    await new Promise((r) => setTimeout(r, 10_000));
  } while (Date.now() < deadline);
  throw Error(`Espera de ${label} expirada; nenhuma aprovação presumida.`);
}
export async function preparePR(
  root: string,
  slug: string,
  ciRecoveryUntil?: string,
  authorizedUntil?: string,
) {
  const permission = () => {
    if (authorizedUntil && !(Date.parse(authorizedUntil) > Date.now()))
      throw Error("Autorização expirada durante preparação do PR.");
  };
  permission();
  const branch = await command(root, ["git", "branch", "--show-current"]);
  if (!branch.startsWith("codex/")) throw Error("Usar branch codex/ dedicada, nunca main.");
  const allowed = new Set(allowedFiles(slug));
  let changed = new Set(
    (await command(root, ["git", "status", "--porcelain", "--untracked-files=all"]))
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => l.slice(3).replaceAll('"', "")),
  );
  if ([...changed].some((p) => !allowed.has(p)))
    throw Error("Árvore contém mudanças fora do verbete. Isolar o release antes de preparar PR.");
  await validateLocal(root);
  await recordValidation(root, slug);
  await writeReport(root, slug);
  changed = new Set(
    (await command(root, ["git", "status", "--porcelain", "--untracked-files=all"]))
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => l.slice(3).replaceAll('"', "")),
  );
  if ([...changed].some((p) => !allowed.has(p)))
    throw Error("Validações produziram alteração fora do escopo; interromper antes do commit.");
  permission();
  if (changed.size) await command(root, ["git", "add", "--", ...[...changed]]);
  const derived =
    ((await readJson(root, paths(slug).entry)) as { status?: string }).status ===
    "validated-translation";
  if (changed.size)
    await command(root, [
      "git",
      "commit",
      "-m",
      derived
        ? `feat(content): adiciona tradução ${slug} validada automaticamente`
        : `feat(content): adiciona verbete ${slug} aprovado`,
    ]);
  const sha = await command(root, ["git", "rev-parse", "HEAD"]);
  const remote = (await command(root, ["git", "remote", "get-url", "origin"])).replace(
    /\.git$/,
    "",
  );
  if (!["https://github.com/" + repository, "git@github.com:" + repository].includes(remote))
    throw Error("Origin diverge do repositório autorizado.");
  permission();
  await command(root, ["git", "push", "-u", "origin", branch]);
  const prs = JSON.parse(
    await command(root, [
      "gh",
      "pr",
      "list",
      "--repo",
      repository,
      "--head",
      branch,
      "--state",
      "open",
      "--json",
      "number",
    ]),
  ) as { number: number }[];
  permission();
  if (!prs.length)
    await command(root, [
      "gh",
      "pr",
      "create",
      "--repo",
      repository,
      "--base",
      "main",
      "--head",
      branch,
      "--title",
      derived ? `Tradução validada automaticamente: ${slug}` : `Verbete aprovado: ${slug}`,
      "--body",
      derived
        ? `Tradução IA do original PT-BR aprovado por pessoa. Validação automática em docs/editorial/verbetes/${slug}/approval.json, sem revisão humana EN/ES ou certificação científica integral. Indexação e artigos preservados. Merge e deploy exigem autorização operacional válida.`
        : `Conteúdo e fontes vinculados à aprovação em docs/editorial/verbetes/${slug}/approval.json. Indexação e artigos preservados. Merge e deploy exigem autorização independente.`,
    ]);
  const list = JSON.parse(
    await command(root, [
      "gh",
      "pr",
      "list",
      "--repo",
      repository,
      "--head",
      branch,
      "--state",
      "open",
      "--json",
      "number",
    ]),
  ) as { number: number }[];
  if (list.length !== 1) throw Error("PR ambíguo.");
  await waitFor(async () => {
    permission();
    const pr = await pullRequest(root, list[0].number);
    if (pr.headRefOid !== sha) throw Error("SHA mudou durante a espera do CI.");
    for (const name of ["quality", "visual"]) {
      const checks = pr.statusCheckRollup.filter((c) => c.name === name);
      if (checks.some((c) => c.status === "COMPLETED" && c.conclusion !== "SUCCESS")) {
        if (ciRecoveryUntil && (await recoverTransientCI(root, sha, ciRecoveryUntil, command)))
          return false;
        throw Error(`CI ${name} falhou; interromper.`);
      }
    }
    return ["quality", "visual"].every(
      (name) =>
        pr.statusCheckRollup.filter(
          (c) => c.name === name && c.status === "COMPLETED" && c.conclusion === "SUCCESS",
        ).length === 1,
    );
  }, "quality e visual");
  return {
    prNumber: list[0].number,
    sha,
    scopeSha256: scopeHash((await pullRequest(root, list[0].number)).files),
    url: `https://github.com/${repository}/pull/${list[0].number}`,
  };
}
type RemoteVersion = {
  id: string;
  annotations?: Record<string, string>;
  resources: {
    bindings: { name: string; type: string; id?: string; database_id?: string; text?: string }[];
    script_runtime: { compatibility_date: string; compatibility_flags: string[] };
  };
};
const normalized = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(normalized)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, value]) => [k, normalized(value)]),
        )
      : v;
export function bindingFingerprint(v: RemoteVersion) {
  return JSON.stringify(
    normalized([...v.resources.bindings].sort((a, b) => a.name.localeCompare(b.name))),
  );
}
export async function snapshot(root: string, runner = command) {
  const list = JSON.parse(
    await runner(root, [
      "bunx",
      "wrangler",
      "deployments",
      "list",
      "--name",
      "sul-global-production",
      "--json",
    ]),
  ) as { id: string; created_on: string; versions: { version_id: string; percentage: number }[] }[];
  const d = list.sort((a, b) => b.created_on.localeCompare(a.created_on))[0];
  if (d?.versions.length !== 1 || d.versions[0].percentage !== 100)
    throw Error("Versão ativa ambígua.");
  const version = JSON.parse(
    await runner(root, [
      "bunx",
      "wrangler",
      "versions",
      "view",
      d.versions[0].version_id,
      "--name",
      "sul-global-production",
      "--json",
    ]),
  ) as RemoteVersion;
  return { deployment: d.id, version, percentage: 100 };
}
export function productionCommit(version: RemoteVersion) {
  const commit = version.annotations?.["workers/message"]?.match(/\b[a-f0-9]{40}\b/)?.[0];
  if (!commit)
    throw Error("Versão ativa não informa commit de origem; reconciliar baseline, sem inferir.");
  return commit;
}
export async function artifactDigest(root: string) {
  const entry = await lstat(await safePath(root, ".output/server/index.mjs"));
  if (!entry.isFile() || entry.size === 0) throw Error("Entrypoint ausente ou vazio.");
  const hash = createHash("sha256");
  async function visit(dir: string) {
    for (const name of (await readdir(join(root, dir))).sort()) {
      const path = join(dir, name),
        info = await lstat(join(root, path));
      if (info.isSymbolicLink()) throw Error("Symlink no artefato recusado.");
      if (info.isDirectory()) await visit(path);
      else {
        hash.update(path.replaceAll("\\", "/"));
        hash.update(await readFile(join(root, path)));
      }
    }
  }
  await visit(".output");
  return hash.digest("hex");
}
export async function executeRelease(
  root: string,
  slug: string,
  rawAuthorization: unknown,
  dependencies: { runner?: typeof command; now?: () => Date; ciRecoveryUntil?: string } = {},
) {
  const runCommand = dependencies.runner ?? command;
  const now = dependencies.now ?? (() => new Date());
  const readSnapshot = (directory: string) => snapshot(directory, runCommand);
  const p = paths(slug),
    raw = await readJson(root, p.entry);
  await (
    await import("./translation")
  ).assertTranslationOrigin(root, slug, await readJson(root, p.evidence));
  if (!["approved", "validated-translation"].includes(String((raw as { status?: string }).status)))
    throw Error("Estado editorial ainda não aprovado.");
  const e = approvedEntry(
    raw,
    await readJson(root, p.evidence),
    await readJson(root, p.approval),
    now(),
  );
  if (topicEntryKey(e.termId, e.locale) !== slug)
    throw Error("Identidade do release diverge do verbete/idioma.");
  const auth = (await import("./model")).authorizationSchema.parse(rawAuthorization);
  const ledger = `.wrangler/verbetes/${slug}/release.jsonl`;
  const journal = await safePath(root, ledger, false);
  let history: Event[] = [];
  try {
    history = (await readFile(journal, "utf8"))
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const commonGit = resolve(root, await runCommand(root, ["git", "rev-parse", "--git-common-dir"]));
  if (basename(commonGit) !== ".git")
    throw Error(
      "Gitdir personalizado exige revisão do diretório de release; não inferir raiz de escrita.",
    );
  const commonRoot = dirname(commonGit);
  const work = await safePath(
    commonRoot,
    `.wrangler/vr-${createHash("sha256").update(slug).digest("hex").slice(0, 12)}`,
    false,
  );
  let before: Awaited<ReturnType<typeof snapshot>>;
  const getPR = () => pullRequest(root, auth.prNumber, runCommand);
  await mkdir(join(root, `.wrangler/verbetes/${slug}`), { recursive: true });
  const result = await runRelease(
    { slug, contentHash: revision(e), authorization: auth, history },
    {
      now: () => now(),
      pr: getPR,
      record: (event) => appendEvent(journal, event),
      run: async (step: Step, context) => {
        switch (step) {
          case "preflight": {
            if (process.platform === "win32") {
              const files = (await runCommand(root, ["git", "ls-files"])).split(/\r?\n/);
              if (files.some((f) => join(work, f).length >= 250))
                throw Error(
                  "Caminho de release longo no Windows; usar checkout mais curto, sem alterar permissões ou opções globais.",
                );
            }
            if (!workflowTopic(slug)?.articles.length)
              throw Error(
                "Publicação exige artigo efetivamente publicado relacionado; nenhuma associação artificial.",
              );
            if (await runCommand(root, ["git", "status", "--porcelain"]))
              throw Error("Working tree deve estar limpa.");
            if ((await runCommand(root, ["git", "rev-parse", "HEAD"])) !== auth.headSha)
              throw Error("Checkout local diverge do SHA autorizado.");
            const remote = (await runCommand(root, ["git", "remote", "get-url", "origin"])).replace(
              /\.git$/,
              "",
            );
            if (
              !["https://github.com/" + repository, "git@github.com:" + repository].includes(remote)
            )
              throw Error("Origin diverge do repositório autorizado.");
            const pr = await getPR();
            const branch = await runCommand(root, ["git", "branch", "--show-current"]);
            if (!branch.startsWith("codex/") || branch !== pr.headRefName)
              throw Error("Branch local diverge da branch do PR autorizado.");
            if (pr.files.some((f) => !allowedFiles(slug).includes(f.path)))
              throw Error(
                "PR fora do escopo permitido ao verbete; não reduzir escopo automaticamente.",
              );
            await runCommand(root, [
              "git",
              "merge-base",
              "--is-ancestor",
              auth.productionCommit,
              auth.headSha,
            ]);
            const delta = (
              await runCommand(root, [
                "git",
                "diff",
                "--name-only",
                auth.productionCommit,
                auth.headSha,
              ])
            )
              .split(/\r?\n/)
              .filter(Boolean);
            if (delta.some((f) => !allowedFiles(slug).includes(f)))
              throw Error(
                "Main contém mudanças não implantadas fora do verbete; autorização não cobre esse delta.",
              );
            await writeJson(
              root,
              `.wrangler/verbetes/${slug}/authorization-${Date.now()}.json`,
              { recordedAt: now().toISOString(), authorization: auth },
              true,
            );
            return "clean";
          }
          case "snapshot": {
            before = await readSnapshot(root);
            if (
              before.version.id !== auth.productionVersion ||
              productionCommit(before.version) !== auth.productionCommit
            )
              throw Error("Baseline de produção mudou ou diverge da autorização.");
            await writeJson(
              root,
              `.wrangler/verbetes/${slug}/rollback-${Date.now()}.json`,
              before,
              true,
            );
            return before.version.id;
          }
          case "merge": {
            releaseGate(auth, slug, revision(e), await getPR(), now());
            await runCommand(root, [
              "gh",
              "pr",
              "merge",
              String(auth.prNumber),
              "--repo",
              repository,
              "--merge",
              "--match-head-commit",
              auth.headSha,
            ]);
            const pr = await getPR();
            if (pr.state !== "MERGED" || !pr.mergeCommit?.oid) throw Error("Merge não confirmado.");
            return pr.mergeCommit.oid;
          }
          case "post-merge-ci": {
            await waitFor(async () => {
              const runs = JSON.parse(
                await runCommand(root, [
                  "gh",
                  "run",
                  "list",
                  "--repo",
                  repository,
                  "--branch",
                  "main",
                  "--commit",
                  context.mergeSha!,
                  "--workflow",
                  "CI",
                  "--json",
                  "databaseId",
                ]),
              ) as { databaseId: number }[];
              if (runs.length !== 1) return false;
              const run = JSON.parse(
                await runCommand(root, [
                  "gh",
                  "run",
                  "view",
                  String(runs[0].databaseId),
                  "--repo",
                  repository,
                  "--json",
                  "jobs,status,conclusion",
                ]),
              ) as {
                status: string;
                conclusion: string;
                jobs: { name: string; conclusion: string }[];
              };
              if (run.status !== "completed") return false;
              if (
                run.conclusion !== "success" ||
                !["quality", "visual"].every((name) =>
                  run.jobs.some((j) => j.name === name && j.conclusion === "success"),
                )
              ) {
                if (
                  dependencies.ciRecoveryUntil &&
                  (await recoverTransientCI(
                    root,
                    context.mergeSha!,
                    dependencies.ciRecoveryUntil,
                    runCommand,
                    now,
                  ))
                )
                  return false;
                throw Error("CI pós-merge falhou.");
              }
              return true;
            }, "CI pós-merge");
            return "quality+visual";
          }
          case "checkout": {
            await runCommand(root, ["git", "fetch", "origin", "main"]);
            if ((await runCommand(root, ["git", "rev-parse", "origin/main"])) !== context.mergeSha)
              throw Error("Main avançou; revisar novo escopo antes do deploy.");
            try {
              await stat(work);
              if (
                (await runCommand(work, ["git", "rev-parse", "HEAD"])) !== context.mergeSha ||
                (await runCommand(work, ["git", "status", "--porcelain"]))
              )
                throw Error("Árvore de release existente divergente.");
            } catch (error) {
              if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
              await runCommand(root, [
                "git",
                "worktree",
                "add",
                "--detach",
                work,
                context.mergeSha!,
              ]);
            }
            const integrated = approvedEntry(
              await readJson(work, p.entry),
              await readJson(work, p.evidence),
              await readJson(work, p.approval),
              now(),
            );
            if (revision(integrated) !== revision(e))
              throw Error("Conteúdo integrado diverge da aprovação.");
            return context.mergeSha!;
          }
          case "install":
            await runCommand(work, ["bun", "install", "--frozen-lockfile"]);
            return "dependencies installed with frozen lockfile";
          case "build": {
            if ((await runCommand(work, ["git", "rev-parse", "HEAD"])) !== context.mergeSha)
              throw Error("HEAD do artefato diverge do merge.");
            await runCommand(work, ["bun", "run", "build"], productionEnv);
            if (await runCommand(work, ["git", "status", "--porcelain"]))
              throw Error("Build alterou arquivos versionados; interromper.");
            return artifactDigest(work);
          }
          case "check": {
            const db = before.version.resources.bindings.find((b) => b.name === "NEWSROOM_DB");
            await runCommand(work, ["bun", "run", "production:config"], {
              PRODUCTION_D1_DATABASE_ID: db?.database_id ?? db?.id,
            });
            const config = (await readJson(
              work,
              ".wrangler/production.generated.json",
            )) as Parameters<typeof assertProductionConfig>[0];
            assertProductionConfig(config);
            compareWithActiveWorker(config, before.version);
            for (const [name, value] of Object.entries(config.vars ?? {}))
              if (before.version.resources.bindings.find((b) => b.name === name)?.text !== value)
                throw Error(`Variável estrutural divergente: ${name}.`);
            await runCommand(work, ["bun", "run", "production:check"]);
            return "passed";
          }
          case "dry-run": {
            if ((await artifactDigest(work)) !== context.artifact)
              throw Error("Artefato mudou após build.");
            await runCommand(work, ["bun", "run", "production:dry-run"]);
            return "passed";
          }
          case "deploy": {
            await (
              await import("./translation")
            ).assertTranslationOrigin(work, slug, await readJson(work, paths(slug).evidence));
            await runCommand(work, ["git", "fetch", "origin", "main"]);
            if (
              (await runCommand(work, ["git", "rev-parse", "origin/main"])) !== context.mergeSha ||
              (await runCommand(work, ["git", "rev-parse", "HEAD"])) !== context.mergeSha
            )
              throw Error("Main ou árvore do artefato mudou; revisar escopo antes de implantar.");
            if ((await artifactDigest(work)) !== context.artifact)
              throw Error("Artefato mudou após dry-run.");
            if ((await readSnapshot(work)).version.id !== before.version.id)
              throw Error("Produção mudou desde o snapshot; interromper.");
            await runCommand(work, releaseDeployArguments(`Verbete ${slug} ${context.mergeSha}`));
            const after = await readSnapshot(work);
            if (
              after.version.id === before.version.id ||
              bindingFingerprint(after.version) !== bindingFingerprint(before.version)
            )
              throw Error("Versão/bindings divergentes; reconciliar e avaliar rollback.");
            await writeJson(root, `.wrangler/verbetes/${slug}/active.json`, {
              deployment: after.deployment,
              version: after.version.id,
              traffic: 100,
              rollback: before.version.id,
              contentSha256: revision(e),
              mergeSha: context.mergeSha,
              phase: "deployed-awaiting-validation",
            });
            return after.version.id;
          }
          case "smoke":
            return runCommand(work, ["bun", "run", "smoke:production"], {
              PRODUCTION_BASE_URL: productionEnv.VITE_PUBLIC_SITE_URL,
              PRODUCTION_TARGET_CONFIRMATION: "PRODUCTION-READ-ONLY",
            });
          case "public": {
            const checked = await runCommand(
              work,
              ["bun", "run", "scripts/verbetes/verify-public.ts", "--slug", slug],
              productionEnv,
            );
            const active = (await readJson(
              root,
              `.wrangler/verbetes/${slug}/active.json`,
            )) as Record<string, unknown>;
            await writeJson(root, `.wrangler/verbetes/${slug}/active.json`, {
              ...active,
              phase: "validated",
              publicVerifiedAt: now().toISOString(),
            });
            return checked;
          }
        }
      },
    },
  );
  return { ...result, active: await readJson(root, `.wrangler/verbetes/${slug}/active.json`) };
}
