import { topicEntryIdentity } from "../../src/content/topic-entry-schema";
import { taxonomyCatalog } from "../../src/content/taxonomy-catalog";
import { discoveryTopics } from "../../src/content/discovery";
import { getTagTopic } from "../../src/content/tags";
import { tagPageHead } from "../../src/lib/tag-seo";
import { taxonomyHead } from "../../src/lib/taxonomy-seo";

/** Reuse public loaders' catalog and metadata, including summary/full-text language distinctions. */
export function workflowTopic(key: string) {
  const { slug, locale } = topicEntryIdentity(key);
  if (locale === "pt-BR") {
    const topic = getTagTopic(slug);
    return topic && { ...topic, path: `/tag/${slug}`, head: tagPageHead(topic, true) };
  }
  const term = taxonomyCatalog.find((t) => t.kind === "tag" && t.id === `tag:${slug}`);
  const topic = discoveryTopics(locale).find((t) => t.term.id === term?.id);
  return topic && { ...topic, head: taxonomyHead(topic, true) };
}
