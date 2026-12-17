import { discoveryTopics, searchDiscovery } from "@/content/discovery";
import { internationalEntryCopy } from "@/content/international-entry";
import { DiscoveryCard } from "./DiscoveryCard";
import type { TranslationLocale } from "@/content/translation-schema";

export function TranslationCatalog({
  locale,
  query,
  category,
  tag,
}: {
  locale: TranslationLocale;
  query: string;
  category?: string;
  tag?: string;
}) {
  const articles = searchDiscovery(locale, query, { category, tag });
  const topics = discoveryTopics(locale).filter((t) => t.articles.length > 0);
  const en = locale === "en";
  const editorial = internationalEntryCopy[locale];
  // Promote one existing sentence, keeping its remainder in the full context without duplication.
  const regionalParagraph = editorial.sections[0].paragraphs[0];
  const sentenceEnd = regionalParagraph.indexOf(". ") + 1;
  const regionalLead = regionalParagraph.slice(0, sentenceEnd);
  const regionalRemainder = regionalParagraph.slice(sentenceEnd).trimStart();
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 md:py-10" lang={locale}>
      <header className="max-w-4xl">
        <h1 className="font-serif text-3xl font-bold leading-tight md:text-4xl">
          {editorial.title}
        </h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">{regionalLead}</p>
      </header>
      <details className="mt-4 max-w-3xl border-b border-border pb-4">
        <summary className="cursor-pointer rounded-sm py-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          {editorial.contextLabel}
        </summary>
        <section aria-labelledby={`editorial-context-${locale}`} className="pt-4">
          <h2 id={`editorial-context-${locale}`} className="font-serif text-2xl font-semibold">
            {editorial.subtitle}
          </h2>
          {editorial.introduction.map((paragraph) => (
            <p key={paragraph} className="mt-4 leading-relaxed">
              {paragraph}
            </p>
          ))}
          {editorial.sections.map((section, sectionIndex) => (
            <section key={section.title} className="mt-6">
              <h3 className="font-serif text-xl font-semibold">{section.title}</h3>
              {section.paragraphs.map((paragraph, paragraphIndex) => (
                <p key={paragraph} className="mt-3 leading-relaxed">
                  {sectionIndex === 0 && paragraphIndex === 0 ? regionalRemainder : paragraph}
                </p>
              ))}
            </section>
          ))}
          <p className="mt-6 text-sm text-muted-foreground">
            {en
              ? "These are localised summaries, not full translations. Each card identifies the language of the full article. For Portuguese articles, you can use your browser’s translation feature. Images may contain Portuguese text."
              : "Estos son resúmenes localizados, no traducciones completas. Cada tarjeta indica el idioma del artículo completo. Para los artículos en portugués, puede utilizar la traducción del navegador. Las imágenes pueden contener texto en portugués."}{" "}
            <a href="/" lang="pt-BR" className="underline">
              Português
            </a>
          </p>
        </section>
      </details>
      <h2 className="mb-4 mt-8 font-serif text-2xl font-semibold">{editorial.collectionTitle}</h2>
      <nav
        aria-label={en ? "Browse categories" : "Explorar categorías"}
        className="mb-8 flex flex-wrap gap-x-5 gap-y-3 text-sm"
      >
        {topics
          .filter((t) => t.term.kind === "category")
          .map((t) => (
            <a key={t.term.id} href={t.path} className="underline underline-offset-4">
              {t.label}
            </a>
          ))}
      </nav>
      <form action={`/${locale}`} method="get" role="search" className="mb-8 flex flex-wrap gap-2">
        <label htmlFor="translation-search">
          {en ? "Search these articles" : "Buscar en estos artículos"}
        </label>
        <input
          id="translation-search"
          name="q"
          defaultValue={query}
          maxLength={120}
          className="min-w-0 rounded border border-border bg-background px-3 py-2"
        />
        {(["category", "tag"] as const).map((kind) => (
          <label key={kind} className="flex min-w-0 max-w-full flex-col gap-1 text-sm">
            {kind === "category" ? (en ? "Category" : "Categoría") : en ? "Topic" : "Tema"}
            <select
              name={kind}
              defaultValue={kind === "category" ? (category ?? "") : (tag ?? "")}
              className="max-w-full rounded border border-border bg-background px-3 py-2"
            >
              <option value="">{en ? "All" : "Todos"}</option>
              {topics
                .filter((t) => t.term.kind === kind)
                .map((t) => (
                  <option key={t.term.id} value={t.slug}>
                    {t.label}
                  </option>
                ))}
            </select>
          </label>
        ))}
        <button className="rounded border border-border px-3 py-2">
          {en ? "Search" : "Buscar"}
        </button>
      </form>
      {articles.length ? (
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <DiscoveryCard key={article.id} article={article} locale={locale} />
          ))}
        </div>
      ) : (
        <p role="status">
          {en
            ? "No articles match this selection. Try another topic or search term."
            : "Ningún artículo coincide con esta selección. Pruebe otro tema o término de búsqueda."}
        </p>
      )}
    </section>
  );
}
