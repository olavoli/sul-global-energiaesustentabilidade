import { legacyTopicEntries } from "./topic-entries-legacy";
import { managedTopicEntries } from "./generated/topic-entries";
import type { TopicEntry } from "./topic-entry-schema";
export { topicEntrySchema, type TopicEntry } from "./topic-entry-schema";
export const topicEntries: readonly TopicEntry[] = [...legacyTopicEntries, ...managedTopicEntries];
export function getTopicEntry(slug: string): TopicEntry | undefined {
  return topicEntries.find((entry) => entry.termId === "tag:" + slug);
}
