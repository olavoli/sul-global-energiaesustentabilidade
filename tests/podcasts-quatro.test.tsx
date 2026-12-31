import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { VideoCard } from "../src/components/editorial/VideoCard";
import { PodcastsPage } from "../src/components/podcasts/PodcastsPage";
import { podcastEpisodes } from "../src/components/podcasts/episodes";
import { podcastsPageHead } from "../src/lib/podcasts-seo";
import { getArticleBySlug } from "../src/content/repository";
import evidence from "../docs/editorial/podcasts-quatro/evidencias.json";
import legacy from "./fixtures/podcasts-videocard-legacy.json";

const digest = (bytes: string | Buffer) => createHash("sha256").update(bytes).digest("hex");

test("quatro episódios usam canal e datas oficiais e mantêm ordem cronológica decrescente", () => {
  expect(podcastEpisodes.map((e) => new URL(e.videoUrl).searchParams.get("v"))).toEqual([
    "aU_8Qua7Aw4",
    "IXh8ncgX73M",
    "kO-TpbqkJVM",
    "sZTdz-64ihU",
  ]);
  expect(evidence.channelUrl).toBe("https://www.youtube.com/@sulges2050");
  for (const [index, episode] of podcastEpisodes.entries()) {
    const row = evidence.videos.find((v) => v.url === episode.videoUrl)!;
    expect(row.channelUrl).toBe(evidence.channelUrl);
    expect(episode.publishedAt).toBe(row.publishedAt);
    expect(new Date(episode.publishedAt).toISOString()).toBe(
      new Date(row.publishedAtUtc).toISOString(),
    );
    if (index)
      expect(Date.parse(podcastEpisodes[index - 1].publishedAt)).toBeGreaterThan(
        Date.parse(episode.publishedAt),
      );
  }
  for (const id of ["sZTdz-64ihU", "kO-TpbqkJVM"]) {
    const row = evidence.videos.find((v) => v.id === id)!;
    expect(podcastEpisodes.find((e) => e.videoUrl === row.url)?.title).toBe(row.officialTitle);
  }
});

test("datas visíveis usam Brasília e Kafka não inventa associação com artigo", () => {
  const html = renderToStaticMarkup(createElement(PodcastsPage));
  expect(html.match(/<time\b/g)).toHaveLength(4);
  expect(html).toContain("12 de dezembro de 2026");
  expect(html).toContain("17 de dezembro de 2026");
  expect(html.match(/Para aprofundar/g)).toHaveLength(3);
  const kafka = podcastEpisodes.find((e) => e.videoUrl.endsWith("kO-TpbqkJVM"))!;
  expect(kafka.articlePath).toBeUndefined();
  expect(kafka.articleTitle).toBeUndefined();
  const agri = podcastEpisodes.find((e) => e.videoUrl.endsWith("sZTdz-64ihU"))!;
  expect(getArticleBySlug(agri.articlePath!.slice(8))?.title).toBe(agri.articleTitle);
  expect(agri.summary).toContain("dependem da cultura e do projeto");
  expect(agri.summary).toContain("correções editoriais");
  const json = JSON.parse(podcastsPageHead().scripts[0].children);
  expect(json.mainEntity.itemListElement).toHaveLength(4);
  expect(json.mainEntity.itemListElement[2].item).not.toHaveProperty("isBasedOn");
});

test("capas originais são cópias exatas e derivados WebP não cortam, deformam ou ampliam", () => {
  for (const image of evidence.images) {
    const original = readFileSync("public" + image.original);
    expect(digest(original)).toBe(image.originalSha256);
    expect(image.originalSha256).toBe(image.copySha256);
    expect(original.readUInt32BE(16)).toBe(image.originalWidth);
    expect(original.readUInt32BE(20)).toBe(image.originalHeight);
    expect(image.derivatives.map((d) => d.width)).toEqual([480, 720, 1200]);
    for (const derivative of image.derivatives) {
      const bytes = readFileSync("public" + derivative.src);
      expect(digest(bytes)).toBe(derivative.sha256);
      expect(bytes.length).toBe(derivative.bytes);
      expect(bytes.subarray(0, 4).toString()).toBe("RIFF");
      expect(bytes.subarray(8, 12).toString()).toBe("WEBP");
      expect(derivative.width).toBeLessThanOrEqual(image.originalWidth);
      expect(
        Math.abs(
          derivative.height - (image.originalHeight * derivative.width) / image.originalWidth,
        ),
      ).toBeLessThanOrEqual(0.5);
      expect(bytes.length).toBeLessThan(200000);
    }
  }
});

test("VideoCard responsivo usa o componente de imagem existente e mantém a composição integral", () => {
  for (const episode of podcastEpisodes.filter((e) => e.thumbnailImage)) {
    const html = renderToStaticMarkup(
      createElement(VideoCard, {
        url: episode.videoUrl,
        title: episode.title,
        thumbnailImage: episode.thumbnailImage,
        thumbnailSizes: "(min-width: 1024px) 50vw, 100vw",
      }),
    );
    expect(html).toContain('srcSet="');
    expect(html).toContain('sizes="(min-width: 1024px) 50vw, 100vw"');
    expect(html).toContain("object-contain");
    expect(html).not.toContain("group-hover:scale-[1.01]");
    for (const source of episode.thumbnailImage!.sources!)
      expect(html).toContain(`${source.src} ${source.width}w`);
    expect(html).toContain('loading="lazy"');
    expect(html).not.toMatch(/<iframe|<script|<audio|<video/);
  }
});

test("renderização legada do VideoCard nos artigos publicados permanece idêntica", () => {
  for (const sample of legacy) {
    const html = renderToStaticMarkup(createElement(VideoCard, sample.props));
    expect(digest(html)).toBe(sample.htmlSha256);
  }
});
