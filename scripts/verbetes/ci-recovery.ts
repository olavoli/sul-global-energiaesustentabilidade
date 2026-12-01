import { optionalJson, writeJson } from "./store";

type Runner = (root: string, args: string[]) => Promise<string>;
/** One auditable retry of a proven infrastructure failure; never retries tests, merge or deploy. */
export async function recoverTransientCI(
  root: string,
  sha: string,
  validUntil: string,
  runner: Runner,
  now = () => new Date(),
) {
  if (!/^[a-f0-9]{40}$/.test(sha) || !(Date.parse(validUntil) > +now()))
    throw Error("Recuperação de CI sem autorização vigente.");
  const repo = "olavoli/sul-global-energiaesustentabilidade";
  const runs = JSON.parse(
    await runner(root, [
      "gh",
      "run",
      "list",
      "--repo",
      repo,
      "--commit",
      sha,
      "--workflow",
      "CI",
      "--json",
      "databaseId",
    ]),
  ) as { databaseId: number }[];
  if (runs.length !== 1) throw Error("Execução de CI ambígua; decisão necessária.");
  const run = JSON.parse(
    await runner(root, [
      "gh",
      "run",
      "view",
      String(runs[0].databaseId),
      "--repo",
      repo,
      "--json",
      "headSha,attempt,status,jobs",
    ]),
  ) as {
    headSha: string;
    attempt: number;
    status: string;
    jobs: {
      databaseId: number;
      name: string;
      conclusion: string;
      steps: { name: string; conclusion: string }[];
    }[];
  };
  if (run.headSha !== sha) throw Error("CI diverge do SHA autorizado.");
  // The PR check-rollup may lag behind the completed rerun. Let the caller refresh it.
  if (
    run.status === "completed" &&
    ["quality", "visual"].every(
      (name) =>
        run.jobs.filter((job) => job.name === name && job.conclusion === "success").length === 1,
    )
  )
    return true;
  const path = `.wrangler/verbetes/ci-recovery-${sha}.json`;
  const previous = (await optionalJson(root, path)) as { attempt: number; state: string } | null;
  if (previous) {
    if (previous.state !== "requested") throw Error("Resultado do rerun incerto; reconciliar.");
    if (run.attempt <= previous.attempt || run.status !== "completed") return true;
    throw Error("Tentativa transitória consumida; não repetir CI automaticamente.");
  }
  if (run.status !== "completed") return true;
  const failed = run.jobs.filter((j) => j.conclusion !== "success");
  const job = failed[0];
  if (
    run.attempt !== 1 ||
    failed.length !== 1 ||
    job?.name !== "visual" ||
    job.conclusion !== "failure" ||
    !run.jobs.some((j) => j.name === "quality" && j.conclusion === "success") ||
    job.steps.filter((s) => s.conclusion === "failure").length !== 1 ||
    !job.steps.some((s) => s.name === "Install Chromium" && s.conclusion === "failure") ||
    job.steps.some(
      (s) =>
        /captures|Visual behavior|Power article/.test(s.name) &&
        !["skipped", ""].includes(s.conclusion),
    ) ||
    job.steps
      .slice(job.steps.findIndex((s) => s.name === "Install Chromium") + 1)
      .some((s) => !s.name.startsWith("Post ") && !["skipped", ""].includes(s.conclusion))
  )
    return false;
  const logs = await runner(root, [
    "gh",
    "run",
    "view",
    "--job",
    String(job.databaseId),
    "--repo",
    repo,
    "--log-failed",
  ]);
  if (
    !/(Connection timed out|Temporary failure resolving|Connection failed|Could not wait for server fd - select)/i.test(
      logs,
    ) ||
    !/(Failed to fetch|Unable to fetch some archives)/i.test(logs) ||
    !/Failed to install browsers/i.test(logs)
  )
    return false;
  // Intent is durable before the external call: a lost response cannot cause another rerun.
  const receipt = {
    sha,
    run: runs[0].databaseId,
    job: job.databaseId,
    attempt: run.attempt,
    recordedAt: now().toISOString(),
    state: "started",
    evidence: logs,
  };
  if (!(Date.parse(validUntil) > +now())) throw Error("Autorização expirada antes do rerun.");
  await writeJson(root, path, receipt, true);
  if (!(Date.parse(validUntil) > +now())) throw Error("Autorização expirada antes do rerun.");
  await runner(root, ["gh", "run", "rerun", "--job", String(job.databaseId), "--repo", repo]);
  await writeJson(root, path, { ...receipt, state: "requested" });
  return true;
}
