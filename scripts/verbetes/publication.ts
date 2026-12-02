import { z } from "zod";
import {
  approvalSchema,
  approvedEntry,
  authorizationSchema,
  digest,
  revision,
  scopeHash,
} from "./model";
import { paths, readJson, optionalJson, writeJson, generateManaged, writeReport } from "./store";
import {
  allowedFiles,
  command,
  executeRelease,
  preparePR,
  pullRequest,
  snapshot,
  productionCommit,
  repository,
} from "./commands";

/** One human decision; generated PR/SHA records are bindings, never new human decisions. */
export const publicationDecisionSchema = approvalSchema
  .omit({ decision: true, reviewedAt: true })
  .extend({
    decision: z.enum(["approve-and-authorize-publication", "authorize-derived-publication"]),
    repository: z.literal(repository),
    branch: z.string().regex(/^codex\/[a-zA-Z0-9/_-]+$/),
    scope: z.array(z.string()).min(1),
    baselinePolicy: z.literal("production-equals-main"),
    authorizedAt: z.string().datetime(),
    validUntil: z.string().datetime(),
    ciRecovery: z.enum(["none", "one-proven-transient-rerun"]),
  })
  .strict();

export function decisionTemplate(
  slug: string,
  contentSha256: string,
  evidenceSha256: string,
  derived = false,
) {
  return {
    decision: derived ? "authorize-derived-publication" : "approve-and-authorize-publication",
    repository,
    slug,
    contentSha256,
    evidenceSha256,
    branch: "<branch codex/ dedicada>",
    scope: allowedFiles(slug),
    baselinePolicy: "production-equals-main",
    declaredBy: "<função ou identidade declarada>",
    declaration: derived
      ? "<autorização operacional de PR, merge e deploy da tradução automaticamente validada; não é aprovação científica humana EN/ES>"
      : "<aprovação expressa da revisão e autorização de PR, merge e deploy neste escopo>",
    authorizedAt: "<registro efetivo ISO 8601 UTC>",
    validUntil: "<validade expressamente autorizada>",
    ciRecovery: "none",
  };
}

export async function publishApproved(
  root: string,
  slug: string,
  raw: unknown,
  dependencies: {
    runner?: typeof command;
    now?: () => Date;
    prepare?: typeof preparePR;
    execute?: (
      root: string,
      slug: string,
      authorization: unknown,
      options: Parameters<typeof executeRelease>[3],
    ) => Promise<unknown>;
    readPR?: typeof pullRequest;
    readSnapshot?: typeof snapshot;
  } = {},
) {
  const runner = dependencies.runner ?? command,
    now = dependencies.now ?? (() => new Date());
  const decision = publicationDecisionSchema.parse(raw),
    p = paths(slug);
  const ensureValid = () => {
    if (
      Date.parse(decision.authorizedAt) > +now() ||
      Date.parse(decision.validUntil) <= +now() ||
      Date.parse(decision.validUntil) <= Date.parse(decision.authorizedAt)
    )
      throw Error("Decisão futura ou expirada; não renovar automaticamente.");
  };
  ensureValid();
  if (
    decision.slug !== slug ||
    scopeHash(decision.scope.map((path) => ({ path }))) !==
      scopeHash(allowedFiles(slug).map((path) => ({ path })))
  )
    throw Error("Escopo deve conter exatamente os cinco caminhos oficiais do verbete.");
  const entry = await readJson(root, p.entry),
    evidence = await readJson(root, p.evidence);
  const reviewedAt = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(
    new Date(decision.authorizedAt),
  );
  const approval =
    decision.decision === "authorize-derived-publication"
      ? await readJson(root, p.approval)
      : approvalSchema.parse({
          decision: "approve-editorial-content",
          slug,
          contentSha256: decision.contentSha256,
          evidenceSha256: decision.evidenceSha256,
          declaredBy: decision.declaredBy,
          declaration: decision.declaration,
          reviewedAt,
        });
  if (
    (entry as { translationOf?: unknown }).translationOf &&
    decision.decision !== "authorize-derived-publication"
  )
    throw Error("Tradução derivada exige autorização operacional, sem aprovação humana fictícia.");
  if (
    decision.decision === "authorize-derived-publication" &&
    (!(entry as { translationOf?: unknown }).translationOf ||
      (approval as { decision?: string }).decision !== "validate-derived-translation")
  )
    throw Error("Autorização derivada exige tradução validada automaticamente.");
  const approved = approvedEntry(entry, evidence, approval, now());
  await (await import("./translation")).assertTranslationOrigin(root, slug, evidence);
  if (revision(approved) !== decision.contentSha256 || digest(evidence) !== decision.evidenceSha256)
    throw Error("Texto ou evidências divergem da decisão humana.");
  const origin = (await runner(root, ["git", "remote", "get-url", "origin"])).replace(/\.git$/, "");
  if (
    !["https://github.com/" + repository, "git@github.com:" + repository].includes(origin) ||
    (await runner(root, ["git", "branch", "--show-current"])) !== decision.branch
  )
    throw Error("Branch ou repositório divergem da decisão humana.");
  const directory = `.wrangler/verbetes/${slug}`,
    record = `${directory}/publication-decision.json`;
  const previous = await optionalJson(root, record);
  if (previous && digest(previous) !== digest(decision))
    throw Error("Decisão já registrada difere; reconciliar, sem sobrescrever autorização.");
  if (!previous) await writeJson(root, record, decision, true);
  const authPath = `${directory}/authorization.json`,
    existing = await optionalJson(root, authPath);
  const ciRecoveryUntil =
    decision.ciRecovery === "one-proven-transient-rerun" ? decision.validUntil : undefined;
  if (existing) {
    const auth = authorizationSchema.parse(existing);
    if (
      auth.contentSha256 !== decision.contentSha256 ||
      auth.declaredBy !== decision.declaredBy ||
      auth.declaration !== decision.declaration ||
      auth.authorizedAt !== decision.authorizedAt ||
      auth.validUntil !== decision.validUntil
    )
      throw Error("Autorização derivada diverge da decisão; reconciliar.");
    const recorded = (await optionalJson(
      root,
      `${directory}/publication-baseline.json`,
    )) as Awaited<ReturnType<typeof snapshot>> | null;
    if (
      !recorded ||
      productionCommit(recorded.version) !== auth.productionCommit ||
      recorded.version.id !== auth.productionVersion
    )
      throw Error("Baseline da autorização não reconciliado; interromper.");
    // Existing release journal handles confirmed merge and uncertain deploy. Never prepare a new PR here.
    return (dependencies.execute ?? executeRelease)(root, slug, auth, {
      now,
      runner,
      ciRecoveryUntil,
    });
  }
  await runner(root, ["git", "fetch", "origin", "main"]);
  const baselinePath = `${directory}/publication-baseline.json`;
  let baseline = (await optionalJson(root, baselinePath)) as Awaited<
    ReturnType<typeof snapshot>
  > | null;
  if (!baseline) {
    baseline = await (dependencies.readSnapshot ?? snapshot)(root, runner);
    await writeJson(root, baselinePath, baseline, true);
  }
  const baselineCommit = productionCommit(baseline.version);
  if (await runner(root, ["git", "ls-tree", "--name-only", baselineCommit, "--", p.entry])) {
    const published = JSON.parse(
      await runner(root, ["git", "show", `${baselineCommit}:${p.entry}`]),
    );
    if (["approved", "validated-translation"].includes(published.status))
      throw Error("Verbete já publicado; correção exige fluxo próprio.");
  }
  if ((await runner(root, ["git", "rev-parse", "origin/main"])) !== baselineCommit)
    throw Error("Produção e main divergem; regularização exige decisão própria.");
  await runner(root, ["git", "merge-base", "--is-ancestor", baselineCommit, "HEAD"]);
  const delta = (await runner(root, ["git", "diff", "--name-only", baselineCommit, "HEAD"]))
    .split(/\r?\n/)
    .filter(Boolean);
  if (delta.some((path) => !decision.scope.includes(path)))
    throw Error("Delta fora do escopo autorizado.");
  // Reuse the same official approval, generator, validation, PR and release mechanisms.
  await writeJson(root, p.approval, approval);
  await writeJson(root, p.entry, approved);
  await generateManaged(root);
  await writeReport(root, slug);
  const prResult = await (dependencies.prepare ?? preparePR)(
    root,
    slug,
    ciRecoveryUntil,
    decision.validUntil,
  );
  ensureValid();
  const pr = await (dependencies.readPR ?? pullRequest)(root, prResult.prNumber, runner);
  if (
    pr.headRefOid !== prResult.sha ||
    pr.headRefName !== decision.branch ||
    pr.files.some((f) => !decision.scope.includes(f.path)) ||
    !pr.files.some((f) => f.path === p.entry)
  )
    throw Error("PR/SHA/escopo divergem da decisão humana.");
  const current = await (dependencies.readSnapshot ?? snapshot)(root, runner);
  if (
    current.version.id !== baseline.version.id ||
    productionCommit(current.version) !== baselineCommit
  )
    throw Error("Baseline mudou durante a homologação; interromper.");
  const auth = authorizationSchema.parse({
    decision: "authorize-merge-and-deploy",
    repository,
    slug,
    contentSha256: decision.contentSha256,
    headSha: pr.headRefOid,
    scopeSha256: scopeHash(pr.files),
    productionCommit: baselineCommit,
    productionVersion: baseline.version.id,
    prNumber: pr.number,
    declaredBy: decision.declaredBy,
    declaration: decision.declaration,
    authorizedAt: decision.authorizedAt,
    validUntil: decision.validUntil,
  });
  await writeJson(root, authPath, auth, true);
  return (dependencies.execute ?? executeRelease)(root, slug, auth, {
    now,
    runner,
    ciRecoveryUntil,
  });
}
