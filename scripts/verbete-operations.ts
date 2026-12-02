import { legacyTopicEntries } from "../src/content/topic-entries-legacy";
import {
  topicEntrySchema,
  topicEntryLocaleSchema,
  topicEntryKey,
} from "../src/content/topic-entry-schema";
import { approvedEntry, authorizationSchema, revision, scopeHash } from "./verbetes/model";
import { decisionTemplate, publishApproved } from "./verbetes/publication";
import {
  paths,
  inspect,
  scaffold,
  readJson,
  writeJson,
  generateManaged,
  recordValidation,
  writeReport,
} from "./verbetes/store";
import {
  lock,
  validateLocal,
  preparePR,
  executeRelease,
  pullRequest,
  snapshot,
  productionCommit,
} from "./verbetes/commands";

/** Plans are read-only. Every mutation/external operation needs an explicit operation flag. */
export async function main(args: string[], root = process.cwd()) {
  args = args.filter((a) => a !== "--");
  const phase = args.shift();
  if (phase === "help" || !phase || args.includes("--help")) {
    console.log(
      "verbete:prepare --slug TAG [--locale pt-BR|en|es] [--create] [--format compact|full] [--validate]\nverbete:prepare --slug TAG_PT --translations [--execute-free]\nverbete:review --slug TAG --decision .wrangler/...json --publish\nAlternativas anteriores: review --approval docs/...json --apply --pr; release --authorization .wrangler/...json --execute\nSem flags de ação: somente relatório/plano. Um slug por operação; lote não implementado.",
    );
    return;
  }
  const options = new Map<string, string | boolean>();
  const values = new Set([
    "--slug",
    "--locale",
    "--approval",
    "--authorization",
    "--pr-number",
    "--format",
    "--decision",
  ]);
  const flags = new Set([
    "--create",
    "--validate",
    "--apply",
    "--pr",
    "--execute",
    "--publish",
    "--translations",
    "--execute-free",
  ]);
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (options.has(key)) throw Error("Opção repetida.");
    if (values.has(key)) {
      if (!args[i + 1] || args[i + 1].startsWith("--")) throw Error(`Valor ausente: ${key}.`);
      options.set(key, args[++i]);
    } else if (flags.has(key)) options.set(key, true);
    else throw Error(`Opção desconhecida: ${key}.`);
  }
  if (!["prepare", "review", "release"].includes(phase)) throw Error("Fase inválida.");
  const allowed: Record<string, string[]> = {
    prepare: [
      "--locale",
      "--slug",
      "--create",
      "--validate",
      "--format",
      "--translations",
      "--execute-free",
    ],
    review: [
      "--locale",
      "--slug",
      "--apply",
      "--approval",
      "--pr",
      "--validate",
      "--decision",
      "--publish",
    ],
    release: ["--locale", "--slug", "--authorization", "--execute", "--pr-number"],
  };
  if ([...options.keys()].some((key) => !allowed[phase].includes(key)))
    throw Error("Flag não permitida nesta fase.");
  if (
    options.has("--decision") !== options.has("--publish") ||
    (options.has("--publish") &&
      ["--apply", "--approval", "--pr", "--validate"].some((f) => options.has(f)))
  )
    throw Error(
      "Usar somente --decision ARQUIVO --publish para aprovação e publicação coordenadas.",
    );
  if (
    options.has("--format") &&
    (!options.has("--create") || !["compact", "full"].includes(String(options.get("--format"))))
  )
    throw Error("--format compact|full é permitido somente em prepare --create.");
  const inputSlug = String(options.get("--slug") ?? "");
  if (options.has("--execute-free") && !options.has("--translations"))
    throw Error("--execute-free exige --translations.");
  if (options.has("--translations")) {
    if (
      phase !== "prepare" ||
      [...options.keys()].some((k) => !["--slug", "--translations", "--execute-free"].includes(k))
    )
      throw Error("Tradução usa prepare --slug PT --translations [--execute-free].");
    const { prepareTranslations } = await import("./verbetes/translation");
    if (!options.has("--execute-free")) {
      const report = await prepareTranslations(root, inputSlug);
      console.log(JSON.stringify(report, null, 2));
      return report;
    }
    if (
      process.env.I18N_EXECUTION_MODE !== "free-only" ||
      process.env.I18N_OPERATIONS_ALLOW_PAID !== undefined ||
      process.env.I18N_AUTO_ALLOW_PAID !== undefined
    )
      throw Error("free-only-required");
    const account = process.env.I18N_OPERATIONS_CF_ACCOUNT_ID,
      token = process.env.I18N_OPERATIONS_CF_API_TOKEN,
      file = process.env.I18N_FREE_PLAN_CONFIRMATION_FILE;
    if (!account || !token || !file) throw Error("translation-activation-incomplete");
    const { cloudflareFreeQuota } = await import("./i18n-operations/free-provider");
    const confirmation = await readJson(root, file);
    const report = await lock(root, () =>
      prepareTranslations(root, inputSlug, {
        credentials: { account, token },
        freeQuota: cloudflareFreeQuota({ account, token }, undefined, confirmation),
      }),
    );
    console.log(JSON.stringify(report, null, 2));
    return report;
  }
  if (options.has("--locale") && inputSlug.includes("--"))
    throw Error("Não combinar chave qualificada com --locale.");
  const slug = options.has("--locale")
      ? topicEntryKey(inputSlug, topicEntryLocaleSchema.parse(options.get("--locale")))
      : inputSlug,
    p = paths(slug);
  if (options.has("--pr-number") && options.has("--execute"))
    throw Error("--pr-number serve somente ao plano; execução usa o PR da autorização humana.");
  if (legacyTopicEntries.some((e) => e.termId === "tag:" + slug))
    throw Error(
      "Verbete legado/publicado preservado. Migração de seu fluxo exige revisão específica.",
    );
  const print = () =>
    inspect(root, slug).then((r) => {
      console.log(
        JSON.stringify(
          phase === "prepare" && r.revision && r.evidenceSha256 && !r.blockers.length
            ? {
                ...r,
                publicationDecision: decisionTemplate(
                  slug,
                  r.revision,
                  r.evidenceSha256,
                  r.state === "validated-translation",
                ),
              }
            : r,
          null,
          2,
        ),
      );
      return r;
    });
  const mutations = ["--create", "--validate", "--apply", "--pr", "--execute", "--publish"].some(
    (f) => options.has(f),
  );
  if (!mutations) {
    const report = await print();
    if (phase === "release" && (options.has("--authorization") || options.has("--pr-number"))) {
      if (!["approved", "validated-translation"].includes(report.state) || report.blockers.length)
        throw Error("Concluir homologação antes de preparar o plano de release.");
      const number = options.has("--pr-number")
        ? Number(options.get("--pr-number"))
        : authorizationSchema.parse(await readJson(root, String(options.get("--authorization"))))
            .prNumber;
      if (!Number.isSafeInteger(number) || number <= 0) throw Error("Número de PR inválido.");
      const pr = await pullRequest(root, number);
      const before = await snapshot(root);
      console.log(
        JSON.stringify(
          {
            expectedContentSha256: report.revision,
            headSha: pr.headRefOid,
            scopeSha256: scopeHash(pr.files),
            productionVersion: before.version.id,
            productionCommit: productionCommit(before.version),
            stillRequires: [
              "decision authorize-merge-and-deploy",
              "declaredBy",
              "declaration",
              "authorizedAt",
              "validUntil",
            ],
            steps: [
              "build",
              "production:check",
              "production:dry-run",
              "deploy --keep-vars",
              "smoke:production",
              "public",
            ],
            execution: false,
          },
          null,
          2,
        ),
      );
    }
    return report;
  }
  return lock(root, async () => {
    if (phase === "review" && options.has("--publish")) {
      const result = await publishApproved(
        root,
        slug,
        await readJson(root, String(options.get("--decision"))),
      );
      console.log(JSON.stringify(result, null, 2));
      return result;
    }
    if (phase === "prepare" && options.has("--create"))
      await scaffold(
        root,
        slug,
        legacyTopicEntries.map((e) => e.termId),
        (options.get("--format") ?? "compact") as "compact" | "full",
      );
    let report = await inspect(root, slug);
    if (phase === "review" && options.has("--apply")) {
      if (!options.has("--approval"))
        throw Error("Declaração editorial explícita ausente. Nenhuma aprovação presumida.");
      const rawApproval = await readJson(root, String(options.get("--approval")));
      await (
        await import("./verbetes/translation")
      ).assertTranslationOrigin(root, slug, await readJson(root, p.evidence));
      const entry = approvedEntry(
        await readJson(root, p.entry),
        await readJson(root, p.evidence),
        rawApproval,
        new Date(),
      );
      // Partial filesystem failures fail closed on the next schema/provenance validation.
      await writeJson(root, p.approval, rawApproval);
      await writeJson(root, p.entry, entry);
      await generateManaged(root);
      await writeReport(root, slug);
      report = await inspect(root, slug);
    }
    if (options.has("--validate") || options.has("--pr") || options.has("--execute")) {
      if (report.blockers.length) throw Error(report.blockers.join("\n"));
    }
    if (options.has("--validate") && !options.has("--pr")) {
      await generateManaged(root);
      await validateLocal(root);
      await recordValidation(root, slug);
      await writeReport(root, slug);
    }
    if (phase === "review" && options.has("--pr")) {
      if (!["approved", "validated-translation"].includes(report.state))
        throw Error("PR de release exige estado approved e declaração válida.");
      console.log(JSON.stringify(await preparePR(root, slug), null, 2));
    }
    if (phase === "release" && options.has("--execute")) {
      if (
        !["approved", "validated-translation"].includes(report.state) ||
        !options.has("--authorization")
      )
        throw Error("Deploy/merge bloqueados sem aprovação e autorização independente.");
      const entry = topicEntrySchema.parse(await readJson(root, p.entry));
      if (revision(entry) !== report.revision) throw Error("Revisão mudou durante a operação.");
      console.log(
        JSON.stringify(
          await executeRelease(
            root,
            slug,
            await readJson(root, String(options.get("--authorization"))),
          ),
          null,
          2,
        ),
      );
    }
    return print();
  });
}
if (import.meta.main) {
  try {
    await main(process.argv.slice(2));
  } catch (error) {
    console.error(`[verbete] ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
