import type { ContentLocale } from "./translation-schema";
import { getTopicEntry, type TopicEntry } from "./topic-entries";
import copperRevision from "./topic-indexing/cobre-approved-revision.json";

export const MIN_TAG_ARTICLES_FOR_INDEXING = 2;

export interface SelectiveTagApproval {
  termId: string;
  locale: "pt-BR";
  authorized: boolean;
  approvedRevision: TopicEntry;
  editorialApprovalEvidence: string;
  originalContentEvidence: string;
  referenceVerificationEvidence: string;
  referencesVerified: boolean;
  openBlockers: readonly string[];
  seo: { title: string; description: string };
}

/** Individual authorization, based on the documented approval and the exact approved revision.
 * No registration or status field alone grants the exception. Only Cobre is authorized.
 */
export const selectiveTagApprovals: readonly SelectiveTagApproval[] = [
  {
    termId: "tag:cobre",
    locale: "pt-BR",
    authorized: true,
    approvedRevision: copperRevision as TopicEntry,
    editorialApprovalEvidence: "docs/editorial/tag-verbetes/release-aprovado-2026-11-27.md",
    originalContentEvidence:
      "docs/editorial/tag-verbetes/etapa6/evidencias-cobre.md#originalidade-e-aprovacao",
    referenceVerificationEvidence:
      "docs/editorial/tag-verbetes/etapa6/evidencias-cobre.md#fontes-e-bloqueios",
    referencesVerified: true,
    openBlockers: [],
    seo: {
      title: "Cobre: propriedades, usos elétricos e reciclagem — Sul Global",
      description:
        "Conheça as propriedades do cobre, seu papel em fios, motores e redes elétricas e os desafios da mineração, da recuperação e da reciclagem.",
    },
  },
];

/** The immutable snapshot binds administrative evidence to all content, sources and review fields.
 * Comparing the complete JSON avoids introducing a server-only hash dependency into browser code.
 */
export function verifiedTagApproval(
  slug: string,
  locale: ContentLocale = "pt-BR",
  entry: TopicEntry | undefined = getTopicEntry(slug),
  approvals: readonly SelectiveTagApproval[] = selectiveTagApprovals,
): SelectiveTagApproval | undefined {
  if (
    locale !== "pt-BR" ||
    !entry ||
    entry.termId !== "tag:" + slug ||
    entry.locale !== locale ||
    entry.status !== "approved" ||
    !entry.editorialReviewedAt
  )
    return;
  const matches = approvals.filter((a) => a.termId === entry.termId && a.locale === locale);
  if (matches.length !== 1) return;
  const a = matches[0];
  if (
    !a.authorized ||
    !a.referencesVerified ||
    a.openBlockers.length ||
    !a.editorialApprovalEvidence.trim() ||
    !a.originalContentEvidence.trim() ||
    !a.referenceVerificationEvidence.trim() ||
    !a.seo.title.trim() ||
    !a.seo.description.trim() ||
    JSON.stringify(entry) !== JSON.stringify(a.approvedRevision)
  )
    return;
  const sources = new Set(entry.sources.map((s) => s.id));
  const blocks = [entry.definition, ...entry.sections];
  if (
    !entry.definition.paragraphs.length ||
    !entry.sections.some((s) => s.kind === "context") ||
    !sources.size ||
    blocks.some(
      (b) =>
        !b.paragraphs.length || !b.sourceIds.length || b.sourceIds.some((id) => !sources.has(id)),
    )
  )
    return;
  return a;
}

/** Counts must be deduplicated, real published articles in the requested language. */
export function isTagIndexable(
  slug: string,
  publishedCount: number,
  locale: ContentLocale = "pt-BR",
) {
  return (
    publishedCount >= MIN_TAG_ARTICLES_FOR_INDEXING ||
    (publishedCount >= 1 && !!verifiedTagApproval(slug, locale))
  );
}
