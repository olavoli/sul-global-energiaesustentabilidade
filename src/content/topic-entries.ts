import { legacyTopicEntries } from "./topic-entries-legacy";
import { managedTopicEntries } from "./generated/topic-entries";
import type { TopicEntry } from "./topic-entry-schema";
import { taxonomyCatalog } from "./taxonomy-catalog";
import type { TopicEntryLocale } from "./topic-entry-schema";
import { isPublishableTopicEntry } from "./topic-entry-schema";
export { topicEntrySchema, type TopicEntry } from "./topic-entry-schema";
export const topicEntries: readonly TopicEntry[] = [...legacyTopicEntries, ...managedTopicEntries];
export function getTopicEntry(
  slug: string,
  locale: TopicEntryLocale = "pt-BR",
  entries: readonly TopicEntry[] = topicEntries,
): TopicEntry | undefined {
  const term = taxonomyCatalog.find((t) => t.kind === "tag" && t.editions[locale].slug === slug);
  return entries.find(
    (entry) =>
      entry.termId === term?.id && entry.locale === locale && isPublishableTopicEntry(entry),
  );
}
