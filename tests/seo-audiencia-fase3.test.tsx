import { podcastsPageHead } from "../src/lib/podcasts-seo";
import { podcastNavItem } from "../src/components/navigation/nav-items";
import { expect, test } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { articleRecords } from "../src/content/generated/articles";
import { getArticleBySlug, getPublishedArticles } from "../src/content/repository";
import { taxonomyCatalog } from "../src/content/taxonomy-catalog";
import { getPublishedTagTopics } from "../src/content/tags";
import { discoveryTopics } from "../src/content/discovery";
import { topicEntries } from "../src/content/topic-entries";
import { publishedTranslations } from "../src/content/i18n";
import { generateSitemap, generateRobots } from "../src/lib/distribution";
import { articleJsonLd, resolveCanonical, socialMeta } from "../src/lib/seo";
import { articleFrontmatterSchema } from "../src/content/schema";
import { airConditioningSeoProposal as proposal } from "../src/content/seo-proposals/air-conditioning";
import { PodcastsPage } from "../src/components/podcasts/PodcastsPage";
import { podcastEpisodes, PODCAST_CHANNEL_URL } from "../src/components/podcasts/episodes";
import baseline from "./fixtures/seo-phase2-preservation.json";
import redirectRule from "./fixtures/www-redirect-proposal.json";

const root = resolve(import.meta.dir, "..");

test("ART-023 altera exclusivamente a descrição autorizada e mantém SEO, corpo e histórico", () => {
  const record = articleRecords.find((a) => a.slug === proposal.slug)!;
  expect(record.title).toBe(proposal.title);
  expect(record.seoTitle).toBe(proposal.seoTitle);
  expect(record.canonicalUrl).toBe(proposal.canonicalPath);
  expect(record.seoDescription).toBe(proposal.proposedDescription);
  expect(record.seoDescription).toHaveLength(154);
  expect(articleFrontmatterSchema.safeParse(record).success).toBe(true);
  const article = getArticleBySlug(proposal.slug)!;
  expect(articleJsonLd(article).description).toBe(proposal.proposedDescription);
  expect(articleJsonLd(article).headline).toBe(proposal.title);
  expect(articleJsonLd(article).mainEntityOfPage).toEndWith(proposal.canonicalPath);
  const meta = socialMeta({
    title: proposal.seoTitle,
    description: article.seoDescription!,
    path: proposal.canonicalPath,
  });
  expect(meta).toContainEqual({
    property: "og:description",
    content: proposal.proposedDescription,
  });
  expect(meta).toContainEqual({ property: "og:title", content: proposal.seoTitle });
  expect(meta).toContainEqual({
    name: "twitter:description",
    content: proposal.proposedDescription,
  });
});

test("podcasts reutiliza quatro VideoCards e somente o canal institucional, sem players/scripts", () => {
  const html = renderToStaticMarkup(createElement(PodcastsPage));
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html.match(/data-editorial-auxiliary="true"/g)).toHaveLength(4);
  expect(html).not.toMatch(/<iframe|<script|autoplay|<audio|<video/);
  expect(PODCAST_CHANNEL_URL).toBe("https://www.youtube.com/@sulges2050");
  const youtubeLinks = [...html.matchAll(/href="(https:\/\/www.youtube.com[^"]+)"/g)].map(
    (m) => m[1],
  );
  expect(new Set(youtubeLinks)).toEqual(
    new Set([PODCAST_CHANNEL_URL, ...podcastEpisodes.map((e) => e.videoUrl)]),
  );
  for (const episode of podcastEpisodes) {
    expect(existsSync(resolve(root, "public", episode.thumbnail.slice(1)))).toBe(true);
    if (episode.articlePath) {
      expect(getArticleBySlug(episode.articlePath.slice(8))).toBeDefined();
      expect(html).toContain(`href="${episode.articlePath}"`);
    }
    expect(html).toContain(`aria-label="Abrir vídeo no YouTube: ${episode.title}"`);
  }
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain('href="#episodios"');
});

test("podcasts acrescenta somente a rota proposta ao sitemap, sem mudar traduções ou noindex", () => {
  expect(existsSync(resolve(root, "src/routes/podcasts.tsx"))).toBe(true);
  expect(readFileSync(resolve(root, "src/routes/podcasts.tsx"), "utf8")).toContain(
    'createFileRoute("/podcasts")',
  );
  expect(getPublishedArticles()).toHaveLength(43);
  expect(publishedTranslations()).toHaveLength(2);
  expect(topicEntries).toHaveLength(9);
  expect(taxonomyCatalog.filter((t) => t.kind === "tag")).toHaveLength(143);
  const pt = getPublishedTagTopics();
  expect(pt).toHaveLength(108);
  expect(pt.filter((t) => t.indexable)).toHaveLength(45);
  for (const locale of ["en", "es"] as const) {
    const tags = discoveryTopics(locale).filter((t) => t.term.kind === "tag" && t.articles.length);
    expect(tags).toHaveLength(108);
    expect(tags.filter((t) => t.indexable)).toHaveLength(44);
  }
  const xml = generateSitemap(getPublishedArticles());
  expect(xml.match(/<loc>/g)).toHaveLength(211);
  expect(xml.match(/<loc>[^<]*\/podcasts<\/loc>/g)).toHaveLength(1);
  expect(generateSitemap(getPublishedArticles(), false)).not.toContain("/podcasts");
  expect(xml).not.toContain("/busca");
  expect(xml).not.toContain("/admin");
  expect(generateRobots(true)).toContain("Allow: /");
});

test("baseline histórico preservado byte a byte, salvo a descrição e a entrada sitemap autorizadas", () => {
  for (const [file, expected] of Object.entries(baseline.normalizedTextHashes)) {
    let bytes = readFileSync(resolve(root, file), "utf8").replace(/\r\n/g, "\n");
    // Reverse only the explicitly authorised delta, then compare the original hash.
    // The historic fixture is immutable; changing any other byte still fails.
    if (
      file === `content/articles/${proposal.slug}.mdx` ||
      file === "src/content/generated/articles.ts"
    ) {
      expect(bytes.split(proposal.proposedDescription)).toHaveLength(2);
      bytes = bytes.replace(proposal.proposedDescription, proposal.currentDescription);
    }
    if (file === "src/lib/distribution.ts") {
      expect(bytes.split('    "/podcasts",\n')).toHaveLength(2);
      bytes = bytes.replace('    "/podcasts",\n', "");
    }
    expect(createHash("sha256").update(bytes).digest("hex"), file).toBe(expected);
  }
});

test("materiais binários históricos também permanecem intactos", () => {
  for (const [file, expected] of Object.entries(baseline.binaryHashes)) {
    expect(
      createHash("sha256")
        .update(readFileSync(resolve(root, file)))
        .digest("hex"),
      file,
    ).toBe(expected);
  }
});

test("preview existente permanece local/noindex e bloqueia os relatórios privados", () => {
  const source = readFileSync(resolve(root, "scripts/visual/preview-server.ts"), "utf8");
  expect(source).toContain('host: "127.0.0.1"');
  expect(source).toContain('"X-Robots-Tag", "noindex, nofollow, noarchive"');
  expect(source).toContain('resolve(root, ".wrangler/**")');
  expect(source).toContain('"seo-phase2"');
});

// Test-only simulation of the proposed edge rule, not a runtime redirect or deployed guarantee.
function proposedDestination(input: string) {
  const url = new URL(input);
  if (url.hostname !== "www.sulglobalenergia.com.br") return null;
  url.protocol = "https:";
  url.hostname = "sulglobalenergia.com.br";
  url.port = "";
  return url.href;
}

test("regra WWW é só proposta: hostname exato,301,caminho/query preservados,sem ativação", () => {
  expect(redirectRule.enabled).toBe(false);
  expect(redirectRule.expression).toBe('(http.host eq "www.sulglobalenergia.com.br")');
  expect(redirectRule.action_parameters.from_value.status_code).toBe(301);
  expect(redirectRule.action_parameters.from_value.preserve_query_string).toBe(true);
  expect(redirectRule.action_parameters.from_value.target_url.expression).toBe(
    'concat("https://sulglobalenergia.com.br", http.request.uri.path)',
  );
  for (const scheme of ["http", "https"]) {
    for (const suffix of [
      "/",
      "/en",
      "/es/",
      "/en/?utm_source=chatgpt.com&x=1&x=2",
      "/artigo/%24slug",
      "/busca?q=%C3%A1gua+energia&next=https%3A%2F%2Fexample.com",
      "/tag/energia?empty=&flag&x=%2F",
    ]) {
      expect(proposedDestination(`${scheme}://www.sulglobalenergia.com.br${suffix}`)).toBe(
        `https://sulglobalenergia.com.br${suffix}`,
      );
    }
  }
  expect(proposedDestination("https://sulglobalenergia.com.br/en")).toBeNull();
  expect(proposedDestination("https://social.sulglobalenergia.com.br/")).toBeNull();
  expect(proposedDestination("https://www.example.com/")).toBeNull();
});

test("podcasts tem canonical próprio, CollectionPage e ItemList, sem inventar traduções ou datas", () => {
  const head = podcastsPageHead();
  expect(head.links).toEqual([{ rel: "canonical", href: resolveCanonical("/podcasts") }]);
  expect(head.meta).toContainEqual({ title: "Sul Global — Podcasts" });
  expect(head.meta).toContainEqual({ property: "og:url", content: resolveCanonical("/podcasts") });
  expect(head.meta.some((m) => "name" in m && m.name === "robots")).toBe(false);
  expect(head.scripts).toHaveLength(1);
  const json = JSON.parse(head.scripts[0].children);
  expect(json["@type"]).toBe("CollectionPage");
  expect(json.inLanguage).toBe("pt-BR");
  expect(json.mainEntity["@type"]).toBe("ItemList");
  expect(json.mainEntity.numberOfItems).toBe(4);
  expect(json.mainEntity.itemListElement.map((i: { position: number }) => i.position)).toEqual([
    1, 2, 3, 4,
  ]);
  for (const [index, element] of json.mainEntity.itemListElement.entries()) {
    expect(element.item.url).toBe(podcastEpisodes[index].videoUrl);
    const episode = podcastEpisodes[index];
    if (episode.articlePath)
      expect(element.item.isBasedOn).toBe(resolveCanonical(episode.articlePath));
    else expect(element.item).not.toHaveProperty("isBasedOn");
    expect(element.item.datePublished).toBe(episode.publishedAt);
    expect(element.item).not.toHaveProperty("duration");
  }
  expect(head.links.some((l) => l.rel === "alternate")).toBe(false);
});

test("menu principal e móvel compartilham link podcasts em português", () => {
  expect(podcastNavItem).toEqual({ label: "Podcasts", to: "/podcasts" });
  for (const file of [
    "src/components/layout/SiteHeader.tsx",
    "src/components/navigation/MobileMenu.tsx",
  ]) {
    const source = readFileSync(resolve(root, file), "utf8");
    expect(source).toContain("to={podcastNavItem.to}");
    expect(source).toContain('lang="pt-BR"');
  }
});
