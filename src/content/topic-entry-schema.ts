import { z } from "zod";
import { taxonomyCatalog } from "./taxonomy-catalog";

const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
export const topicEntryLocaleSchema = z.enum(["pt-BR", "en", "es"]);
export type TopicEntryLocale = z.infer<typeof topicEntryLocaleSchema>;
/** Persistent workflow identity; historical PT paths and hashes are unchanged. */
export function topicEntryKey(termId: string, locale: TopicEntryLocale = "pt-BR") {
  const slug = id.parse(termId.replace(/^tag:/, ""));
  return locale === "pt-BR" ? slug : `${locale}--${slug}`;
}
export function topicEntryIdentity(key: string) {
  id.parse(key);
  const parts = key.split("--");
  if (parts.length === 1) return { slug: key, locale: "pt-BR" as const };
  if (parts.length !== 2 || !["en", "es"].includes(parts[0]))
    throw Error("Identidade de verbete/idioma inválida.");
  return { slug: id.parse(parts[1]), locale: topicEntryLocaleSchema.parse(parts[0]) };
}
/** Only definition paragraphs count; hyphenated terms remain one whitespace-delimited word. */
export const definitionWordCount = (paragraphs: readonly string[]) =>
  paragraphs.join(" ").trim().match(/\S+/gu)?.length ?? 0;
export const topicEntryDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(value + "T00:00:00Z");
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
  }, "Data inválida.");
const sourceSchema = z.object({
  id,
  citation: z.string().min(10),
  url: z
    .string()
    .url()
    .refine((url) => new URL(url).protocol === "https:"),
});
const textBlock = z.object({
  paragraphs: z.array(z.string().min(25)).min(1),
  sourceIds: z.array(id).min(1),
});
const sectionSchema = textBlock.extend({
  id,
  kind: z.enum(["production", "context", "applications", "challenges", "example", "other"]),
  title: z.string().min(5),
});
export const topicEntrySchema = z
  .object({
    termId: z.string(),
    locale: topicEntryLocaleSchema,
    // No default: historical records and their approval hashes remain byte-for-byte compatible.
    format: z.enum(["compact", "full"]).optional(),
    status: z.enum(["prototype", "approved", "validated-translation"]),
    translationOf: z
      .object({
        sourceKey: id,
        contentSha256: z.string().regex(/^[a-f0-9]{64}$/),
        evidenceSha256: z.string().regex(/^[a-f0-9]{64}$/),
      })
      .strict()
      .optional(),
    sourceCheckedAt: topicEntryDateSchema,
    editorialReviewedAt: topicEntryDateSchema.nullable(),
    title: z.string().min(3),
    editorialClassification: z.string().trim().min(3).max(90),
    subtitle: z.string(),
    readingNote: z.string().min(20).optional(),
    definition: textBlock.extend({ title: z.string().min(5) }),
    sections: z.array(sectionSchema),
    sources: z.array(sourceSchema).min(1),
  })
  .superRefine((entry, ctx) => {
    if (
      entry.status === "validated-translation" &&
      (entry.locale === "pt-BR" || !entry.translationOf || entry.editorialReviewedAt !== null)
    )
      ctx.addIssue({
        code: "custom",
        message: "Tradução derivada exige origem PT e não possui revisão humana EN/ES.",
      });
    if (
      entry.translationOf &&
      (entry.locale === "pt-BR" ||
        entry.translationOf.sourceKey !== entry.termId.replace(/^tag:/, ""))
    )
      ctx.addIssue({
        code: "custom",
        message: "Origem da tradução incompatível com a identidade.",
      });
    if (entry.format === "compact") {
      if (entry.sections.length || entry.definition.paragraphs.length !== 1)
        ctx.addIssue({
          code: "custom",
          message: "Verbete compacto exige um único parágrafo e sections: [].",
        });
    } else {
      if (!entry.sections.length)
        ctx.addIssue({ code: "custom", message: "Verbete completo exige pelo menos uma seção." });
      if (entry.subtitle.length < 30)
        ctx.addIssue({
          code: "custom",
          message: "Verbete completo exige subtítulo com pelo menos 30 caracteres.",
        });
    }
    if (!taxonomyCatalog.some((term) => term.kind === "tag" && term.id === entry.termId))
      ctx.addIssue({ code: "custom", message: "Identificador de tag inexistente." });
    if (entry.status === "approved" && !entry.editorialReviewedAt)
      ctx.addIssue({
        code: "custom",
        message: "Verbete aprovado exige data da revisão editorial.",
      });
    const sources = new Set(entry.sources.map((source) => source.id));
    if (sources.size !== entry.sources.length)
      ctx.addIssue({ code: "custom", message: "Fonte duplicada." });
    const sections = entry.sections.map((section) => section.id);
    if (
      new Set(sections).size !== sections.length ||
      sections.some((name) => ["definicao", "fontes", "artigos-relacionados"].includes(name))
    )
      ctx.addIssue({ code: "custom", message: "Seção duplicada ou identificador reservado." });
    for (const block of [entry.definition, ...entry.sections])
      for (const sourceId of block.sourceIds)
        if (!sources.has(sourceId))
          ctx.addIssue({ code: "custom", message: "Citação sem fonte cadastrada." });
  });
export type TopicEntry = z.infer<typeof topicEntrySchema>;
export const isPublishableTopicEntry = (entry: { status?: string }) =>
  entry.status === "approved" || entry.status === "validated-translation";
