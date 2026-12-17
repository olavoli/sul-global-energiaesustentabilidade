import { discoveryArticles } from "../content/discovery";
import { internationalEntryCopy } from "../content/international-entry";
import { ogLocales } from "../content/i18n";
import { siteConfig } from "../config/site";
import type { TranslationLocale } from "../content/translation-schema";
import { resolveCanonical, socialMeta } from "./seo";
/** Equivalent EN/ES entry pages are alternates; summary cards never advertise full article translations. */
export function discoveryHead(
  locale: TranslationLocale,
  filtered: boolean,
  enabled = siteConfig.indexingEnabled,
) {
  const path = `/${locale}`;
  const editorial = internationalEntryCopy[locale];
  const title = editorial.title;
  const description = editorial.seoDescription;
  const articles = discoveryArticles(locale);
  const indexable = enabled && !filtered && articles.length >= 2;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: !enabled
          ? "noindex, nofollow"
          : filtered || articles.length < 2
            ? "noindex, follow"
            : "index, follow",
      },
      ...socialMeta({ title, description, path, locale: ogLocales[locale] }),
    ],
    links: [
      { rel: "canonical", href: resolveCanonical(path) },
      ...(indexable
        ? (["en", "es"] as const)
            .filter((language) => discoveryArticles(language).length >= 2)
            .map((language) => ({
              rel: "alternate",
              hrefLang: language,
              href: resolveCanonical(`/${language}`),
            }))
        : []),
    ],
    scripts: filtered
      ? []
      : [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              url: resolveCanonical(path),
              name: title,
              description,
              inLanguage: locale,
              isPartOf: { "@type": "WebSite", name: siteConfig.name, url: resolveCanonical("/") },
              publisher: {
                "@type": "Organization",
                name: siteConfig.name,
                url: resolveCanonical("/"),
              },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: articles.length,
                itemListElement: articles.map((article, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: article.title,
                  url: resolveCanonical(article.canonicalUrl ?? `/artigo/${article.slug}`),
                })),
              },
            }),
          },
        ],
  };
}
