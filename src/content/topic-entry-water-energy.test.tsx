import { legacyTopicEntries } from "./topic-entries-legacy";
import { createHash } from "node:crypto";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { getTopicEntry, topicEntrySchema, topicEntries } from "./topic-entries";
import { getTagTopic, getPublishedTagTopics } from "./tags";
import { selectiveTagApprovals, verifiedTagApproval } from "./tag-indexing";
import { TopicEntryContent } from "../components/article/TopicEntryContent";
import { tagPageHead } from "../lib/tag-seo";
import { taxonomyCatalog } from "./taxonomy-catalog";
const entry = getTopicEntry("agua-e-energia")!;

test("Água e energia tem aprovação condicionada efetivada após conferência integral", () => {
  expect(topicEntrySchema.safeParse(entry).success).toBe(true);
  expect(entry.status).toBe("approved");
  expect(entry.editorialReviewedAt).toBe("2026-11-30");
  expect(entry.sourceCheckedAt).toBe("2026-11-30");
  expect(entry.editorialClassification).toBe("Recursos hídricos · Sistemas energéticos");
  expect(entry.subtitle).toBe(
    "Do rio à tomada: por que a segurança energética também depende da segurança hídrica.",
  );
  expect(legacyTopicEntries.filter((e) => e.status === "approved")).toHaveLength(5);
  expect(verifiedTagApproval("agua-e-energia")).toBeUndefined();
  expect(selectiveTagApprovals.map((a) => a.termId)).toEqual(["tag:cobre"]);
});

test("definição e cinco seções usam fontes verificadas, sem citações órfãs", () => {
  expect(entry.sections.map((s) => s.title)).toEqual([
    "O nexo água-energia",
    "Captação, consumo e retorno",
    "Água na geração elétrica",
    "Energia no abastecimento de água",
    "Segurança hídrica, conflitos e planejamento",
  ]);
  const used = new Set([entry.definition, ...entry.sections].flatMap((s) => s.sourceIds));
  expect([...used].sort()).toEqual(entry.sources.map((s) => s.id).sort());
  expect(entry.sources).toHaveLength(7);
  for (const source of entry.sources) expect(new URL(source.url).protocol).toBe("https:");
  const text = [entry.definition, ...entry.sections].flatMap((s) => s.paragraphs).join(" ");
  expect(text).toContain("não são sinônimos");
  expect(text).toContain("não significa ausência de impacto");
  expect(text).toContain("passagem única");
  expect(text).toContain("bombas elétricas");
  expect(text).toContain("comunidades");
  expect(text).not.toMatch(/\b\d+(?:[.,]\d+)?\s*%/);
});

test("renderização mantém navegação, fontes e aprovação acessíveis", () => {
  const html = renderToStaticMarkup(
    <>
      <TopicEntryContent entry={entry} />
      <h2 id="artigos-relacionados">Artigos relacionados</h2>
    </>,
  );
  expect(html).toContain("Revisão editorial aprovada em 30 de novembro de 2026.");
  expect(html).toContain("<details");
  expect(html).toContain("<summary");
  expect(html).toContain('aria-label="Seções do verbete"');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(ids.length);
  for (const match of html.matchAll(/href="#([^"]+)"/g)) expect(ids).toContain(match[1]);
  for (const section of entry.sections)
    expect(html).toContain('aria-labelledby="' + section.id + '-title"');
  for (const source of entry.sources) expect(html).toContain('href="' + source.url + '"');
  expect(html).toContain("focus-visible:outline");
});

test("a tag e seus dois artigos permanecem os mesmos, com indexação pela regra existente", () => {
  const topic = getTagTopic("agua-e-energia")!;
  expect(topic.articles).toHaveLength(2);
  expect(topic.indexable).toBe(true);
  expect(topic.articles.map((a) => a.slug).sort()).toEqual(
    [
      "a-inteligencia-artificial-tem-sede-a-disputa-por-agua-e-energia-na-nova-geografia-dos-data-centers",
      "a-transicao-energetica-vai-aumentar-o-consumo-de-agua",
    ].sort(),
  );
  expect(tagPageHead(topic, true).meta).toContainEqual({
    name: "robots",
    content: "index, follow",
  });
  expect(tagPageHead(topic, true).links?.[0].href).toEndWith("/tag/agua-e-energia");
  expect(getPublishedTagTopics()).toHaveLength(107);
  expect(getPublishedTagTopics().filter((t) => t.indexable)).toHaveLength(40);
  expect(taxonomyCatalog.filter((t) => t.id === "tag:agua-e-energia")).toHaveLength(1);
  expect(getTopicEntry("fotocatalise")).toBeUndefined();
});

test("Etapa 9 preserva demais trechos e seis fontes; corrige apenas as passagens autorizadas", () => {
  const hash = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
  const unchanged = (e: typeof entry) => ({
    title: e.title,
    subtitle: e.subtitle,
    editorialClassification: e.editorialClassification,
    readingNote: e.readingNote,
    definition: e.definition,
    otherSections: e.sections.filter(
      (s) => !["nexo-agua-energia", "agua-geracao-eletrica"].includes(s.id),
    ),
    art040: e.sections[0].paragraphs[1],
  });
  expect(hash(unchanged(entry))).toBe(
    "e03889e01fd1ea154dc9d4bd5c4e4b4694031f4650a3d97586b7e6c6864b30d0",
  );
  expect(hash(entry.sources.slice(0, 6))).toBe(
    "8dc81f458722689ec1e431758f6157464ac4cdd1833fb8e02378904f7ca9eba0",
  );
  expect(entry.sections[0].paragraphs[0]).toBe(
    "Quando falta água, determinadas atividades energéticas podem enfrentar restrições. Quando falta eletricidade, sistemas de captação, tratamento e distribuição de água também podem ser comprometidos. Essa dependência mútua exige planejamento integrado, pois decisões tomadas isoladamente podem transferir vulnerabilidades entre setores.",
  );
  const generation = entry.sections.find((s) => s.id === "agua-geracao-eletrica")!;
  expect(generation.paragraphs[0]).toContain(
    "A presença de reservatórios também pode modificar o balanço hídrico pela evaporação. A parcela atribuível à geração elétrica depende das condições locais e da metodologia utilizada.",
  );
  expect(generation.paragraphs[0]).toContain(
    "Não se deve atribuir automaticamente toda a evaporação à geração elétrica, sobretudo em reservatórios de usos múltiplos.",
  );
  expect(generation.paragraphs[1]).toEndWith(
    "Uma instalação que capta menos água não necessariamente consome menos: a quantidade evaporada e a parcela devolvida dependem da tecnologia de resfriamento e das condições de operação.",
  );
  expect(generation.sourceIds).toEqual([
    "ana-outros-usos",
    "iea-weo-nexo",
    "usgs-termeletricas",
    "ana-evaporacao-reservatorios",
  ]);
  expect(entry.status).toBe("approved");
  expect(entry.editorialReviewedAt).toBe("2026-11-30");
});

test("aprovação da Etapa 10 está vinculada ao conteúdo integral conferido", () => {
  const { status, editorialReviewedAt, ...content } = entry;
  expect(status).toBe("approved");
  expect(editorialReviewedAt).toBe("2026-11-30");
  expect(createHash("sha256").update(JSON.stringify(content)).digest("hex")).toBe(
    "5ad2f1bfd1b83866c4b7986c655d3245ec7961297445dcccb90a57cbea082d0f",
  );
  expect(() => topicEntrySchema.parse({ ...entry, editorialReviewedAt: null })).toThrow(
    "exige data",
  );
});
