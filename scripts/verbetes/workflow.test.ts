import { expect, test } from "bun:test";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve, dirname, basename } from "node:path";
import { tmpdir } from "node:os";
import { fixture, fixtureNow } from "./fixtures";
import { approvedEntry, revision, sourceBlockers, releaseGate, digest } from "./model";
import { generateManaged, writeJson, paths, inspect, scaffold, safePath } from "./store";
import { runRelease, type ReleasePorts, type Event, type Step } from "./release";
import { bindingFingerprint, lock, releaseDeployArguments, artifactDigest } from "./commands";
import { main } from "../verbete-operations";
import { legacyTopicEntries } from "../../src/content/topic-entries-legacy";

async function temporary(fn: (root: string) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "sg-verbetes-"));
  if (dirname(resolve(root)) !== resolve(tmpdir()) || !basename(root).startsWith("sg-verbetes-"))
    throw Error("Cleanup fora do diretório de teste.");
  try {
    await fn(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
test("ausência de aprovação não promove protótipo", () => {
  const f = fixture();
  expect(() => approvedEntry(f.entry, f.evidence, undefined, fixtureNow)).toThrow();
  expect(f.entry.status).toBe("prototype");
});
test("aprovação é exata, não altera o conteúdo nem inventa data", () => {
  const f = fixture(),
    e = approvedEntry(f.entry, f.evidence, f.approval, fixtureNow);
  expect(e.status).toBe("approved");
  expect(e.editorialReviewedAt).toBe("2026-11-30");
  expect(revision(e)).toBe(revision(f.entry));
  expect(() =>
    approvedEntry(f.entry, f.evidence, { ...f.approval, reviewedAt: "2026-12-01" }, fixtureNow),
  ).toThrow("Data");
});
test("qualquer alteração no conteúdo ou evidência exige reconfirmação", () => {
  const f = fixture();
  expect(() =>
    approvedEntry(
      { ...f.entry, subtitle: f.entry.subtitle + " Alterado." },
      f.evidence,
      f.approval,
      fixtureNow,
    ),
  ).toThrow("revisão");
  expect(() =>
    approvedEntry(
      f.entry,
      {
        ...f.evidence,
        sources: [
          {
            ...f.evidence.sources[0],
            evidence: "Verificação modificada após a decisão editorial humana registrada.",
          },
        ],
      },
      f.approval,
      fixtureNow,
    ),
  ).toThrow("Evidências alteradas");
});
test("campos desconhecidos não são descartados silenciosamente", () => {
  const f = fixture();
  expect(() =>
    approvedEntry(
      { ...f.entry, scientificAppendix: "Conteúdo adicional não previsto" },
      f.evidence,
      f.approval,
      fixtureNow,
    ),
  ).toThrow("silenciosamente");
});
test("CLI aplica somente declaração fornecida e preserva os verbetes reais", () =>
  temporary(async (root) => {
    const f = fixture(),
      p = paths("centros-de-dados"),
      before = JSON.stringify(legacyTopicEntries);
    await writeJson(root, p.entry, f.entry);
    await writeJson(root, p.evidence, f.evidence);
    await expect(main(["review", "--slug", "centros-de-dados", "--apply"], root)).rejects.toThrow(
      "ausente",
    );
    await writeJson(root, "decision.json", f.approval);
    await main(
      ["review", "--slug", "centros-de-dados", "--approval", "decision.json", "--apply"],
      root,
    );
    expect((await inspect(root, "centros-de-dados", fixtureNow)).state).toBe("approved");
    await expect(
      main(["release", "--slug", "centros-de-dados", "--execute"], root),
    ).rejects.toThrow("independente");
    expect(JSON.stringify(legacyTopicEntries)).toBe(before);
  }));
test("deploy usa configuração oficial e keep-vars, sem migrações", () => {
  const args = releaseDeployArguments("SYNTHETIC TEST");
  expect(args.slice(0, 3)).toEqual(["bunx", "wrangler", "deploy"]);
  expect(args).toContain(".wrangler/production.generated.json");
  expect(args).toContain("--keep-vars");
  expect(args).not.toContain("--dry-run");
  expect(args).not.toContain("migrations");
});
test("recibo de validação fica obsoleto quando a revisão muda", () =>
  temporary(async (root) => {
    const f = fixture(),
      p = paths("centros-de-dados");
    await writeJson(root, p.entry, f.entry);
    await writeJson(root, p.evidence, f.evidence);
    await writeJson(root, ".wrangler/verbetes/centros-de-dados/validation.json", {
      revision: revision(f.entry),
      state: "prototype",
      evidenceSha256: digest(f.evidence),
      approvalSha256: digest(null),
      checks: ["SYNTHETIC RECEIPT"],
    });
    expect(typeof (await inspect(root, "centros-de-dados", fixtureNow)).localValidation).toBe(
      "object",
    );
    await writeJson(root, p.entry, { ...f.entry, subtitle: f.entry.subtitle + " Alterado." });
    expect(typeof (await inspect(root, "centros-de-dados", fixtureNow)).localValidation).toBe(
      "string",
    );
  }));
test("falha, limitação ou citação sem evidência bloqueia homologação", () => {
  const f = fixture();
  for (const result of ["failed", "limited"])
    expect(
      sourceBlockers(
        f.entry,
        { ...f.evidence, sources: [{ ...f.evidence.sources[0], result }] },
        fixtureNow,
      ).length,
    ).toBeGreaterThan(0);
  expect(
    sourceBlockers(
      f.entry,
      { ...f.evidence, sources: [{ ...f.evidence.sources[0], supportedBlocks: ["contexto"] }] },
      fixtureNow,
    ).join(),
  ).toContain("definicao");
  expect(
    sourceBlockers(
      f.entry,
      { ...f.evidence, unresolvedBlockers: ["Fato não confirmado"] },
      fixtureNow,
    ),
  ).toContain("Fato não confirmado");
});
test("scaffold não inventa ciência, fontes ou aprovação; publicado não é fixture mutável", () =>
  temporary(async (root) => {
    await scaffold(
      root,
      "centros-de-dados",
      legacyTopicEntries.map((e) => e.termId),
    );
    const report = await inspect(root, "centros-de-dados", fixtureNow);
    expect(report.state).toBe("prototype-incomplete");
    expect(report.approval).toBeNull();
    expect(report.blockers.length).toBeGreaterThan(0);
    await expect(scaffold(root, "centros-de-dados", [])).rejects.toThrow();
    await expect(
      scaffold(
        root,
        "agua-e-energia",
        legacyTopicEntries.map((e) => e.termId),
      ),
    ).rejects.toThrow("existente");
    await expect(scaffold(root, "fotocatalise", [])).rejects.toThrow("inexistente");
  }));
test("índice público exclui protótipos e rejeita revisão alterada ou data falsificada", () =>
  temporary(async (root) => {
    const f = fixture(),
      p = paths("centros-de-dados");
    await writeJson(root, p.entry, f.entry);
    expect(await generateManaged(root, false, fixtureNow)).toHaveLength(0);
    const e = approvedEntry(f.entry, f.evidence, f.approval, fixtureNow);
    await writeJson(root, p.entry, e);
    await writeJson(root, p.evidence, f.evidence);
    await writeJson(root, p.approval, f.approval);
    expect(await generateManaged(root, false, fixtureNow)).toHaveLength(1);
    await generateManaged(root, true, fixtureNow);
    expect(
      await readFile(join(root, "src/content/generated/topic-entries.ts"), "utf8"),
    ).not.toContain("declaredBy");
    await writeJson(root, p.entry, { ...e, title: "Revisão científica alterada" });
    await expect(generateManaged(root, false, fixtureNow)).rejects.toThrow("revisão");
    await writeJson(root, p.entry, { ...e, editorialReviewedAt: "2026-11-29" });
    await expect(generateManaged(root, false, fixtureNow)).rejects.toThrow("Data administrativa");
  }));
test("caminhos fora do projeto e lote implícito são recusados", () =>
  temporary(async (root) => {
    expect(() => paths("cobre,agua-e-energia")).toThrow();
    await expect(safePath(root, "../outside.json", false)).rejects.toThrow("fora");
  }));
test("lock impede operações concorrentes sem remover lock alheio", () =>
  temporary(async (root) => {
    let unlock!: () => void;
    const hold = new Promise<void>((r) => {
      unlock = r;
    });
    let started!: () => void;
    const entered = new Promise<void>((r) => {
      started = r;
    });
    const first = lock(root, async () => {
      started();
      await hold;
    });
    await entered;
    await expect(lock(root, async () => {})).rejects.toThrow("concorrente");
    unlock();
    await first;
    await lock(root, async () => {});
  }));
function simulation(fail?: Step) {
  const f = fixture(),
    events: Event[] = [],
    calls: Step[] = [];
  const ports: ReleasePorts = {
    now: () => fixtureNow,
    pr: async () => f.pr,
    record: async (e) => {
      events.push(e);
    },
    run: async (step) => {
      calls.push(step);
      if (step === fail) throw Error("SYNTHETIC FAILURE");
      if (step === "merge") {
        f.pr.state = "MERGED";
        f.pr.mergeCommit = { oid: "b".repeat(40) };
        return f.pr.mergeCommit.oid;
      }
      return step === "build" ? "e".repeat(64) : "SYNTHETIC RESULT";
    },
  };
  const input = {
    slug: "centros-de-dados",
    contentHash: revision(f.entry),
    authorization: f.authorization,
    history: [] as Event[],
  };
  return { f, events, calls, ports, input };
}
test("merge e deploy bloqueados sem autorização independente", async () => {
  const s = simulation();
  await expect(runRelease({ ...s.input, authorization: undefined }, s.ports)).rejects.toThrow();
  expect(s.calls).toEqual([]);
});
test("CI falho, SHA, escopo e autorização expirada bloqueiam antes do merge", () => {
  const f = fixture();
  for (const pr of [
    { ...f.pr, headRefOid: "c".repeat(40) },
    { ...f.pr, files: [] },
    {
      ...f.pr,
      statusCheckRollup: [{ name: "quality", status: "COMPLETED", conclusion: "FAILURE" }],
    },
  ])
    expect(() =>
      releaseGate(f.authorization, "centros-de-dados", revision(f.entry), pr, fixtureNow),
    ).toThrow();
  expect(() =>
    releaseGate(
      { ...f.authorization, validUntil: "2026-11-30T11:30:00Z" },
      "centros-de-dados",
      revision(f.entry),
      f.pr,
      fixtureNow,
    ),
  ).toThrow("expirada");
});
test("falha de build interrompe sem dry-run, deploy ou smoke", async () => {
  const s = simulation("build");
  await expect(runRelease(s.input, s.ports)).rejects.toThrow("build");
  expect(s.calls).not.toContain("check");
  expect(s.calls).not.toContain("dry-run");
  expect(s.calls).not.toContain("deploy");
});
test("build sem prova de artefato também bloqueia dry-run", async () => {
  const s = simulation(),
    run = s.ports.run;
  s.ports.run = async (step, context) => (step === "build" ? "" : run(step, context));
  await expect(runRelease(s.input, s.ports)).rejects.toThrow("integridade");
  expect(s.calls).not.toContain("dry-run");
  expect(s.calls).not.toContain("deploy");
});
test("artefato real vazio é rejeitado e mudança de arquivo altera seu hash", () =>
  temporary(async (root) => {
    await mkdir(join(root, ".output/server"), { recursive: true });
    await mkdir(join(root, ".output/public"), { recursive: true });
    const entry = join(root, ".output/server/index.mjs");
    await writeFile(entry, "");
    await expect(artifactDigest(root)).rejects.toThrow("vazio");
    await writeFile(entry, "// SYNTHETIC FIXTURE");
    const before = await artifactDigest(root);
    await writeFile(join(root, ".output/public/test.txt"), "SYNTHETIC ASSET");
    expect(await artifactDigest(root)).not.toBe(before);
  }));
test("journal inválido não é ignorado na retomada", async () => {
  const s = simulation();
  await expect(runRelease({ ...s.input, history: [{} as Event] }, s.ports)).rejects.toThrow();
  expect(s.calls).toEqual([]);
});
test("dry-run só inicia depois de build concluído e check aprovado", async () => {
  const s = simulation();
  let finish!: () => void, entered!: () => void;
  const started = new Promise<void>((r) => {
    entered = r;
  });
  const hold = new Promise<void>((r) => {
    finish = r;
  });
  const run = s.ports.run;
  s.ports.run = async (step, context) => {
    if (step === "build") {
      entered();
      await hold;
    }
    return run(step, context);
  };
  const result = runRelease(s.input, s.ports);
  await started;
  expect(s.calls).not.toContain("check");
  expect(s.calls).not.toContain("dry-run");
  expect(s.calls).not.toContain("deploy");
  finish();
  await result;
  expect(s.calls.slice(s.calls.indexOf("build"))).toEqual([
    "build",
    "check",
    "dry-run",
    "deploy",
    "smoke",
    "public",
  ]);
});
test("falha de check/dry-run não alcança deploy", async () => {
  for (const fail of ["check", "dry-run"] as const) {
    const s = simulation(fail);
    await expect(runRelease(s.input, s.ports)).rejects.toThrow(fail);
    expect(s.calls).not.toContain("deploy");
  }
});
test("retomada antes do deploy repete gates e não repete merge confirmado", async () => {
  const s = simulation("dry-run");
  await expect(runRelease(s.input, s.ports)).rejects.toThrow();
  const again = simulation();
  again.f.pr = s.f.pr;
  again.ports.pr = async () => s.f.pr;
  await runRelease({ ...again.input, history: s.events }, again.ports);
  expect(again.calls).not.toContain("merge");
  expect(again.calls).toContain("build");
  expect(again.calls).toContain("check");
  expect(again.calls).toContain("dry-run");
});
test("timeout/resultado incerto de merge ou deploy nunca provoca repetição", async () => {
  for (const step of ["merge", "deploy"] as const) {
    const s = simulation(step);
    await expect(runRelease(s.input, s.ports)).rejects.toThrow("incerto");
    const count = s.calls.length;
    await expect(runRelease({ ...s.input, history: s.events }, s.ports)).rejects.toThrow(
      /reconciliar|incerto/,
    );
    expect(s.calls).toHaveLength(count);
  }
});
test("falha posterior ao deploy também proíbe segundo envio", async () => {
  const s = simulation("smoke");
  await expect(runRelease(s.input, s.ports)).rejects.toThrow("smoke");
  await expect(runRelease({ ...s.input, history: s.events }, s.ports)).rejects.toThrow(
    "Deploy já tentado",
  );
});
test("mudança de autorização/CI antes do deploy bloqueia a operação externa", async () => {
  const s = simulation(),
    run = s.ports.run;
  s.ports.run = async (step, context) => {
    const result = await run(step, context);
    if (step === "dry-run") s.f.pr.headRefOid = "c".repeat(40);
    return result;
  };
  await expect(runRelease(s.input, s.ports)).rejects.toThrow("Autorização diverge");
  expect(s.calls).not.toContain("deploy");
});
test("fingerprint preserva bindings, nomes dos secrets e valores das vars, sem expô-los", () => {
  const before = {
    id: "fixture",
    resources: {
      script_runtime: { compatibility_date: "2026-09-24", compatibility_flags: ["nodejs_compat"] },
      bindings: [
        { name: "ASSETS", type: "assets" },
        { name: "NEWSROOM_DB", type: "d1", id: "SYNTHETIC" },
        { name: "TEST_SECRET", type: "secret_text" },
        { name: "ENABLED", type: "plain_text", text: "false" },
      ],
    },
  };
  expect(bindingFingerprint(before)).toBe(
    bindingFingerprint({
      ...before,
      resources: { ...before.resources, bindings: [...before.resources.bindings].reverse() },
    }),
  );
  expect(bindingFingerprint(before)).not.toBe(
    bindingFingerprint({
      ...before,
      resources: { ...before.resources, bindings: before.resources.bindings.slice(1) },
    }),
  );
});
