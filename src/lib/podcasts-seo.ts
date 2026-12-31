import { podcastEpisodes } from "@/components/podcasts/episodes";
import { resolveCanonical, socialMeta } from "@/lib/seo";

export const PODCASTS_TITLE = "Sul Global — Podcasts";
export const PODCASTS_DESCRIPTION =
  "Podcasts do Sul Global sobre ciência, tecnologia e políticas públicas. Assista aos episódios no canal oficial e aprofunde a leitura nos artigos.";

export function podcastsPageHead() {
  const url = resolveCanonical("/podcasts");
  const list = {
    "@type": "ItemList",
    numberOfItems: podcastEpisodes.length,
    itemListElement: podcastEpisodes.map((episode, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "CreativeWork",
        name: episode.title,
        description: episode.summary,
        url: episode.videoUrl,
        image: resolveCanonical(episode.thumbnail),
        inLanguage: "pt-BR",
        datePublished: episode.publishedAt,
        ...(episode.articlePath ? { isBasedOn: resolveCanonical(episode.articlePath) } : {}),
      },
    })),
  };
  return {
    meta: [
      { title: PODCASTS_TITLE },
      { name: "description", content: PODCASTS_DESCRIPTION },
      ...socialMeta({
        title: PODCASTS_TITLE,
        description: PODCASTS_DESCRIPTION,
        path: "/podcasts",
        image: podcastEpisodes[0].thumbnail,
        imageAlt: podcastEpisodes[0].title,
        imageWidth: 1200,
        imageHeight: 675,
      }),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: PODCASTS_TITLE,
          description: PODCASTS_DESCRIPTION,
          url,
          inLanguage: "pt-BR",
          mainEntity: list,
        }).replace(/</g, "\\u003c"),
      },
    ],
  };
}
