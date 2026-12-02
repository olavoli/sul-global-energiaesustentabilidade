import { readFile, writeFile, mkdir, readdir, realpath, rename, lstat } from "node:fs/promises";
import { join, resolve, relative, isAbsolute, dirname } from "node:path";
import {
  topicEntrySchema,
  topicEntryIdentity,
  topicEntryKey,
  type TopicEntry,
  isPublishableTopicEntry,
} from "../../src/content/topic-entry-schema";
import { taxonomyCatalog } from "../../src/content/taxonomy-catalog";
import { legacyTopicEntries } from "../../src/content/topic-entries-legacy";
import {
  slugSchema,
  approvedEntry,
  editorialRecordSchema,
  evidenceSchema,
  revision,
  digest,
  sourceBlockers,
  parseEntry,
} from "./model";

export const managedDirectory = "content/topic-entries";
export const generatedPath = "src/content/generated/topic-entries.ts";
export const paths = (slug: string) => {
  slugSchema.parse(slug);
  topicEntryIdentity(slug);
  return {
    entry: `${managedDirectory}/${slug}.json`,
    evidence: `docs/editorial/verbetes/${slug}/evidence.json`,
    approval: `docs/editorial/verbetes/${slug}/approval.json`,
  };
};
export async function safePath(root: string, path: string, existing = true) {
  const base = await realpath(root),
    target = resolve(base, path);
  const within = (p: string) => {
    const rel = relative(base, p);
    if (rel.startsWith("..") || isAbsolute(rel)) throw Error("Caminho fora do repositório.");
  };
  within(target);
  if (existing) within(await realpath(target));
  else {
    let parent = dirname(target);
    while (true) {
      try {
        within(await realpath(parent));
        break;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
        parent = dirname(parent);
      }
    }
    try {
      if ((await lstat(target)).isSymbolicLink()) throw Error("Destino symlink recusado.");
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  }
  return target;
}
export async function readJson(root: string, path: string): Promise<unknown> {
  return JSON.parse((await readFile(await safePath(root, path), "utf8")).replace(/^\uFEFF/, ""));
}
export async function optionalJson(root: string, path: string) {
  try {
    return await readJson(root, path);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw e;
  }
}
export async function writeJson(root: string, path: string, value: unknown, exclusive = false) {
  const target = await safePath(root, path, false);
  await mkdir(dirname(target), { recursive: true });
  if (exclusive) await writeFile(target, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
  else {
    const temporary = target + ".verbete-pending";
    await writeFile(temporary, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
    await rename(temporary, target);
  }
}
export async function inspect(root: string, slug: string, now = new Date()) {
  const p = paths(slug),
    raw = await optionalJson(root, p.entry);
  const identity = topicEntryIdentity(slug);
  const term = taxonomyCatalog.find((t) => t.kind === "tag" && t.id === "tag:" + identity.slug);
  const blockers: string[] = [];
  if (!term) blockers.push("Termo ausente na taxonomia; não criar tag automaticamente.");
  const parsed = topicEntrySchema.safeParse(raw);
  if (!parsed.success)
    blockers.push("Protótipo ausente ou incompleto; preencher conteúdo e fontes reais.");
  if (parsed.success && topicEntryKey(parsed.data.termId, parsed.data.locale) !== slug)
    blockers.push("Identidade do arquivo divergente.");
  const evidence = await optionalJson(root, p.evidence),
    approval = await optionalJson(root, p.approval);
  const validation = (await optionalJson(root, `.wrangler/verbetes/${slug}/validation.json`)) as
    | { revision?: string; state?: string; evidenceSha256?: string; approvalSha256?: string }
    | undefined;
  const active = (await optionalJson(root, `.wrangler/verbetes/${slug}/active.json`)) as
    | { contentSha256?: string; phase?: string }
    | undefined;
  if (parsed.success) {
    try {
      parseEntry(raw);
    } catch (error) {
      blockers.push((error as Error).message);
    }
    blockers.push(...sourceBlockers(parsed.data, evidence, now));
    if (evidenceSchema.safeParse(evidence).success) {
      try {
        await (await import("./translation")).assertTranslationOrigin(root, slug, evidence);
      } catch (error) {
        blockers.push((error as Error).message);
      }
    }
    if (isPublishableTopicEntry(parsed.data)) {
      try {
        const checked = approvedEntry(parsed.data, evidence, approval, now);
        if (checked.editorialReviewedAt !== parsed.data.editorialReviewedAt)
          blockers.push("Data diverge da decisão registrada.");
      } catch (e) {
        blockers.push("Aprovação inválida: " + (e as Error).message);
      }
    }
  }
  return {
    slug,
    locale: identity.locale,
    state: parsed.success ? parsed.data.status : "prototype-incomplete",
    revision: parsed.success ? revision(parsed.data) : null,
    evidenceSha256: evidenceSchema.safeParse(evidence).success
      ? digest(evidenceSchema.parse(evidence))
      : null,
    sources: parsed.success ? parsed.data.sources.map((s) => ({ id: s.id, url: s.url })) : [],
    approval: editorialRecordSchema.safeParse(approval).success ? approval : null,
    requiredApprovals: {
      editorial:
        parsed.success && parsed.data.translationOf
          ? "Original PT-BR aprovado por pessoa; tradução IA e validação automática rastreáveis. Sem segunda aprovação humana."
          : "Declaração humana explícita vinculada à revisão e às evidências.",
      publication:
        "Permissão expressa de publicação com escopo e validade; pode integrar a decisão científica. PR/SHA são vinculados após validação.",
    },
    localValidation:
      validation &&
      parsed.success &&
      validation.revision === revision(parsed.data) &&
      validation.state === parsed.data.status &&
      validation.evidenceSha256 ===
        digest(
          evidenceSchema.safeParse(evidence).success ? evidenceSchema.parse(evidence) : null,
        ) &&
      validation.approvalSha256 === digest(approval ?? null)
        ? validation
        : "Não registrada para este estado/revisão; executar novamente. Nunca substitui CI no SHA final.",
    blockers,
    release: active ?? "Nenhum deployment registrado por este fluxo.",
    next: blockers.length
      ? "Resolver pendências; nenhuma publicação permitida."
      : active?.contentSha256 === (parsed.success ? revision(parsed.data) : null)
        ? active.phase === "validated"
          ? "Publicação verificada; não repetir deploy."
          : "Pós-validação pendente; reconciliar sem repetir deploy."
        : parsed.data && isPublishableTopicEntry(parsed.data)
          ? "Preparar PR e exigir CI; release exige autorização independente."
          : "Solicitar declaração humana vinculada aos hashes; executar review --apply somente depois.",
  };
}
export async function recordValidation(root: string, slug: string) {
  const report = await inspect(root, slug);
  await writeJson(root, `.wrangler/verbetes/${slug}/validation.json`, {
    revision: report.revision,
    state: report.state,
    evidenceSha256: report.evidenceSha256,
    approvalSha256: digest(report.approval),
    completedAt: new Date().toISOString(),
    checks: [
      "content:validate",
      "testes locais de fluxo/schema/SEO/produção (suíte integral obrigatória no CI)",
      "typecheck",
      "lint",
      "build production",
    ],
  });
}
export async function writeReport(root: string, slug: string) {
  const p = paths(slug),
    entry = parseEntry(await readJson(root, p.entry)),
    report = await inspect(root, slug);
  const evidence = evidenceSchema.safeParse(await optionalJson(root, p.evidence));
  const lines = [
    `# Dossiê científico e editorial — ${entry.title}`,
    "",
    `Estado: ${entry.status}. Revisão exata: ${revision(entry)}.`,
    "",
    entry.subtitle,
    "",
    `Classificação: ${entry.editorialClassification}. Fontes consultadas em: ${entry.sourceCheckedAt}.`,
    "",
    ...[entry.definition, ...entry.sections].flatMap((b) => [
      "## " + b.title,
      "",
      ...b.paragraphs.flatMap((text) => [text, ""]),
      "Fontes: " + b.sourceIds.join(", "),
      "",
    ]),
    "## Fontes e evidências",
    "",
    ...entry.sources.flatMap((source) => {
      const proof = evidence.success
        ? evidence.data.sources.find((s) => s.sourceId === source.id)
        : undefined;
      return [
        `### ${source.id}`,
        source.citation,
        source.url,
        "",
        proof
          ? `${proof.result}; consulta ${proof.checkedAt}; responsável declarado: ${proof.checkedBy}; blocos: ${proof.supportedBlocks.join(", ")}.`
          : "Evidência pendente.",
        proof?.evidence ?? "",
        "",
      ];
    }),
    "## Gates e decisões",
    "",
    "Registro editorial: aprovação humana ou validação automática identificada; não é autorização de publicação:",
    "```json",
    JSON.stringify(report.approval, null, 2),
    "```",
    "",
    "Validação local registrada (não substitui CI no SHA final):",
    "```json",
    JSON.stringify(report.localValidation, null, 2),
    "```",
    "",
    "Pendências: " +
      (report.blockers.join("; ") ||
        "Nenhuma nos controles documentais locais; publicação ainda exige autorização independente e CI."),
    "",
    "Próxima ação: " + report.next,
    "",
  ];
  const target = await safePath(root, `docs/editorial/verbetes/${slug}/report.md`, false);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, lines.join("\n"));
}
export async function scaffold(
  root: string,
  slug: string,
  legacyIds: string[],
  format: "compact" | "full" = "full",
) {
  const identity = topicEntryIdentity(slug);
  const term = taxonomyCatalog.find((t) => t.kind === "tag" && t.id === "tag:" + identity.slug);
  if (!term) throw Error("Tag inexistente; cadastro automático proibido.");
  if (identity.locale === "pt-BR" && legacyIds.includes(term.id))
    throw Error("Verbete existente preservado; não usar como fixture ou sobrescrever.");
  const p = paths(slug);
  const titles = ["Contexto e importância", "Aplicações", "Desafios e limitações"];
  // An incomplete scaffold is deliberately NOT schema-valid scientific content.
  await writeJson(
    root,
    p.entry,
    {
      termId: term.id,
      locale: identity.locale,
      ...(format === "compact" ? { format } : {}),
      status: "prototype",
      sourceCheckedAt: null,
      editorialReviewedAt: null,
      title: term.editions[identity.locale].label,
      editorialClassification: "",
      subtitle: "",
      definition: { title: "Definição científica", paragraphs: [], sourceIds: [] },
      sections:
        format === "compact"
          ? []
          : titles.map((title, i) => ({
              id: ["contexto", "aplicacoes", "desafios"][i],
              kind: "other",
              title,
              paragraphs: [],
              sourceIds: [],
            })),
      sources: [],
    },
    true,
  );
}
export async function generateManaged(root: string, check = false, now = new Date()) {
  let names: string[] = [];
  try {
    names = (await readdir(join(root, managedDirectory))).filter((n) => n.endsWith(".json")).sort();
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
  }
  const entries: TopicEntry[] = [];
  for (const name of names) {
    const slug = name.slice(0, -5),
      p = paths(slug),
      raw = await readJson(root, p.entry);
    if (legacyTopicEntries.some((e) => topicEntryKey(e.termId, e.locale) === slug))
      throw Error("Cadastro gerenciado não pode substituir verbete existente.");
    const identity = raw as { termId: string; locale: TopicEntry["locale"]; status?: string };
    if (topicEntryKey(identity.termId, identity.locale) !== slug)
      throw Error("Identidade divergente no cadastro.");
    if (identity.status === "prototype") continue;
    const entry = parseEntry(raw);
    await (
      await import("./translation")
    ).assertTranslationOrigin(root, slug, await readJson(root, p.evidence));
    if (topicEntryKey(entry.termId, entry.locale) !== slug)
      throw Error("Identidade divergente no cadastro.");
    const approved = approvedEntry(
      entry,
      await readJson(root, p.evidence),
      await readJson(root, p.approval),
      now,
    );
    if (entry.editorialReviewedAt !== approved.editorialReviewedAt)
      throw Error("Data administrativa diverge da aprovação.");
    entries.push(approved);
  }
  const { format, resolveConfig } = await import("prettier");
  const text = await format(
    `// Generated by scripts/verbetes/generate.ts; do not edit.\nimport type { TopicEntry } from "../topic-entry-schema";\nexport const managedTopicEntries: readonly TopicEntry[] = ${JSON.stringify(entries)};\n`,
    { ...(await resolveConfig(join(root, generatedPath))), parser: "typescript" },
  );
  const target = await safePath(root, generatedPath, false);
  await mkdir(dirname(target), { recursive: true });
  if (check) {
    if ((await readFile(target, "utf8")) !== text) throw Error("Índice de verbetes desatualizado.");
  } else await writeFile(target, text);
  return entries;
}
