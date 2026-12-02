import {
  topicEntryKey,
  topicEntryIdentity,
  type TopicEntry,
} from "../../src/content/topic-entry-schema";
import { legacyTopicEntries } from "../../src/content/topic-entries-legacy";
import { taxonomyCatalog } from "../../src/content/taxonomy-catalog";
import {
  approvedEntry,
  parseEntry,
  revision,
  digest,
  evidenceSchema,
  automaticValidationSchema,
} from "./model";
import { paths, readJson, optionalJson, writeJson } from "./store";
import { freeSegments } from "../i18n-operations/segments-free";
import type { Segment } from "../i18n-simulation/pipeline";
import { editorialWarnings } from "../i18n-operations/editorial";
import { decodeMeaning } from "../i18n-operations/meaning";
import { scientificTokensMatch } from "../i18n-operations/automatic-science";

export async function translationSource(root: string, key: string) {
  if (topicEntryIdentity(key).locale !== "pt-BR") throw Error("translation-source-must-be-pt-BR");
  const p = paths(key),
    raw = await optionalJson(root, p.entry);
  if (raw) {
    const evidence = evidenceSchema.parse(await readJson(root, p.evidence));
    if (evidence.translationOrigin) throw Error("translation-source-must-be-original");
    const approval = await readJson(root, p.approval);
    const entry = approvedEntry(raw, evidence, approval, new Date());
    if (parseEntry(raw).status !== "approved") throw Error("translation-source-not-approved");
    return {
      entry,
      evidence,
      contentSha256: revision(entry),
      evidenceSha256: digest(evidence),
      approvalSha256: digest(approval),
    };
  }
  // Historical immutable entries retain their original editorial mechanism and dates.
  const entry = legacyTopicEntries.find((e) => topicEntryKey(e.termId, e.locale) === key);
  if (!entry || entry.status !== "approved" || !entry.editorialReviewedAt)
    throw Error("translation-source-not-approved");
  // Do not manufacture individual evidence for legacy sources: require its documented dossier.
  throw Error("translation-legacy-evidence-required");
}

export async function assertTranslationOrigin(root: string, key: string, rawEvidence: unknown) {
  const evidence = evidenceSchema.parse(rawEvidence),
    origin = evidence.translationOrigin;
  if (!origin) return;
  if (
    topicEntryIdentity(key).locale === "pt-BR" ||
    topicEntryIdentity(key).slug !== origin.sourceKey
  )
    throw Error("translation-origin-identity");
  const source = await translationSource(root, origin.sourceKey);
  if (
    source.contentSha256 !== origin.contentSha256 ||
    source.evidenceSha256 !== origin.evidenceSha256 ||
    (origin.sourceApprovalSha256 !== undefined &&
      source.approvalSha256 !== origin.sourceApprovalSha256)
  )
    throw Error("translation-source-changed-review-required");
  const target = await optionalJson(root, paths(key).entry);
  if (target && parseEntry(target).translationOf) {
    const record = automaticValidationSchema.parse(await readJson(root, paths(key).approval));
    if (
      Date.parse(record.validatedAt) < Date.parse(source.entry.editorialReviewedAt + "T00:00:00Z")
    )
      throw Error("translation-validation-predates-source-approval");
    verifyDerivedTranslation(source.entry, parseEntry(target), record);
    approvedEntry(target, evidence, record, new Date());
  }
}

export function verifyDerivedTranslation(
  source: TopicEntry,
  target: TopicEntry,
  rawRecord: unknown,
) {
  if (target.locale === "pt-BR") throw Error("translation-target-invalid");
  const record = automaticValidationSchema.parse(rawRecord);
  const sourceSegments = translationSegments(source),
    targetSegments = translationSegments(target);
  const mapped = Object.fromEntries(targetSegments.map((s) => [s.id, s.text]));
  const reconstructed = translatedPrototype(source, target.locale, mapped);
  if (
    revision(parseEntry({ ...reconstructed, translationOf: target.translationOf })) !==
    revision(target)
  )
    throw Error("translation-structure-or-references-divergent");
  const pairs = sourceSegments.map((s) => ({
    id: s.id,
    sourceQuote: s.text,
    targetQuote: mapped[s.id],
  }));
  if (
    record.findings.some(
      (f) =>
        !pairs.some(
          (p) =>
            p.id === f.id && p.sourceQuote === f.sourceQuote && p.targetQuote === f.targetQuote,
        ),
    )
  )
    throw Error("translation-assessment-ungrounded");
  const findings = decodeMeaning(
    {
      findings: record.findings.map(({ id, outcome, rationale, resolvedSignals }) => ({
        id,
        outcome,
        rationale,
        resolvedSignals,
      })),
    },
    pairs,
  );
  if (findings.some((f) => f.outcome !== "equivalent"))
    throw Error("translation-ambiguity-or-divergence");
}

export function translationSegments(entry: TopicEntry): Segment[] {
  const values: [string, string][] = [
    ["title", entry.title],
    ["classification", entry.editorialClassification],
  ];
  if (entry.subtitle) values.push(["subtitle", entry.subtitle]);
  if (entry.readingNote) values.push(["readingNote", entry.readingNote]);
  [entry.definition, ...entry.sections].forEach((block, index) => {
    values.push([`block-${index}-title`, block.title]);
    block.paragraphs.forEach((text, p) => values.push([`block-${index}-p-${p}`, text]));
  });
  return values.map(([id, text]) => ({ id, text, start: 0, end: 0 }));
}

export function translatedPrototype(
  source: TopicEntry,
  locale: "en" | "es",
  translations: Record<string, string>,
) {
  const expected = translationSegments(source);
  if (Object.keys(translations).length !== expected.length)
    throw Error("translation-segments-divergent");
  const atoms = (text: string) =>
    text.match(
      /\$[^$]+\$|\\\([^]*?\\\)|\d+(?:[.,]\d+)*|\b(?:kWh|MWh|TWh|Wh|GW|MW|kW|W|kJ|MJ|GJ|J|kV|V|Hz|kg|m³|L|CO₂|H₂|TiO₂|NH₃|PUE|WUE)\b|[\p{Sm}\p{No}\p{Script=Greek}%°]/gu,
    ) ?? [];
  for (const segment of expected) {
    const text = translations[segment.id];
    if (!text?.trim() || (text === segment.text && segment.text.split(/\s+/).length >= 3))
      throw Error("translation-missing-or-untranslated");
    if (
      digest(atoms(text)) !== digest(atoms(segment.text)) ||
      !scientificTokensMatch(segment.text, text)
    )
      throw Error("translation-scientific-divergence");
    if (editorialWarnings(segment.text, text, locale, segment.id).length)
      throw Error("translation-quality-review-required");
  }
  const block = (b: TopicEntry["definition"], index: number) => ({
    ...b,
    title: translations[`block-${index}-title`],
    paragraphs: b.paragraphs.map((_, p) => translations[`block-${index}-p-${p}`]),
  });
  return parseEntry({
    ...source,
    locale,
    status: "prototype",
    editorialReviewedAt: null,
    title: translations.title,
    editorialClassification: translations.classification,
    subtitle: source.subtitle ? translations.subtitle : "",
    ...(source.readingNote ? { readingNote: translations.readingNote } : {}),
    definition: block(source.definition, 0),
    sections: source.sections.map((s, i) => ({ ...s, ...block(s, i + 1) })),
  });
}

/** Existing approved/public records and the approved pilot are never overwritten or retried. */
export async function prepareTranslations(
  root: string,
  key: string,
  options?: Parameters<typeof freeSegments>[2],
) {
  const source = await translationSource(root, key),
    results = [];
  const pilot = await optionalJson(
    root,
    "docs/editorial/piloto-tags-internacionais/revisoes-e-evidencias.json",
  );
  const protectedPilot = JSON.stringify(pilot ?? null);
  for (const locale of ["en", "es"] as const) {
    const target = topicEntryKey(source.entry.termId, locale),
      p = paths(target);
    const existing = await optionalJson(root, p.entry);
    if (existing || protectedPilot.includes(`"${target}"`)) {
      const previousEvidence = await optionalJson(root, p.evidence);
      if (previousEvidence) await assertTranslationOrigin(root, target, previousEvidence);
      results.push({ key: target, state: "preserved-existing-or-approved-pilot" });
      continue;
    }
    const term = taxonomyCatalog.find((t) => t.id === source.entry.termId);
    if (!term?.editions[locale]) throw Error("translation-localized-taxonomy-missing");
    if (!options) {
      results.push({ key: target, state: "offline-plan", source: source.contentSha256 });
      continue;
    }
    const result = await freeSegments(
      root,
      {
        identity: key,
        revision: digest({ content: source.contentSha256, evidence: source.evidenceSha256 }),
        locale,
        segments: translationSegments(source.entry),
        assertCurrent: async () => {
          const current = await translationSource(root, key);
          if (
            current.contentSha256 !== source.contentSha256 ||
            current.evidenceSha256 !== source.evidenceSha256
          )
            throw Error("translation-source-changed-review-required");
          if (await optionalJson(root, p.entry)) throw Error("translation-target-exists");
        },
      },
      options,
    );
    try {
      const prototype = translatedPrototype(source.entry, locale, result.translations);
      const entry = parseEntry({
        ...prototype,
        translationOf: {
          sourceKey: key,
          contentSha256: source.contentSha256,
          evidenceSha256: source.evidenceSha256,
        },
      });
      const evidence = evidenceSchema.parse({
        ...source.evidence,
        contentSha256: revision(entry),
        translationOrigin: {
          sourceKey: key,
          contentSha256: source.contentSha256,
          evidenceSha256: source.evidenceSha256,
          sourceApprovalSha256: source.approvalSha256,
          run: result.run,
          provider: "workers-ai-free-only",
        },
      });
      const pairs = translationSegments(source.entry).map((s) => ({
        id: s.id,
        sourceQuote: s.text,
        targetQuote: result.translations[s.id],
      }));
      const assessment = await freeSegments(
        root,
        {
          identity: key,
          locale,
          revision: digest({
            source: source.contentSha256,
            evidence: source.evidenceSha256,
            target: revision(entry),
          }),
          segments: translationSegments(entry),
          assessment: pairs,
          assertCurrent: async () => {
            const current = await translationSource(root, key);
            if (
              current.contentSha256 !== source.contentSha256 ||
              current.evidenceSha256 !== source.evidenceSha256 ||
              current.approvalSha256 !== source.approvalSha256
            )
              throw Error("translation-source-changed-review-required");
            if (await optionalJson(root, p.entry)) throw Error("translation-target-exists");
          },
        },
        options,
      );
      const previousRecord = await optionalJson(root, p.approval);
      const record = automaticValidationSchema.parse({
        decision: "validate-derived-translation",
        slug: target,
        contentSha256: revision(entry),
        evidenceSha256: digest(evidence),
        sourceApprovalSha256: source.approvalSha256,
        validatedAt: previousRecord
          ? automaticValidationSchema.parse(previousRecord).validatedAt
          : new Date().toISOString(),
        method: "ai-assisted-grounded-comparison-and-language-v1",
        humanReview: false,
        certification: false,
        run: assessment.run,
        findings: assessment.findings,
      });
      verifyDerivedTranslation(source.entry, entry, record);
      const validated = approvedEntry(entry, evidence, record, new Date());
      // Evidence first: a crash cannot expose a draft lacking provenance; no generated index or approval.
      const oldEvidence = await optionalJson(root, p.evidence);
      if (oldEvidence && digest(oldEvidence) !== digest(evidence))
        throw Error("translation-evidence-exists");
      if (!oldEvidence) await writeJson(root, p.evidence, evidence, true);
      const oldRecord = await optionalJson(root, p.approval);
      if (oldRecord && digest(oldRecord) !== digest(record))
        throw Error("translation-validation-record-exists");
      if (!oldRecord) await writeJson(root, p.approval, record, true);
      await writeJson(root, p.entry, validated, true);
      results.push({
        key: target,
        state: "validated-translation-awaiting-operational-authorization",
        contentSha256: revision(entry),
        evidenceSha256: digest(evidence),
      });
    } catch (error) {
      await writeJson(root, `.wrangler/verbetes/${target}/translation-block.json`, {
        at: new Date().toISOString(),
        reason: (error as Error).message,
        source: source.contentSha256,
        translationRun: result.run,
        humanReview: false,
        publicationAllowed: false,
      });
      throw error;
    }
  }
  return { source: key, publication: false, results };
}
