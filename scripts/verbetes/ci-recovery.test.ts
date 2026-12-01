import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { recoverTransientCI } from "./ci-recovery";
import { fixtureNow } from "./fixtures";

async function setup() {
  const root = await mkdtemp(join(tmpdir(), "sg-ci-recovery-")),
    sha = "a".repeat(40);
  const calls: string[][] = [];
  const run = {
    headSha: sha,
    attempt: 1,
    status: "completed",
    jobs: [
      { databaseId: 1, name: "quality", conclusion: "success", steps: [] },
      {
        databaseId: 2,
        name: "visual",
        conclusion: "failure",
        steps: [
          { name: "Install Chromium", conclusion: "failure" },
          { name: "Visual behavior and candidate captures", conclusion: "skipped" },
        ],
      },
    ],
  };
  let logs =
    "Install Chromium: Connection timed out. E: Failed to fetch Ubuntu packages. Failed to install browsers";
  let loseResponse = false;
  const runner = async (_root: string, args: string[]) => {
    calls.push(args);
    if (args[2] === "list") return JSON.stringify([{ databaseId: 99 }]);
    if (args.includes("--log-failed")) return logs;
    if (args[2] === "view") return JSON.stringify(run);
    if (loseResponse) throw Error("Resposta perdida");
    return "";
  };
  return {
    root,
    sha,
    run,
    calls,
    runner,
    recover: () => recoverTransientCI(root, sha, "2026-11-30T14:00:00Z", runner, () => fixtureNow),
    setLogs: (text: string) => {
      logs = text;
    },
    loseResponse: () => {
      loseResponse = true;
    },
    cleanup: () => rm(root, { recursive: true, force: true }),
  };
}

test("CI: uma tentativa por SHA, exclusivamente no job visual comprovadamente transitório", async () => {
  const f = await setup();
  try {
    expect(await f.recover()).toBe(true);
    expect(await f.recover()).toBe(true); // GitHub has not yet reflected the new attempt.
    expect(f.calls.filter((a) => a[2] === "rerun")).toEqual([
      ["gh", "run", "rerun", "--job", "2", "--repo", "olavoli/sul-global-energiaesustentabilidade"],
    ]);
    f.run.attempt = 2;
    await expect(f.recover()).rejects.toThrow("consumida");
    expect(f.calls.filter((a) => a[2] === "rerun")).toHaveLength(1);
    f.run.jobs[1].conclusion = "success";
    expect(await f.recover()).toBe(true);
    expect(f.calls.filter((a) => a[2] === "rerun")).toHaveLength(1);
  } finally {
    await f.cleanup();
  }
});

for (const bad of ["assertion", "tests-started", "quality", "sha", "second-attempt", "expired"]) {
  test(`CI: não recuperar ${bad}`, async () => {
    const f = await setup();
    try {
      if (bad === "assertion") f.setLogs("Error: expect(value).toBe(expected). Test failed");
      if (bad === "tests-started") f.run.jobs[1].steps[1].conclusion = "failure";
      if (bad === "quality") f.run.jobs[0].conclusion = "failure";
      if (bad === "sha") f.run.headSha = "b".repeat(40);
      if (bad === "second-attempt") f.run.attempt = 2;
      if (bad === "expired")
        await expect(
          recoverTransientCI(f.root, f.sha, "2026-11-30T11:00:00Z", f.runner, () => fixtureNow),
        ).rejects.toThrow();
      else if (bad === "sha") await expect(f.recover()).rejects.toThrow("SHA");
      else expect(await f.recover()).toBe(false);
      expect(f.calls.some((a) => a[2] === "rerun")).toBe(false);
    } finally {
      await f.cleanup();
    }
  });
}

test("CI: resposta incerta exige reconciliação; nunca repete rerun", async () => {
  const f = await setup();
  try {
    f.loseResponse();
    await expect(f.recover()).rejects.toThrow("Resposta perdida");
    await expect(f.recover()).rejects.toThrow("incerto");
    expect(f.calls.filter((a) => a[2] === "rerun")).toHaveLength(1);
  } finally {
    await f.cleanup();
  }
});
