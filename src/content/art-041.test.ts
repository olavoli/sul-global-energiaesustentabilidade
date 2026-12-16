import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { articleFrontmatterSchema } from "./schema";
import { getPublishedArticles, getArticleBySlug } from "./repository";
import { generateSitemap } from "@/lib/distribution";
import { validateSafeMdx } from "./editorial-parser";
import { taxonomyCatalog } from "./taxonomy-catalog";
const root = resolve(import.meta.dir, "../..");
const slug = "pfas-quimicos-eternos-a-contaminacao-invisivel-que-desafia-a-ciencia-da-agua";
const text = readFileSync(resolve(root, "content/articles", `${slug}.mdx`), "utf8");
const [, frontmatter, body] = text.split("---");
const metadata = JSON.parse(frontmatter);
const dossier = resolve(root, "docs/editorial/art-041-pre-publicacao");
const original = JSON.parse(readFileSync(resolve(dossier, "manuscrito-extraido.json"), "utf8"));
const refs = JSON.parse(readFileSync(resolve(dossier, "referencias-finais.json"), "utf8"));
const originalRefs = JSON.parse(
  readFileSync(resolve(dossier, "referencias-originais.json"), "utf8"),
);
const approvedChanges = JSON.parse(
  readFileSync(resolve(dossier, "saneamento-final/correcoes-aplicadas.json"), "utf8"),
);
const economicChange = approvedChanges.find((change: { id: string }) => change.id === "ECON-01");
const approvedDisclosure =
  "Criação visual: A imagem Hero foi criada pelo Sul Global Energia e Sustentabilidade com Nano Banana 3.0. O logotipo da Hero foi inserido posteriormente no Microsoft PowerPoint (PPTX). Os infográficos 1 e 2 foram criados pelo Sul Global com ChatGPT. As imagens são ilustrações conceituais editoriais, não registros fotográficos documentais de instalações ou ocorrências reais.\n\nPesquisa e revisão: A elaboração, a integração e a conferência das fontes foram assistidas por inteligência artificial. Os cenários industriais, modelos de negócio e mercados potenciais apresentados possuem caráter analítico e prospectivo, não constituindo confirmação de empreendimentos comerciais em operação. A publicação está condicionada às verificações técnicas, científicas e editoriais do Sul Global Energia e Sustentabilidade.";
const approvedHeroCredit =
  "Sul Global Energia e Sustentabilidade, com Nano Banana 3.0. Logotipo inserido posteriormente no Microsoft PowerPoint (PPTX).";
const images = JSON.parse(readFileSync(resolve(dossier, "imagens.json"), "utf8"));
describe("ART-041: integridade editorial e isolamento de publicação", () => {
  test("schema e canonical válidos distribuição do artigo publicado", () => {
    expect(articleFrontmatterSchema.safeParse(metadata).success).toBe(true);
    expect(metadata.canonicalUrl).toBe(`/artigo/${slug}`);
    expect(getArticleBySlug(slug)?.slug).toBe(slug);
    expect(generateSitemap(getPublishedArticles())).toContain(slug);
  });
  test("preserva título literal e todos os parágrafos científicos do Word", () => {
    expect(body).toContain(original.paragraphs[2].text);
    expect(metadata.title.length).toBeLessThanOrEqual(120);
    const decision = JSON.parse(readFileSync(resolve(dossier, "decisao-titulo.json"), "utf8"));
    expect(metadata.title).toBe(decision.metadata_title);
    for (const p of original.paragraphs.filter(
      (p: { index: number; text: string }) => p.index >= 23 && p.index < 200 && p.text,
    ))
      expect(body).toContain(
        p.index === 196
          ? p.text.trim().replace(economicChange.before, economicChange.after)
          : p.text.trim(),
      );
  });
  test("mantém cinco pontos-chave, um destaque e duas figuras internas", () => {
    const points = body.match(/<KeyPoints>([\s\S]*?)<\/KeyPoints>/)![1];
    expect(points.match(/^- /gm)).toHaveLength(5);
    expect(body.match(/<Callout>/g)).toHaveLength(1);
    expect(body.match(/<Figure /g)).toHaveLength(2);
    expect(() => validateSafeMdx(body, "ART-041")).not.toThrow();
  });
  test("preserva as vinte referências e a ordem de primeira citação 1–16", () => {
    expect(refs).toHaveLength(20);
    expect(refs.map((r: { number: number; url: string }) => [r.number, r.url])).toEqual(
      originalRefs.map((r: { number: number; url: string }) => [r.number, r.url]),
    );
    for (const r of refs) {
      expect(body).toContain(r.title);
      expect(body).toContain(`](${r.url})`);
    }
    const cited = [
      ...new Set(
        [...body.split("## Referências")[0].matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])),
      ),
    ];
    expect(cited).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(body.indexOf("### Leituras complementares")).toBeGreaterThan(
      body.indexOf("## Referências"),
    );
  });
  test("limita as alterações científicas ao trecho e às referências autorizados", () => {
    expect(approvedChanges.map((change: { id: string }) => change.id)).toEqual([
      "REF-03",
      "REF-07",
      "REF-08",
      "REF-14",
      "REF-15",
      "REF-17",
      "REF-20",
      "ECON-01",
    ]);
    expect(economicChange.after).toBe(
      "os custos da prevenção e da remediação precisam ser avaliados conforme o contaminante, o cenário e as condições locais",
    );
    expect(body).not.toContain(economicChange.before);
    expect(refs[19].title).toContain("Nature Reviews Clean Technology. 2026;2(1):38-53");
    for (let i = 0; i < 20; i++)
      if (![3, 7, 8, 14, 15, 17, 20].includes(i + 1))
        expect(refs[i].title).toBe(originalRefs[i].title);
    const before = JSON.parse(
      readFileSync(resolve(dossier, "saneamento-final/preservacao-antes.json"), "utf8"),
    );
    expect(metadata.aiDisclosure).toBe(approvedDisclosure);
    expect(metadata.cover).toEqual({
      ...before.metadata.cover,
      credit: approvedHeroCredit,
      license: metadata.cover.license,
    });
    expect(metadata.cover.license).toContain("Google Gemini");
    expect(metadata.cover.license).toContain("https://policies.google.com/terms");
  });
  test("preserva os PNGs originais e não cria tags", () => {
    expect(images).toHaveLength(3);
    for (const image of images) {
      const bytes = readFileSync(resolve(root, "public" + image.src));
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(image.source_sha256);
    }
    const names = taxonomyCatalog
      .filter((t) => t.kind === "tag")
      .map((t) => t.editions["pt-BR"].label.toLocaleLowerCase("pt-BR"));
    for (const tag of metadata.tags) expect(names).toContain(tag);
  });
  test("mantém aprovação e publicação oficiais, autor declarado e datas", () => {
    expect(metadata.status).toBe("published");
    expect(metadata.draftStage).toBe("review-ready");
    expect(metadata.author).toBe("olavo-oliveira");
    expect(metadata.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(metadata.approvedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(metadata.locale).toBeUndefined();
    expect(metadata.cover.license).toContain("Uso editorial no ART-041 autorizado");
    expect(body.match(/license="Uso editorial no ART-041 autorizado/g)).toHaveLength(2);
    expect(
      body.match(/credit="Sul Global Energia e Sustentabilidade, com ChatGPT\."/g),
    ).toHaveLength(2);
    const research = JSON.parse(
      readFileSync(resolve(root, "content/research", `${slug}.yml`), "utf8"),
    );
    expect(research.conflictsOfInterestEvaluated).toBe(true);
    expect(research.editorialRisks.join(" ")).toContain(
      "ser proprietário do Sul Global Energia e Sustentabilidade",
    );
    expect(research.editorialRisks.join(" ")).toContain("não possuir outros vínculos");
    expect(research.imageRequirements.origin).toContain(
      "produzidas pelo Sul Global Energia e Sustentabilidade",
    );
    expect(metadata.aiDisclosure).toContain("Nano Banana 3.0");
    expect(metadata.aiDisclosure).toContain("Microsoft PowerPoint (PPTX)");
    expect(metadata.aiDisclosure).toContain(
      "Os infográficos 1 e 2 foram criados pelo Sul Global com ChatGPT.",
    );
    expect(metadata.aiDisclosure).not.toMatch(/Pippit|Seedream|Reve/);
  });
});
