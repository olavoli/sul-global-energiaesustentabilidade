import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { parseEditorialFile } from "./editorial-parser";
import { articleRecords } from "./generated/articles";
import { createContentRepository } from "./repository";
import { AiEditorialCredit } from "../components/editorial/AiEditorialCredit";

const dir = new URL("../../docs/editorial/art-040-pre-publicacao/", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("integridade.json", dir), "utf8"));
const extracted = JSON.parse(readFileSync(new URL("manuscrito-extraido.json", dir), "utf8"));
const corrections = JSON.parse(readFileSync(new URL("correcoes-cientificas.json", dir), "utf8"));
const source = readFileSync(
  new URL("../../content/articles/" + manifest.slug + ".mdx", import.meta.url),
  "utf8",
);
const { frontmatter, body } = parseEditorialFile(source);
const note =
  "Criação visual: A imagem Hero e os três infográficos foram produzidos com ChatGPT (OpenAI). O logotipo da imagem Hero foi inserido posteriormente utilizando o Microsoft PowerPoint (PPTX). As imagens são ilustrações conceituais de caráter editorial e científico, não constituindo registros fotográficos documentais de instalações industriais existentes.\n\nPesquisa e revisão: A elaboração, a integração e a conferência das fontes foram assistidas por inteligência artificial. Os dados sobre consumo de água e eletricidade, os cenários de expansão dos data centers e os casos apresentados nos Estados Unidos, na Europa e no Sul Global foram examinados com base nas referências indicadas. As projeções e análises prospectivas não constituem confirmação de resultados futuros. A publicação está condicionada às verificações técnicas, científicas e editoriais do Sul Global Energia e Sustentabilidade.";
const plain = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, "$1")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

test("ART-040 conserva literalmente os dois parágrafos aprovados no componente existente", () => {
  expect(frontmatter.aiDisclosure).toBe(note);
  expect(
    readFileSync(new URL("nota-transparencia-aprovada.txt", dir), "utf8")
      .replace(/\r\n/g, "\n")
      .trimEnd(),
  ).toBe(note);
  expect(createHash("sha256").update(note).digest("hex")).toBe(manifest.aiDisclosureSha256);
  const html = renderToStaticMarkup(
    <AiEditorialCredit
      assistance="substantial"
      publicationDate=""
      disclosure={frontmatter.aiDisclosure}
    />,
  );
  expect(html).toContain("<strong>Criação visual:</strong>");
  expect(html).toContain("<strong>Pesquisa e revisão:</strong>");
  expect((html.match(/<p /g) ?? []).length).toBe(2);
  expect(html).not.toMatch(/Pippit|Seedream/);
});
test("ART-040 preserva o Word salvo correções explícitas e remissões Vancouver rastreáveis", () => {
  const normalized = plain(body);
  const renumber = (text: string) =>
    text.replace(
      /\[(\d+(?:,\s*\d+)*)\]/g,
      (_, ids: string) =>
        "[" +
        ids
          .split(",")
          .map(Number)
          .map((id: number) => corrections.map[id])
          .sort((a: number, b: number) => a - b)
          .join(",") +
        "]",
    );
  const expected = (text: string) => {
    let result = renumber(text);
    for (const c of corrections.changes) {
      if (!c.oldReference) result = result.replace(renumber(c.before), c.after);
    }
    return result.replace("Referências biográficas", "Referências bibliográficas");
  };
  for (const b of extracted.blocks) {
    if (
      b.type === "paragraph" &&
      b.text.trim() &&
      !["pontos-chave", "Bloco de destaque"].includes(b.text.trim())
    ) {
      if (b.text === extracted.blocks[1].text) expect(frontmatter.title).toBe(b.text);
      else if (b.text === extracted.blocks[3].text)
        expect(frontmatter.subtitle).toBe(b.text.replace(/\*/g, ""));
      else if (/^\d+\. /.test(b.text)) {
        const id = Number(b.text.match(/^\d+/)[0]);
        const reference = corrections.finalRefs.find(
          (r: { originalNumber: number }) => r.originalNumber === id,
        );
        expect(normalized).toContain(plain(reference.number + ". " + reference.text));
      } else expect(normalized).toContain(plain(expected(b.text)));
    }
    if (b.type === "table")
      for (const row of b.rows)
        for (const cell of row) expect(normalized).toContain(plain(expected(cell.join(" "))));
  }
  expect(body.match(/<KeyPoints>/g)).toHaveLength(1);
  expect(body.match(/<EditorialTable /g)).toHaveLength(2);
  const points = body.split("<KeyPoints>")[1].split("</KeyPoints>")[0];
  expect(points.match(/^- /gm)).toHaveLength(5);
  expect(frontmatter.sources).toHaveLength(14);
  expect(body.match(/^\d+\. /gm)).toHaveLength(25);
  const firstSeen: number[] = [];
  for (const match of body
    .split("## Referências bibliográficas")[0]
    .matchAll(/\[(\d+(?:,\s*\d+)*)\]/g)) {
    for (const id of match[1].split(",").map(Number))
      if (!firstSeen.includes(id)) firstSeen.push(id);
  }
  expect(firstSeen).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
  expect(corrections.unresolved[0].proposalApplied).toBe(false);
  expect(body).toContain("885 bilhões de litros");
  expect(body).not.toContain("aquífero de seus pomares");
  expect(body).not.toContain("cdn-dynmedia-1.microsoft.com");
});
test("ART-040 preserva os quatro PNGs aprovados e os créditos de procedência", () => {
  for (const im of manifest.images) {
    expect(
      createHash("sha256")
        .update(readFileSync(new URL("../../" + im.file, import.meta.url)))
        .digest("hex"),
    ).toBe(im.sha256);
    for (const s of im.sources)
      expect(readFileSync(new URL("../../public" + s.src, import.meta.url)).length).toBeGreaterThan(
        0,
      );
  }
  expect(frontmatter.cover.width).toBe(1998);
  expect(frontmatter.cover.height).toBe(1125);
  expect(frontmatter.cover.aiProvenance?.contributions).toEqual([
    { role: "generation", tool: "ChatGPT (OpenAI)" },
    { role: "editing", tool: "Microsoft PowerPoint (PPTX)" },
  ]);
  expect(body.match(/aiGenerationTool="ChatGPT \(OpenAI\)"/g)).toHaveLength(3);
  expect(source).not.toMatch(/Pippit|Seedream/);
});
test("ART-040 respeita os posicionamentos autorizados e publica somente a versão autorizada", () => {
  const at = (s: string) => body.indexOf(s);
  expect(at("art-040-infografico-1.png")).toBeGreaterThan(at("## A pegada hídrica"));
  expect(at("art-040-infografico-1.png")).toBeLessThan(at("## Estados Unidos"));
  expect(at("art-040-infografico-2.png")).toBeGreaterThan(at("## Chile e Uruguai"));
  expect(at("art-040-infografico-2.png")).toBeLessThan(at("## Brasil:"));
  expect(at("Tabela 1.")).toBeGreaterThan(at("## Brasil:"));
  expect(at("Tabela 1.")).toBeLessThan(at("## O Sul Global"));
  expect(at("art-040-infografico-3.png")).toBeGreaterThan(at("Tabela 2."));
  expect(at("art-040-infografico-3.png")).toBeLessThan(at("## O que deveria"));
  expect(at("<Callout")).toBeLessThan(at("## Conclusão:"));
  expect(at("<Callout")).toBeGreaterThan(at("## O que deveria"));
  expect(frontmatter.status).toBe("published");
  expect(frontmatter.draftStage).toBe("review-ready");
  expect(frontmatter.approvedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(frontmatter.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(frontmatter.author).toBe("olavo-oliveira");
  expect(
    createContentRepository(articleRecords, false, frontmatter.publishedAt!).getArticleBySlug(
      manifest.slug,
    ),
  ).toBeDefined();
});
