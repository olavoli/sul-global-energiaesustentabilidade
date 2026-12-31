import { airConditioningSeoProposal as seoChange } from "./seo-proposals/air-conditioning";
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
import { discoveryArticles } from "./discovery";
import { discoveryCatalog, discoveryCopyFor } from "./discovery-catalog";
import { taxonomyCatalog } from "./taxonomy-catalog";
import { VideoCard } from "@/components/editorial/VideoCard";
import { AiEditorialCredit } from "@/components/editorial/AiEditorialCredit";
import { articleJsonLd, breadcrumbJsonLd, resolveCanonical, socialMeta } from "@/lib/seo";
import { generateRss } from "@/lib/distribution";

const root = resolve(import.meta.dir, "../..");
const slug = "a-segunda-vida-dos-metais";
const dossier = resolve(root, "docs/editorial/art-042-pre-publicacao");
const raw = readFileSync(resolve(root, "content/articles", `${slug}.mdx`), "utf8");
const { frontmatter: metadata, body } = parseEditorialFile(raw, `${slug}.mdx`);
const original = JSON.parse(readFileSync(resolve(dossier, "manuscrito-extraido.json"), "utf8"));
const refs = JSON.parse(readFileSync(resolve(dossier, "referencias-integradas.json"), "utf8"));
const approvedChanges = JSON.parse(
  readFileSync(resolve(dossier, "revisao-final-alteracoes-aplicadas.json"), "utf8"),
).filter((change: { reference?: number }) => !change.reference);
const editorialProposals = JSON.parse(
  readFileSync(resolve(dossier, "revisao-final-propostas-editoriais.json"), "utf8"),
);
const images = JSON.parse(readFileSync(resolve(dossier, "imagens.json"), "utf8"));
const authorization = JSON.parse(
  readFileSync(resolve(dossier, "autorizacao-definitiva.json"), "utf8"),
);
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

describe("ART-042: publicação autorizada e preservação", () => {
  test("preserva título, subtítulo e autoria e exige aprovação rastreável na publicação", () => {
    expect(articleFrontmatterSchema.safeParse(metadata).success).toBe(true);
    expect(metadata.title).toBe(original.paragraphs[3].text);
    expect(metadata.subtitle).toBe(original.paragraphs[2].text);
    expect(metadata.excerpt).toBe(original.paragraphs[6].text);
    expect(metadata.author).toBe("olavo-oliveira");
    expect(metadata.status).toBe("published");
    expect(metadata.draftStage).toBe("review-ready");
    expect(metadata.approvedAt).toBe(authorization.registeredOn);
    expect(metadata.publishedAt).toBe(authorization.registeredOn);
    expect(metadata.canonicalUrl).toBe(`/artigo/${slug}`);
    expect(getArticleBySlug(slug)?.slug).toBe(slug);
    expect(getPublishedArticles().some((article) => article.slug === slug)).toBe(true);
    expect(authorization.approvedSha).toBe("9fb764c1f5c2939fde3d21631003070e46a0507f");
    expect(authorization.responsible).toBe("Olavo Oliveira");
    expect(metadata.aiDisclosure).toBe(authorization.approvedDisclosure);
  });

  test("preserva parágrafos fora das correções documentadas e a primeira versão do bloco audiovisual", () => {
    for (const paragraph of original.paragraphs.filter(
      (p: { index: number; text: string }) => p.index >= 18 && p.index <= 98 && p.text,
    )) {
      const documented = approvedChanges.find(
        (change: { before: string }) => change.before === paragraph.text,
      );
      expect(normalize(body)).toContain(normalize(documented?.after ?? paragraph.text));
    }
    expect(body.split(`## ${original.paragraphs[97].text}`)).toHaveLength(2);
    expect(normalize(body)).not.toContain(normalize(original.paragraphs[103].text));
    expect(body).toContain("[24]");
  });

  test("limita alterações científicas às quatro passagens documentadas e corrige remissões", () => {
    expect(approvedChanges).toHaveLength(4);
    const paragraphs = body.replace(/\r\n/g, "\n").split("\n\n");
    const hydro = paragraphs.find((p) => p.startsWith("A hidrometalurgia utiliza"))!;
    const direct = paragraphs.find((p) => p.startsWith("A reciclagem direta procura"))!;
    expect(hydro).toContain("[3,11,19]");
    expect(hydro).not.toMatch(/\[(?:[^\]]*,)?7(?:,|\])/);
    expect(direct).toContain("[7,8,9]");
    expect(paragraphs.find((p) => p.startsWith("A China ocupa posição"))).toContain(
      "recuperação de materiais",
    );
    expect(paragraphs.find((p) => p.startsWith("O lítio ganhou protagonismo"))).toContain(
      "revisão regional de 2024",
    );
    expect(refs[13].url).toContain("#page=224");
    expect(refs[15].url).toContain("ditcinfd2026d6_en.pdf#page=4");
    expect(refs[16].url).toBe(
      "https://uneca.org/stories/eca-capacitates-micro-small-and-medium-enterprises-in-drc-and-zambia-to-tap-battery-and",
    );
    expect(refs[18].url).toBe("https://doi.org/10.18235/0005660");
  });

  test("mantém duas propostas de estilo sem aprovação presumida", () => {
    expect(editorialProposals).toHaveLength(2);
    for (const proposal of editorialProposals) {
      expect(proposal.status).toBe("proposta para aprovação; não aplicada");
      expect(body).toContain(proposal.before);
      expect(body).not.toContain(proposal.after);
    }
  });

  test("separa fundamento de uso das imagens, áudio NotebookLM e autorização final", () => {
    const record = JSON.parse(
      readFileSync(resolve(dossier, "encerramento-direitos-declaracoes.json"), "utf8"),
    );
    const terms = JSON.parse(
      readFileSync(resolve(dossier, "encerramento-direitos-termos.json"), "utf8"),
    );
    const changes = JSON.parse(
      readFileSync(resolve(dossier, "encerramento-direitos-alteracoes.json"), "utf8"),
    );
    expect(record.publicationExecuted).toBe(false);
    expect(terms.terms).toHaveLength(5);
    expect(metadata.aiDisclosure).toBe(changes.afterDisclosure);
    if (!metadata.aiDisclosure) throw new Error("Nota de Transparência obrigatória no ART-042");
    expect(metadata.aiDisclosure.length).toBeLessThanOrEqual(1200);
    expect(metadata.aiDisclosure.split("\n\n")).toHaveLength(2);
    expect(metadata.aiDisclosure).toContain("caráter analítico e prospectivo");
    expect(metadata.aiDisclosure).toContain("recurso Imersão do Google NotebookLM");
    expect(metadata.aiDisclosure).toContain("preservando a mixagem recebida");
    expect(metadata.aiDisclosure).not.toContain("não foi comprovada documentalmente");
    expect(metadata.cover.license).toContain("autorizada expressamente por Olavo Oliveira");
    expect(metadata.cover.license).toContain("condicionada aos gates e ao CI oficiais");
    expect(body.match(/aiProvenanceStatus="verified"/g)).toHaveLength(2);
    for (const image of images) {
      expect(image.editorialProducer).toBe("Sul Global Energia e Sustentabilidade");
      expect(image.rightsBasisVerified).toBe(true);
      expect(image.publicationAuthorized).toBe(true);
    }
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
    expect(cited.sort((a, b) => a - b)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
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
    expect(
      articleRecords
        .filter((r) =>
          baseline.publishedRecords.some((old: { slug: string }) => old.slug === r.slug),
        )
        .map((record) => {
          if (record.slug !== seoChange.slug) return record;
          // Later authorised SEO-only change; keep the original approval snapshot untouched.
          expect(record.seoDescription).toBe(seoChange.proposedDescription);
          return { ...record, seoDescription: seoChange.currentDescription };
        }),
    ).toEqual(baseline.publishedRecords);
    expect(
      articleRecords
        .filter(
          (r) =>
            r.status === "published" &&
            !r.isDemo &&
            r.slug !== slug &&
            !baseline.publishedRecords.some((old: { slug: string }) => old.slug === r.slug),
        )
        .map((r) => r.slug),
    ).toEqual(["remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia"]);
    for (const [path, expectedHash] of Object.entries(
      baseline.normalizedTextHashes as Record<string, string>,
    )) {
      let bytes = readFileSync(resolve(root, path), "utf8").replace(/\r\n/g, "\n");
      if (
        path === `content/articles/${seoChange.slug}.mdx` ||
        path === "src/content/generated/articles.ts"
      ) {
        expect(bytes.split(seoChange.proposedDescription)).toHaveLength(2);
        bytes = bytes.replace(seoChange.proposedDescription, seoChange.currentDescription);
      }
      if (path === "src/lib/distribution.ts") {
        expect(bytes.split('    "/podcasts",\n')).toHaveLength(2);
        bytes = bytes.replace('    "/podcasts",\n', "");
      }
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(expectedHash);
    }
    for (const tag of metadata.tags) expect(names).toContain(tag);
    const brief = JSON.parse(
      readFileSync(resolve(root, "content/research", `${slug}.yml`), "utf8"),
    );
    expect(brief.conflictsOfInterestEvaluated).toBe(true);
    expect(authorization.conflictsOfInterest.evaluated).toBe(true);
    expect(authorization.conflictsOfInterest.declaration).toBe(
      "Declaro não possuir conflitos de interesse relevantes relacionados ao conteúdo deste artigo.",
    );
    expect(brief.imageRequirements.license).toContain("Produção editorial própria");
    expect(metadata.aiDisclosure).toContain("Google NotebookLM");
    expect(metadata.aiDisclosure).toContain("Codex");
    expect(metadata.aiDisclosure).toContain("produção audiovisual independente");
    expect(metadata.aiDisclosure).toContain("sem aquisição ou inserção manual de música externa");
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

  test("cartões EN/ES exigem os textos aprovados e não anunciam tradução integral", () => {
    const decision = JSON.parse(
      readFileSync(resolve(dossier, "metadados-discovery-propostos.json"), "utf8"),
    );
    expect(decision.editorialApproved).toBe(true);
    expect(decision.decisionVerbatim).toBe("Autorizar estes metadados EN/ES");
    expect(decision.sourceApprovedSha).toBe(authorization.approvedSha);
    expect(decision.proposal.sourceTitle).toBe(metadata.subtitle);
    expect(discoveryCatalog.find((entry) => entry.slug === slug)?.sourceTitle).toBe(metadata.title);
    expect(decision.proposal.sourceExcerpt).toBe(metadata.excerpt);
    for (const locale of ["en", "es"] as const) {
      expect(discoveryCopyFor(metadata, locale)).toEqual(decision.proposal[locale]);
      const cards = discoveryArticles(locale).filter((a) => a.slug === slug);
      expect(cards).toHaveLength(1);
      expect(cards[0].fullTextLocale).toBe("pt-BR");
      expect(cards[0].canonicalUrl).toBe(`/artigo/${slug}`);
      expect(cards[0].sourceHref).toBe(`/artigo/${slug}`);
    }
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
  test("a correção de título preserva integralmente o artigo e os registros históricos", () => {
    const correction = JSON.parse(
      readFileSync(resolve(dossier, "correcao-titulo-2026-12-24.json"), "utf8"),
    );
    const digest = (text: string) =>
      createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex");
    expect(metadata.title).toBe(correction.after.title);
    expect(metadata.subtitle).toBe(correction.after.subtitle);
    expect(correction.before.title).toBe(correction.after.subtitle);
    expect(correction.before.subtitle).toBe(correction.after.title);
    expect(digest(raw)).toBe(correction.afterMdxNormalizedSha256);
    expect(digest(body)).toBe(correction.bodyNormalizedSha256);
    for (const file of correction.historicalFiles) {
      expect(digest(readFileSync(resolve(root, file.path), "utf8"))).toBe(file.sha256);
    }
  });

  test("propaga o novo título para RSS e dados estruturados sem alterar URL ou SEO aprovado", () => {
    const article = getArticleBySlug(slug)!;
    expect(article.title).toBe(metadata.title);
    expect(article.subtitle).toBe(metadata.subtitle);
    expect(article.seoTitle).toBe(metadata.title);
    const url = resolveCanonical("/artigo/" + slug);
    const rss = generateRss([article], true);
    expect(rss).toContain("<title>" + metadata.title + "</title>");
    expect(rss).toContain('<guid isPermaLink="true">' + url + "</guid>");
    expect(articleJsonLd(article)).toMatchObject({
      headline: metadata.title,
      mainEntityOfPage: url,
      datePublished: "2026-12-23",
      dateModified: "2026-12-23",
      author: { name: "Olavo Oliveira" },
    });
    expect(breadcrumbJsonLd([{ name: article.title, path: url }]).itemListElement[0]).toMatchObject(
      {
        name: metadata.title,
        item: url,
      },
    );
    expect(
      socialMeta({ title: article.seoTitle!, description: article.seoDescription!, path: url }),
    ).toContainEqual({ property: "og:title", content: metadata.title });
  });
});
