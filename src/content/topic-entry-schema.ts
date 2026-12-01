import { z } from "zod";
import { taxonomyCatalog } from "./taxonomy-catalog";

const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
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
    locale: z.literal("pt-BR"),
    // No default: historical records and their approval hashes remain byte-for-byte compatible.
    format: z.enum(["compact", "full"]).optional(),
    status: z.enum(["prototype", "approved"]),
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
    if (entry.format === "compact") {
      const words = definitionWordCount(entry.definition.paragraphs);
      if (
        entry.sections.length ||
        entry.definition.paragraphs.length !== 1 ||
        words < 80 ||
        words > 100
      )
        ctx.addIssue({
          code: "custom",
          message: "Verbete compacto exige um parágrafo de 80 a 100 palavras e sections: [].",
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
