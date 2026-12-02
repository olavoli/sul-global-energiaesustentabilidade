import { verifiedTagApproval } from "../content/tag-indexing";
import { siteConfig } from "../config/site";
import { resolveCanonical, socialMeta, breadcrumbJsonLd } from "./seo";
import { taxonomyAlternates, type LocalizedTopic } from "../content/taxonomy-topics";
import type { TranslationRecord } from "../content/translation-schema";
import { ogLocales } from "../content/i18n";
import { getTopicEntry, topicEntries, type TopicEntry } from "../content/topic-entries";
export function taxonomyHead(
  topic: LocalizedTopic | undefined,
  enabled = siteConfig.indexingEnabled,
  records?: readonly TranslationRecord[],
  entries: readonly TopicEntry[] = topicEntries,
) {
  if (!topic)
    return {
      meta: [{ title: "Not found — Sul Global" }, { name: "robots", content: "noindex, follow" }],
    };
  const { locale, label, path, indexable, term } = topic;
  const editorial =
    term.kind === "tag" ? verifiedTagApproval(term.editions[locale].slug, locale)?.seo : undefined;
  const entry =
    locale !== "pt-BR" && term.kind === "tag"
      ? getTopicEntry(topic.slug, locale, entries)
      : undefined;
  const title = editorial?.title ?? `${entry?.title ?? label} — Sul Global`;
  const description =
    editorial?.description ?? entry?.definition.paragraphs[0] ?? topic.description;
  const home = locale === "en" ? "Home" : locale === "es" ? "Inicio" : "Início";
  return {
    meta: [
      { title: title },
      { name: "description", content: description },
      {
        name: "robots",
        content: !enabled ? "noindex, nofollow" : indexable ? "index, follow" : "noindex, follow",
      },
      ...socialMeta({
        title: title,
        description,
        path,
        locale: ogLocales[locale],
      }),
    ],
    links: [
      { rel: "canonical", href: resolveCanonical(path) },
      ...(indexable && locale === "pt-BR"
        ? taxonomyAlternates(term, records).map((a) => ({
            rel: "alternate",
            hrefLang: a.locale,
            href: resolveCanonical(a.path),
          }))
        : []),
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          breadcrumbJsonLd([
            { name: home, path: locale === "pt-BR" ? "/" : `/${locale}` },
            { name: label, path },
          ]),
        ),
      },
    ],
  };
}
