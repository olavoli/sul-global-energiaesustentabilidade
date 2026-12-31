import phase3TestChange from "../../tests/fixtures/seo-phase3-test-change.json";
import { airConditioningSeoProposal as seoChange } from "./seo-proposals/air-conditioning";
import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { articleFrontmatterSchema } from "./schema";
import { parseEditorialFile, validateSafeMdx } from "./editorial-parser";
import { getArticleBySlug, getPublishedArticles } from "./repository";
import { taxonomyCatalog } from "./taxonomy-catalog";
import { discoveryCopyFor } from "./discovery-catalog";
import { discoveryArticles } from "./discovery";
import { buildTagTopics, getPublishedTagTopics } from "./tags";
import { VideoCard } from "@/components/editorial/VideoCard";
import { generateRss, generateSitemap } from "@/lib/distribution";
import { resolveCanonical } from "@/lib/seo";

const root = resolve(import.meta.dir, "../..");
const slug = "remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia";
const dossier = resolve(root, "docs/editorial/art-043-pre-publicacao");
const { frontmatter, body } = parseEditorialFile(
  readFileSync(resolve(root, "content/articles", `${slug}.mdx`), "utf8"),
  `${slug}.mdx`,
);
const original: { index: number; text: string }[] = JSON.parse(
  readFileSync(resolve(dossier, "word-extraido.json"), "utf8"),
);
const refs: { number: number; url: string }[] = JSON.parse(
  readFileSync(resolve(dossier, "referencias-revisadas.json"), "utf8"),
);

const approvedRefinements: { id: string; before: string; proposed: string }[] = JSON.parse(
  readFileSync(resolve(dossier, "propostas-refinamento-editorial.json"), "utf8"),
);
const decision = JSON.parse(
  readFileSync(resolve(dossier, "encerramento-editorial-decisao.json"), "utf8"),
);

const authorization = JSON.parse(
  readFileSync(resolve(dossier, "autorizacao-definitiva.json"), "utf8"),
);

describe("ART-043 — publicação editorial autorizada", () => {
  test("preserva título, subtítulo e autoria com transições oficiais autorizadas", () => {
    expect(articleFrontmatterSchema.safeParse(frontmatter).success).toBe(true);
    expect(frontmatter.title).toBe(original[0].text);
    expect(frontmatter.subtitle).toBe(
      original[1].text.replace("do Farmácia Popular", "do Programa Farmácia Popular"),
    );
    expect(frontmatter.author).toBe("olavo-oliveira");
    expect(frontmatter.status).toBe("published");
    expect(frontmatter.draftStage).toBe("review-ready");
    expect(frontmatter.approvedAt).toBe(authorization.registeredAtUtc.slice(0, 10));
    expect(frontmatter.publishedAt).toBe(authorization.registeredAtUtc.slice(0, 10));
  });
  test("preserva literalmente os cinco pontos, dois destaques e parágrafos autorais", () => {
    expect(body.match(/<Callout>/g)).toHaveLength(2);
    expect(body.match(/<KeyPoints>([\s\S]*?)<\/KeyPoints>/)![1].match(/^- /gm)).toHaveLength(5);
    for (const row of original.slice(3, 57).filter((r) => ![8, 17].includes(r.index))) {
      const normalized = (text: string) =>
        text
          .replace(/\[\d+(?:,\d+)*\]/g, "")
          .replaceAll("do Farmácia Popular", "do Programa Farmácia Popular")
          .replace(/\s+/g, " ")
          .replace(/\s+([,.;:!?])/g, "$1")
          .trim();
      let expected = normalized(row.text);
      for (const change of approvedRefinements)
        expected = expected.replace(normalized(change.before), normalized(change.proposed));
      expect(normalized(body)).toContain(expected);
    }
    expect(() => validateSafeMdx(body, "ART-043")).not.toThrow();
  });
  test("preserva vinte fontes originais e ordena trinta referências por primeira citação", () => {
    expect(refs).toHaveLength(30);
    const bibliography = body.split("## Referências")[1];
    expect(bibliography.match(/^\d+\. /gm)).toHaveLength(30);
    for (const ref of refs) expect(bibliography).toContain(`](${ref.url})`);
    const citations = [...body.split("## Referências")[0].matchAll(/\[(\d+(?:,\d+)*)\]/g)].flatMap(
      (m) => m[1].split(",").map(Number),
    );
    expect([...new Set(citations)]).toEqual(refs.map((r) => r.number));
    const revised: { id: string; originalNumber: number | null; number: number; url: string }[] =
      JSON.parse(readFileSync(resolve(dossier, "referencias-revisadas.json"), "utf8"));
    expect(
      revised
        .filter((r) => r.originalNumber !== null)
        .map((r) => r.originalNumber)
        .sort((a, b) => a! - b!),
    ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(revised.find((r) => r.originalNumber === 7)!.url).toBe(
      "https://www.gov.br/saude/pt-br/composicao/sectics/rename/rename",
    );
    expect(revised.find((r) => r.originalNumber === 18)!.url).toBe(
      "https://biblioteca.ibge.gov.br/visualizacao/livros/liv102075_informativo.pdf",
    );
    const n = (id: string) => revised.find((r) => r.id === id)!.number;
    const judicial = body.split("## Judicialização:")[1].split("## Reformar tributos")[0];
    expect(judicial).toContain(`não incorporados ao SUS [${n("orig-15")}]`);
    expect(judicial).toContain(`entes federativos [${n("stf1234")}]`);
    expect(judicial).toContain(`[${n("chieffi")}]`);
    expect(judicial).not.toContain(`[${n("orig-19")}]`);
    expect(body).toContain(`como o diabetes [${n("orig-20")}]`);
    expect(body).toContain(`essas mesmas condições [${n("orig-19")}]`);
  });
  test("usa somente tags existentes e distribui apenas a publicação autorizada", () => {
    for (const tag of frontmatter.tags) {
      expect(taxonomyCatalog.some((t) => t.kind === "tag" && t.sourceKey === tag)).toBe(true);
    }
    expect(getArticleBySlug(slug)?.slug).toBe(slug);
    expect(getPublishedArticles().some((a) => a.slug === slug)).toBe(true);
    expect(generateRss(getPublishedArticles())).toContain(slug);
    expect(generateSitemap(getPublishedArticles())).toContain(slug);
    expect(new URL(resolveCanonical(frontmatter.canonicalUrl!)).pathname).toBe(`/artigo/${slug}`);
  });
  test("acréscimo autorizado preserva a política e promove somente as duas tags que atingem dois artigos", () => {
    const historical = buildTagTopics(getPublishedArticles().filter((a) => a.slug !== slug));
    const current = getPublishedTagTopics();
    expect(historical).toHaveLength(108);
    expect(current).toHaveLength(108);
    expect(historical.filter((t) => t.indexable)).toHaveLength(43);
    expect(current.filter((t) => t.indexable)).toHaveLength(45);
    expect(
      current
        .filter((t) => t.indexable !== historical.find((old) => old.slug === t.slug)!.indexable)
        .map((t) => t.slug),
    ).toEqual(["atencao-primaria-a-saude", "financiamento-da-saude"]);
    for (const topic of current) {
      const old = historical.find((t) => t.slug === topic.slug)!;
      expect(topic.articles.filter((a) => a.slug !== slug).map((a) => a.slug)).toEqual(
        old.articles.map((a) => a.slug),
      );
      expect(topic.articles.some((a) => a.slug === slug)).toBe(
        frontmatter.tags.includes(topic.name),
      );
    }
  });
  test("oferece link explícito ao vídeo após a conclusão, sem scripts ou player externo", () => {
    expect(body.indexOf("<VideoCard ")).toBeGreaterThan(body.indexOf("## Conclusão:"));
    expect(body.match(/<VideoCard /g)).toHaveLength(1);
    const html = renderToStaticMarkup(
      createElement(VideoCard, {
        url: "https://www.youtube.com/watch?v=aU_8Qua7Aw4",
        title: "Quem paga o remédio gratuito no Brasil?",
        thumbnail: "/images/articles/fixture.webp",
      }),
    );
    expect(html).toContain("https://www.youtube.com/watch?v=aU_8Qua7Aw4");
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toMatch(/<iframe|<script|autoplay/);
    expect(body.match(/<Figure /g)).toHaveLength(2);
    expect(body.match(/accessibleDescription=/g)).toHaveLength(2);
  });
  test("registra ferramentas e decisão humana efetivamente recebida", () => {
    expect(frontmatter.aiDisclosure).toContain("Google NotebookLM Imersão");
    expect(frontmatter.aiDisclosure).toContain("Codex");
    expect(frontmatter.aiDisclosure).toContain("não registros fotográficos documentais");
    expect(frontmatter.aiDisclosure).not.toMatch(/Reve|Pippit|Seedream/);
    const brief = JSON.parse(
      readFileSync(resolve(root, "content/research", `${slug}.yml`), "utf8"),
    );
    expect(brief.conflictsOfInterestEvaluated).toBe(true);
    expect(brief.imageRequirements.license).toContain(
      "autorizada expressamente por Olavo Oliveira",
    );
    expect(brief.concreteImpediments).toEqual([]);
    expect(authorization.conflictsOfInterestEvaluated).toBe(true);
    expect(authorization.publicationAuthorized).toBe(true);
    const approvedBody = body.replaceAll(
      frontmatter.cover!.license!,
      authorization.approvedImageRightsText,
    );
    expect(createHash("sha256").update(approvedBody).digest("hex")).toBe(
      authorization.approvedParsedBodySha256,
    );
    expect(authorization.approvedCommit).toBe("93c219ebff22dae860601dafc2bb44efc7405ead");
  });
  test("preserva P1–P10 e decisão histórica, publicando somente após autorização posterior", () => {
    const proposals = JSON.parse(readFileSync(resolve(dossier, "propostas-en-es.json"), "utf8"));
    expect(decision.approvedProposalIds).toEqual(approvedRefinements.map((p) => p.id));
    expect(decision.illustrativeCharacterConfirmed).toBe(true);
    expect(decision.discoveryMetadataApproved).toBe(true);
    expect(decision.publicationAuthorized).toBe(false);
    expect(decision.conflictsOfInterestEvaluated).toBe(false);
    for (const name of [
      "propostas-refinamento-editorial.json",
      "propostas-en-es.json",
      "referencias-revisadas.json",
    ]) {
      const hash = createHash("sha256")
        .update(readFileSync(resolve(dossier, name)))
        .digest("hex");
      expect(hash).toBe(decision.approvedArtifactsSha256[name]);
    }
    for (const locale of ["en", "es"] as const) {
      expect(discoveryCopyFor(frontmatter, locale)).toEqual({
        title: proposals.editions[locale].title,
        excerpt: proposals.editions[locale].summary,
      });
      expect(discoveryArticles(locale).some((a) => a.slug === slug)).toBe(true);
      expect(discoveryArticles(locale)).toHaveLength(43);
    }
    expect(body).not.toContain("o tratamento contínuo custa uma fração");
    expect(body).not.toContain("Operações da Polícia Federal");
    expect(body).not.toContain("Longe de ser receptora líquida de caridade");
    expect(body).toContain("Em uma cena ilustrativa, Dona Sebastiana");
    expect(body.split(approvedRefinements[9].proposed)).toHaveLength(2);
    expect(body).toContain("Sob uma perspectiva humanista");
    expect(body).toContain("Sob uma perspectiva progressista");
    expect(body).toContain("se a sociedade financia o extraordinário");
  });
  test("preserva os quatro originais e exporta somente derivados WebP existentes", () => {
    const images: {
      originalCopy: string;
      sha256: string;
      width: number;
      height: number;
      derivatives: { src: string }[];
    }[] = JSON.parse(readFileSync(resolve(dossier, "imagens.json"), "utf8"));
    expect(images).toHaveLength(4);
    for (const image of images) {
      const data = readFileSync(resolve(root, "public", image.originalCopy.slice(1)));
      expect(createHash("sha256").update(data).digest("hex")).toBe(image.sha256);
      expect(data.readUInt32BE(16)).toBe(image.width);
      expect(data.readUInt32BE(20)).toBe(image.height);
      for (const derivative of image.derivatives) {
        const webp = readFileSync(resolve(root, "public", derivative.src.slice(1)));
        expect(webp.subarray(0, 4).toString()).toBe("RIFF");
        expect(webp.subarray(8, 12).toString()).toBe("WEBP");
      }
    }
  });
  test("preserva os artigos, traduções, verbetes, taxonomia e configurações anteriores", () => {
    const baseline = JSON.parse(
      readFileSync(resolve(dossier, "preservacao-baseline.json"), "utf8"),
    );
    for (const [path, expected] of Object.entries(
      baseline.normalizedTextHashes as Record<string, string>,
    )) {
      let bytes = readFileSync(resolve(root, path), "utf8").replace(/\r\n/g, "\n");
      // Reverse only the later authorised delta before checking the original snapshot.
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
      const adjustments = JSON.parse(
        readFileSync(resolve(dossier, "regressoes-publicacao.json"), "utf8"),
      );
      const authorisedTestChange = (
        phase3TestChange as Record<string, { beforeSha256: string; afterSha256: string }>
      )[path];
      const adjustment = authorisedTestChange ?? adjustments[path];
      if (adjustment) expect(adjustment.beforeSha256).toBe(expected);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(
        adjustment?.afterSha256 ?? expected,
      );
    }
  });
});
