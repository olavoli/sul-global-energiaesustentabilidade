import { Container } from "../layout/Container";
import { ArticleCard } from "./ArticleCard";
import { DiscoveryCard } from "./DiscoveryCard";
import type { DiscoveryArticle } from "../../content/discovery";
import { EditorialBreadcrumb } from "../navigation/EditorialBreadcrumb";
import type { LocalizedTopic } from "../../content/taxonomy-topics";
import { getTopicEntry, type TopicEntry } from "../../content/topic-entries";
import { TopicEntryContent } from "./TopicEntryContent";
import { topicEntryCopy } from "../../content/topic-entry-copy";
import { tagEditorialDescription } from "../../content/tag-descriptions";
/** Shared language-specific category/tag view; drafts are excluded by its loader. */
export function TaxonomyPage({
  topic,
  entry = topic.term.kind === "tag" ? getTopicEntry(topic.slug, topic.locale) : undefined,
}: {
  topic: LocalizedTopic;
  entry?: TopicEntry;
}) {
  // Explicit entries support isolated previews; public lookup returns only approved records.
  if (entry && (entry.termId !== topic.term.id || entry.locale !== topic.locale))
    throw Error("Verbete não corresponde ao termo/idioma da página.");
  const compact = entry?.format === "compact";
  const copy = topicEntryCopy(topic.locale);
  const en = topic.locale === "en",
    es = topic.locale === "es";
  const home = en ? "Home" : es ? "Inicio" : "Início";
  const kind =
    topic.term.kind === "category" ? (en ? "Category" : "Categoria") : en ? "Topic" : "Tema";
  return (
    <Container className="py-12">
      <header className={compact ? "mb-4" : "mb-10 border-b border-border pb-8"}>
        <EditorialBreadcrumb
          items={[
            {
              label: home,
              content: <a href={topic.locale === "pt-BR" ? "/" : `/${topic.locale}`}>{home}</a>,
            },
          ]}
          current={topic.label}
        />
        <span className="overline text-primary">{entry?.editorialClassification ?? kind}</span>
        <h1 className="mt-2 break-words font-serif text-4xl font-bold tracking-tight md:text-5xl">
          {entry?.title ?? topic.label}
        </h1>
        {!compact && (
          <p className="mt-3 max-w-2xl text-muted-foreground md:text-lg">
            {entry?.subtitle ??
              tagEditorialDescription(topic.term.id, topic.locale) ??
              topic.description}
          </p>
        )}
        {!entry && (en || es) && (
          <p className="mt-3 text-sm text-muted-foreground">
            {en
              ? "Localized titles and summaries. Each card identifies the language of the full article."
              : "Títulos y resúmenes localizados. Cada tarjeta indica el idioma del artículo completo."}
          </p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          {topic.articles.length}{" "}
          {en ? "published articles" : es ? "artículos publicados" : "artigos publicados"}
        </p>
      </header>
      {entry && (
        <>
          {entry.status === "prototype" && (
            <p className="mb-4 text-sm text-muted-foreground">
              {en
                ? "Local prototype · editorial approval pending"
                : es
                  ? "Prototipo local · aprobación editorial pendiente"
                  : "Protótipo local · aguardando aprovação editorial"}
            </p>
          )}
          <TopicEntryContent entry={entry} />
          <h2
            id="artigos-relacionados"
            className="mb-4 mt-6 scroll-mt-32 font-serif text-2xl font-semibold"
          >
            {copy.related}
          </h2>
          {(en || es) && (
            <p className="mb-5 text-sm text-muted-foreground">
              {en
                ? "Each card identifies the language of the full article."
                : "Cada tarjeta indica el idioma del artículo completo."}
            </p>
          )}
        </>
      )}
      {topic.articles.length ? (
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {topic.articles.map((a, i) =>
            "fullTextLocale" in a && (topic.locale === "en" || topic.locale === "es") ? (
              <DiscoveryCard
                key={a.id}
                article={a as DiscoveryArticle}
                locale={topic.locale}
                eager={i < 3}
              />
            ) : (
              <ArticleCard key={a.id} article={a} eager={i < 3} />
            ),
          )}
        </div>
      ) : (
        <p role="status">
          {en
            ? "No articles published in this category yet."
            : es
              ? "Todavía no hay artículos publicados en esta categoría."
              : "Nenhum artigo publicado nesta categoria ainda."}
        </p>
      )}
    </Container>
  );
}
