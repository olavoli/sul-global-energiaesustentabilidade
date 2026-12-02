import { topicEntryKey } from "../../src/content/topic-entry-schema";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { approvedEntry, revision } from "./model";
import { paths, readJson, writeJson } from "./store";
import { getPublishedTagTopics } from "../../src/content/tags";
import { workflowTopic } from "./topic";
import { topicEntryReviewText } from "../../src/content/topic-entry-copy";
import { discoveryTopics } from "../../src/content/discovery";
import type { SmokeFetcher } from "../production-smoke";

const origin = "https://sulglobalenergia.com.br";
const escaped = (s: string) => renderToStaticMarkup(createElement("span", null, s)).slice(6, -7);
export async function verifyPublic(root: string, slug: string, fetcher: SmokeFetcher = fetch) {
  const p = paths(slug),
    entry = approvedEntry(
      await readJson(root, p.entry),
      await readJson(root, p.evidence),
      await readJson(root, p.approval),
      new Date(),
    );
  if (topicEntryKey(entry.termId, entry.locale) !== slug)
    throw Error("Identidade pública divergente.");
  await (
    await import("./translation")
  ).assertTranslationOrigin(root, slug, await readJson(root, p.evidence));
  const topic = workflowTopic(slug);
  if (!topic || !topic.articles.length)
    throw Error("Não há artigos publicados associados; não publicar página vazia.");
  const response = await fetcher(origin + topic.path, { signal: AbortSignal.timeout(30_000) });
  if (response.status !== 200) throw Error(`Verbete público HTTP ${response.status}.`);
  const html = await response.text();
  if (
    !html.includes(escaped(topicEntryReviewText(entry))) ||
    /Protótipo local|Local prototype|Prototipo local/.test(html)
  )
    throw Error("Estado editorial público divergente.");
  if ((html.match(/id="fonte-[^"]+"/g) ?? []).length !== entry.sources.length)
    throw Error("Quantidade de referências divergente.");
  for (const block of [entry.definition, ...entry.sections]) {
    if (
      !(entry.format === "compact" && block === entry.definition) &&
      !html.includes(escaped(block.title))
    )
      throw Error("Título de seção ausente.");
    for (const paragraph of block.paragraphs)
      if (!html.includes(escaped(paragraph)))
        throw Error("Parágrafo público diverge da revisão aprovada.");
  }
  for (const source of entry.sources)
    if (!html.includes(`id="fonte-${source.id}"`) || !html.includes(escaped(source.url)))
      throw Error("Referência pública incompleta.");
  for (const article of topic.articles)
    if (!html.includes(escaped(article.canonicalUrl ?? `/artigo/${article.slug}`)))
      throw Error("Artigo relacionado ausente.");
  const head = topic.head;
  for (const meta of head.meta)
    if (
      "property" in meta &&
      meta.property?.startsWith("og:") &&
      "content" in meta &&
      meta.content
    ) {
      const content = escaped(meta.content.replaceAll("http://localhost:8080", origin));
      if (!html.includes(`property="${meta.property}" content="${content}"`))
        throw Error("Open Graph divergente.");
    }
  const robotsMeta = head.meta.find((m) => "name" in m && m.name === "robots");
  const robots = robotsMeta && "content" in robotsMeta ? robotsMeta.content : undefined;
  if (
    !html.includes(`name="robots" content="${robots}"`) ||
    (response.headers.get("x-robots-tag")?.includes("noindex") && robots === "index, follow")
  )
    throw Error("Robots divergente.");
  if (!html.includes(`rel="canonical" href="${origin}${topic.path}"`))
    throw Error("Canonical divergente.");
  const sitemapResponse = await fetcher(origin + "/sitemap.xml", {
    signal: AbortSignal.timeout(30_000),
  });
  if (sitemapResponse.status !== 200) throw Error("Sitemap indisponível.");
  const xml = await sitemapResponse.text();
  for (const t of getPublishedTagTopics())
    if (xml.includes(`${origin}/tag/${t.slug}</loc>`) !== t.indexable)
      throw Error(`Sitemap diverge da política existente: ${t.slug}.`);
  for (const locale of entry.locale === "pt-BR" ? [] : (["en", "es"] as const))
    for (const t of discoveryTopics(locale).filter((t) => t.term.kind === "tag"))
      if (xml.includes(`${origin}${t.path}</loc>`) !== t.indexable)
        throw Error(`Sitemap internacional divergente: ${t.path}.`);
  await writeJson(root, `.wrangler/verbetes/${slug}/public.json`, {
    slug,
    status: 200,
    revision: revision(entry),
    references: entry.sources.length,
    related: topic.articles.length,
    robots,
    canonical: origin + topic.path,
  });
  return { status: 200, revision: revision(entry) };
}
if (import.meta.main) {
  const slug = process.argv[process.argv.indexOf("--slug") + 1];
  console.log(await verifyPublic(process.cwd(), slug));
}
