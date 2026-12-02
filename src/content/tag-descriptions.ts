import descriptions from "./tag-descriptions.json";
import type { ContentLocale } from "./translation-schema";

/** Short editorial introductions, independent from scientific entries and SEO eligibility. */
export const tagDescriptions: readonly {
  termId: string;
  descriptions: Record<ContentLocale, string>;
}[] = descriptions;

export function tagEditorialDescription(termId: string, locale: ContentLocale): string | undefined {
  return tagDescriptions.find((entry) => entry.termId === termId)?.descriptions[locale];
}
