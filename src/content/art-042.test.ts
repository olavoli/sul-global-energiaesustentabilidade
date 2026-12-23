import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { articleRecords } from "./generated/articles";
import { renderToStaticMarkup } from "react-dom/server";
import { articleFrontmatterSchema } from "./schema";
import { parseEditorialFile, validateSafeMdx } from "./editorial-parser";
import { getArticleBySlug, getPublishedArticles } from "./repository";
import { taxonomyCatalog } from "./taxonomy-catalog";
import { VideoCard } from "@/components/editorial/VideoCard";
import { AiEditorialCredit } from "@/components/editorial/AiEditorialCredit";

const root = resolve(import.meta.dir, "../..");
const slug = "a-segunda-vida-dos-metais";
const dossier = resolve(root, "docs/editorial/art-042-pre-publicacao");
const raw = readFileSync(resolve(root, "content/articles", `${slug}.mdx`), "utf8");
const { frontmatter: metadata, body } = parseEditorialFile(raw, `${slug}.mdx`);
const original = JSON.parse(readFileSync(resolve(dossier, "manuscrito-extraido.json"), "utf8"));
const refs = JSON.parse(readFileSync(resolve(dossier, "referencias-integradas.json"), "utf8"));
const images = JSON.parse(readFileSync(resolve(dossier, "imagens.json"), "utf8"));
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

describe("ART-042: preparação editorial sem publicação", () => {
  test("preserva título, subtítulo, autoria e estado de rascunho", () => {
    expect(articleFrontmatterSchema.safeParse(metadata).success).toBe(true);
    expect(metadata.title).toBe(original.paragraphs[2].text);
    expect(metadata.subtitle).toBe(original.paragraphs[3].text);
    expect(metadata.excerpt).toBe(original.paragraphs[6].text);
    expect(metadata.author).toBe("olavo-oliveira");
    expect(metadata.status).toBe("draft");
    expect(metadata.draftStage).toBe("writing");
    expect(metadata.approvedAt).toBeUndefined();
    expect(metadata.publishedAt).toBeUndefined();
    expect(metadata.canonicalUrl).toBe(`/artigo/${slug}`);
    expect(getArticleBySlug(slug)).toBeUndefined();
    expect(getPublishedArticles().some((article) => article.slug === slug)).toBe(false);
  });

  test("preserva todos os parágrafos científicos e a primeira versão aprovada do bloco audiovisual", () => {
    for (const paragraph of original.paragraphs.filter(
      (p: { index: number; text: string }) => p.index >= 18 && p.index <= 98 && p.text,
    )) {
      expect(normalize(body)).toContain(normalize(paragraph.text));
    }
    expect(body.split(`## ${original.paragraphs[97].text}`)).toHaveLength(2);
    expect(normalize(body)).not.toContain(normalize(original.paragraphs[103].text));
    expect(body).toContain("[24]");
  });

  test("mantém cinco pontos-chave, um destaque e a tabela completa", () => {
    const points = body.match(/<KeyPoints>([\s\S]*?)<\/KeyPoints>/)![1];
    expect(points.match(/^- /gm)).toHaveLength(5);
    expect(body.match(/<Callout>/g)).toHaveLength(1);
    expect(body.match(/<EditorialTable /g)).toHaveLength(1);
    expect(body.match(/<Figure /g)).toHaveLength(2);
    for (const table of original.blocks.filter((b: { type: string }) => b.type === "table")) {
      for (const row of table.rows) for (const cell of row) expect(body).toContain(cell);
    }
    expect(() => validateSafeMdx(body, "ART-042")).not.toThrow();
  });

  test("mantém as 23 fontes científicas/institucionais e o vídeo como referência 24", () => {
    expect(refs).toHaveLength(24);
    for (const ref of refs) expect(body).toContain(`](${ref.url})`);
    expect(refs[6].url).toBe("https://doi.org/10.1021/acs.energyfuels.4c04598");
    const bibliography = body.split("## Referências")[1];
    expect(bibliography.match(/^\d+\. /gm)).toHaveLength(24);
    const cited = [
      ...new Set(
        [...body.split("## Referências")[0].matchAll(/\[(\d+(?:,\d+)*)\]/g)].flatMap((m) =>
          m[1].split(",").map(Number),
        ),
      ),
    ];
    expect(cited).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
  });

  test("preserva os quatro originais copiados e dimensões responsivas", () => {
    expect(images).toHaveLength(4);
    for (const image of images) {
      expect(
        createHash("sha256")
          .update(readFileSync(resolve(root, "public" + image.src)))
          .digest("hex"),
      ).toBe(image.originalSha256);
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
      expect(image.licenseVerified).toBe(false);
    }
    expect(body.match(/accessibleDescription=/g)).toHaveLength(2);
  });

  test("usa somente tags existentes e mantém transparência e gates honestos", () => {
    const names = taxonomyCatalog
      .filter((t) => t.kind === "tag")
      .map((t) => t.editions["pt-BR"].label);
    const baseline = JSON.parse(
      readFileSync(resolve(dossier, "preservacao-baseline.json"), "utf8"),
    );
    expect(articleRecords.filter((r) => r.status === "published" && !r.isDemo)).toEqual(
      baseline.publishedRecords,
    );
    for (const [path, expectedHash] of Object.entries(
      baseline.normalizedTextHashes as Record<string, string>,
    )) {
      const bytes = readFileSync(resolve(root, path), "utf8").replace(/\r\n/g, "\n");
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(expectedHash);
    }
    for (const tag of metadata.tags) expect(names).toContain(tag);
    const brief = JSON.parse(
      readFileSync(resolve(root, "content/research", `${slug}.yml`), "utf8"),
    );
    expect(brief.conflictsOfInterestEvaluated).toBe(false);
    expect(brief.imageRequirements.license).toBeNull();
    expect(metadata.aiDisclosure).toContain("Google NotebookLM");
    expect(metadata.aiDisclosure).toContain("Codex");
    expect(metadata.aiDisclosure).toContain("produção audiovisual independente");
    expect(metadata.aiDisclosure).toContain("não foi comprovada documentalmente");
    expect(metadata.aiDisclosure).not.toMatch(/Reve|Pippit|Seedream/);
    const html = renderToStaticMarkup(
      createElement(AiEditorialCredit, {
        assistance: "substantial",
        publicationDate: metadata.createdAt!,
        disclosure: metadata.aiDisclosure,
      }),
    );
    expect(html).toContain("Criação visual:");
    expect(html).toContain("Pesquisa e revisão:");
  });

  test("o link audiovisual usa imagem local sem player, autoplay ou scripts externos", () => {
    const html = renderToStaticMarkup(
      VideoCard({
        url: refs[23].url,
        title: "Podcast Baruch — Reciclagem de baterias de lítio",
        thumbnail: images[3].derivatives[0].src,
      }),
    );
    expect(html).toContain("https://www.youtube.com/watch?v=IXh8ncgX73M");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toMatch(/<iframe|<video|<audio|<script|autoplay|\.mp[34]/i);
    expect(body).not.toContain("<YouTubeEmbed");
  });
});
