import { createHash } from "node:crypto";
import { z } from "zod";
import { meaningEvidenceSchema } from "../i18n-operations/editorial-policy";
import {
  topicEntrySchema,
  topicEntryDateSchema,
  type TopicEntry,
  topicEntryKey,
} from "../../src/content/topic-entry-schema";

export const slugSchema = z.string().regex(/^[a-z][a-z0-9-]*$/);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const day = topicEntryDateSchema;
export const digest = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
const today = (now: Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(now);
const canonical = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(canonical)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, value]) => [k, canonical(value)]),
        )
      : v;
export function parseEntry(raw: unknown) {
  const entry = topicEntrySchema.parse(raw);
  if (digest(canonical(raw)) !== digest(canonical(entry)))
    throw Error("Campos não suportados pelo schema; não descartar conteúdo silenciosamente.");
  return entry;
}
export function revision(entry: TopicEntry) {
  const { status: _status, editorialReviewedAt: _date, ...content } = entry;
  return digest(content);
}
export const evidenceSchema = z
  .object({
    contentSha256: hash,
    translationOrigin: z
      .object({
        sourceKey: slugSchema,
        contentSha256: hash,
        evidenceSha256: hash,
        sourceApprovalSha256: hash.optional(),
        run: hash,
        provider: z.literal("workers-ai-free-only"),
      })
      .strict()
      .optional(),
    sources: z.array(
      z
        .object({
          sourceId: z.string(),
          url: z.string().url(),
          checkedAt: day,
          result: z.enum(["verified", "limited", "failed"]),
          checkedBy: z.string().trim().min(3),
          evidence: z.string().trim().min(25),
          supportedBlocks: z.array(z.string()).min(1),
        })
        .strict(),
    ),
    unresolvedBlockers: z.array(z.string()),
  })
  .strict();
export const approvalSchema = z
  .object({
    decision: z.literal("approve-editorial-content"),
    slug: slugSchema,
    contentSha256: hash,
    evidenceSha256: hash,
    reviewedAt: day,
    declaredBy: z.string().trim().min(3),
    declaration: z.string().trim().min(25),
  })
  .strict();
export const automaticValidationSchema = z
  .object({
    decision: z.literal("validate-derived-translation"),
    slug: slugSchema,
    contentSha256: hash,
    evidenceSha256: hash,
    sourceApprovalSha256: hash,
    validatedAt: z.string().datetime(),
    method: z.literal("ai-assisted-grounded-comparison-and-language-v1"),
    humanReview: z.literal(false),
    certification: z.literal(false),
    run: hash,
    findings: meaningEvidenceSchema.shape.findings,
  })
  .strict();
export const editorialRecordSchema = z.union([approvalSchema, automaticValidationSchema]);
export const authorizationSchema = z
  .object({
    decision: z.literal("authorize-merge-and-deploy"),
    repository: z.literal("olavoli/sul-global-energiaesustentabilidade"),
    slug: slugSchema,
    contentSha256: hash,
    headSha: z.string().regex(/^[a-f0-9]{40}$/),
    scopeSha256: hash,
    productionCommit: z.string().regex(/^[a-f0-9]{40}$/),
    productionVersion: z.string().uuid(),
    prNumber: z.number().int().positive(),
    declaredBy: z.string().trim().min(3),
    declaration: z.string().trim().min(25),
    authorizedAt: z.string().datetime(),
    validUntil: z.string().datetime(),
  })
  .strict();
export type ReleaseAuthorization = z.infer<typeof authorizationSchema>;
export function sourceBlockers(entry: TopicEntry, raw: unknown, now: Date): string[] {
  const parsed = evidenceSchema.safeParse(raw);
  if (!parsed.success) return ["Evidências de fontes ausentes ou inválidas."];
  const e = parsed.data,
    errors = [...e.unresolvedBlockers];
  if (entry.sourceCheckedAt > today(now)) errors.push("Data de consulta futura.");
  if (e.contentSha256 !== revision(entry)) errors.push("Evidências pertencem a outra revisão.");
  const ids = e.sources.map((s) => s.sourceId);
  if (new Set(ids).size !== ids.length || ids.length !== entry.sources.length)
    errors.push("Exigir uma evidência individual para cada fonte.");
  for (const s of entry.sources) {
    const record = e.sources.find((r) => r.sourceId === s.id);
    if (!record || record.url !== s.url || record.result !== "verified") {
      errors.push(`Fonte ${s.id} pendente, limitada ou falhou; requer decisão documentada.`);
      continue;
    }
    if (record.checkedAt > today(now)) errors.push(`Consulta futura: ${s.id}.`);
    if (record.checkedAt > entry.sourceCheckedAt)
      errors.push(`Atualizar sourceCheckedAt: ${s.id}.`);
    for (const b of [entry.definition, ...entry.sections]) {
      if (b.sourceIds.includes(s.id)) {
        const blockId = "id" in b ? String(b.id) : "definicao";
        if (!record.supportedBlocks.includes(blockId))
          errors.push(`Fonte ${s.id} não conferida no bloco ${blockId}.`);
      }
    }
  }
  if (e.sources.some((s) => !entry.sources.some((r) => r.id === s.sourceId)))
    errors.push("Evidência de fonte desconhecida.");
  const blocks = [{ id: "definicao", ...entry.definition }, ...entry.sections];
  for (const block of blocks)
    if (new Set(block.sourceIds).size !== block.sourceIds.length)
      errors.push(`Citação duplicada no bloco ${block.id}.`);
  for (const source of entry.sources) {
    const used = blocks.filter((b) => b.sourceIds.includes(source.id)).map((b) => b.id);
    if (!used.length) errors.push(`Fonte ${source.id} não citada no texto.`);
    const proof = e.sources.find((s) => s.sourceId === source.id);
    if (proof?.supportedBlocks.some((b) => !used.includes(b)))
      errors.push(`Evidência de ${source.id} aponta para bloco sem essa citação.`);
  }
  return errors;
}
export function approvedEntry(
  raw: unknown,
  evidence: unknown,
  rawApproval: unknown,
  now: Date,
): TopicEntry {
  const entry = parseEntry(raw);
  const blockers = sourceBlockers(entry, evidence, now);
  if (automaticValidationSchema.safeParse(rawApproval).success) {
    const record = automaticValidationSchema.parse(rawApproval),
      proof = evidenceSchema.parse(evidence);
    if (
      !entry.translationOf ||
      entry.locale === "pt-BR" ||
      !proof.translationOrigin ||
      record.slug !== topicEntryKey(entry.termId, entry.locale) ||
      record.contentSha256 !== revision(entry) ||
      record.evidenceSha256 !== digest(proof) ||
      record.sourceApprovalSha256 !== proof.translationOrigin.sourceApprovalSha256 ||
      entry.translationOf.contentSha256 !== proof.translationOrigin.contentSha256 ||
      entry.translationOf.evidenceSha256 !== proof.translationOrigin.evidenceSha256 ||
      entry.translationOf.sourceKey !== proof.translationOrigin.sourceKey ||
      Date.parse(record.validatedAt) > +now ||
      !record.findings.length ||
      record.findings.some((f) => f.outcome !== "equivalent")
    )
      blockers.push("Validação automática ausente, divergente, futura ou inconclusiva.");
    if (blockers.length) throw Error(blockers.join("\n"));
    return topicEntrySchema.parse({
      ...entry,
      status: "validated-translation",
      editorialReviewedAt: null,
    });
  }
  if (entry.translationOf || entry.status === "validated-translation")
    throw Error(
      "Tradução derivada exige registro de validação automática, sem aprovação humana fictícia.",
    );
  const approval = approvalSchema.parse(rawApproval);
  if (
    approval.slug !== topicEntryKey(entry.termId, entry.locale) ||
    approval.contentSha256 !== revision(entry)
  )
    blockers.push("Aprovação não corresponde à revisão exata.");
  if (approval.evidenceSha256 !== digest(evidenceSchema.parse(evidence)))
    blockers.push("Evidências alteradas após aprovação.");
  if (approval.reviewedAt > today(now) || approval.reviewedAt < entry.sourceCheckedAt)
    blockers.push("Data de aprovação incompatível com a conferência das fontes.");
  if (blockers.length) throw Error(blockers.join("\n"));
  return topicEntrySchema.parse({
    ...entry,
    status: "approved",
    editorialReviewedAt: approval.reviewedAt,
  });
}
export interface PullRequest {
  number: number;
  state: string;
  headRefOid: string;
  mergeable: string;
  baseRefName: string;
  headRefName: string;
  files: { path: string }[];
  statusCheckRollup: { name: string; status: string; conclusion: string }[];
  mergeCommit?: { oid: string } | null;
}
export function scopeHash(files: { path: string }[]) {
  return digest(files.map((f) => f.path).sort());
}
export function releaseGate(
  raw: unknown,
  slug: string,
  contentHash: string,
  pr: PullRequest,
  now: Date,
  knownMerge?: string,
) {
  const a = authorizationSchema.parse(raw);
  if (
    a.slug !== slug ||
    a.contentSha256 !== contentHash ||
    a.headSha !== pr.headRefOid ||
    a.prNumber !== pr.number ||
    a.scopeSha256 !== scopeHash(pr.files)
  )
    throw Error("Autorização diverge do verbete, revisão, PR, SHA ou escopo.");
  if (
    +new Date(a.authorizedAt) > +now ||
    +new Date(a.validUntil) <= +now ||
    +new Date(a.validUntil) <= +new Date(a.authorizedAt)
  )
    throw Error("Autorização futura ou expirada.");
  if (pr.baseRefName !== "main") throw Error("PR deve apontar para main.");
  if (knownMerge) {
    if (pr.state !== "MERGED" || pr.mergeCommit?.oid !== knownMerge)
      throw Error("Merge anterior não reconciliado.");
  } else if (pr.state !== "OPEN" || pr.mergeable !== "MERGEABLE")
    throw Error("PR não está aberto e mesclável.");
  for (const name of ["quality", "visual"]) {
    const checks = pr.statusCheckRollup.filter((c) => c.name === name);
    if (
      checks.length !== 1 ||
      checks[0].status !== "COMPLETED" ||
      checks[0].conclusion !== "SUCCESS"
    )
      throw Error(`CI ${name} não aprovado no SHA final.`);
  }
  return a;
}
