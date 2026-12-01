/** Synthetic data used only in temporary tests/demo; never a scientific publication. */
import { topicEntrySchema } from "../../src/content/topic-entry-schema";
import { revision, digest, evidenceSchema, scopeHash, type PullRequest } from "./model";
export const fixtureNow = new Date("2026-11-30T12:00:00Z");
export function fixture() {
  const entry = topicEntrySchema.parse({
    termId: "tag:centros-de-dados",
    locale: "pt-BR",
    status: "prototype",
    sourceCheckedAt: "2026-11-30",
    editorialReviewedAt: null,
    title: "FIXTURE — não publicar",
    subtitle: "Texto sintético exclusivo de teste, sem valor científico ou aprovação humana.",
    editorialClassification: "Fixture · Teste",
    definition: {
      title: "Definição sintética",
      paragraphs: [
        "Este parágrafo fictício serve exclusivamente para testar a integridade do fluxo.",
      ],
      sourceIds: ["fixture-source"],
    },
    sections: [
      {
        id: "contexto",
        kind: "context",
        title: "Contexto sintético",
        paragraphs: [
          "Este conteúdo não representa uma afirmação científica; é um exemplo isolado de teste.",
        ],
        sourceIds: ["fixture-source"],
      },
    ],
    sources: [
      {
        id: "fixture-source",
        citation: "SYNTHETIC TEST SOURCE — não é referência científica real.",
        url: "https://example.org/fixture",
      },
    ],
  });
  const evidence = evidenceSchema.parse({
    contentSha256: revision(entry),
    sources: [
      {
        sourceId: "fixture-source",
        url: entry.sources[0].url,
        checkedAt: "2026-11-30",
        result: "verified",
        checkedBy: "SYNTHETIC TEST ONLY",
        evidence: "Evidência fictícia para testar o vínculo, não uma verificação científica real.",
        supportedBlocks: ["definicao", "contexto"],
      },
    ],
    unresolvedBlockers: [],
  });
  const approval = {
    decision: "approve-editorial-content",
    slug: "centros-de-dados",
    contentSha256: revision(entry),
    evidenceSha256: digest(evidence),
    reviewedAt: "2026-11-30",
    declaredBy: "SYNTHETIC TEST ONLY",
    declaration: "SIMULAÇÃO: esta declaração fictícia não constitui aprovação humana real.",
  };
  const pr: PullRequest = {
    number: 999,
    state: "OPEN",
    mergeable: "MERGEABLE",
    headRefOid: "a".repeat(40),
    baseRefName: "main",
    headRefName: "codex/fixture",
    files: [{ path: "content/topic-entries/centros-de-dados.json" }],
    statusCheckRollup: ["quality", "visual"].map((name) => ({
      name,
      status: "COMPLETED",
      conclusion: "SUCCESS",
    })),
  };
  const authorization = {
    decision: "authorize-merge-and-deploy",
    repository: "olavoli/sul-global-energiaesustentabilidade",
    slug: "centros-de-dados",
    contentSha256: revision(entry),
    headSha: pr.headRefOid,
    scopeSha256: scopeHash(pr.files),
    productionCommit: "d".repeat(40),
    productionVersion: "00000000-0000-4000-8000-000000000001",
    prNumber: pr.number,
    declaredBy: "SYNTHETIC TEST ONLY",
    declaration: "SIMULAÇÃO: não concede autorização de merge ou deploy reais.",
    authorizedAt: "2026-11-30T11:00:00Z",
    validUntil: "2026-11-30T14:00:00Z",
  };
  return { entry, evidence, approval, pr, authorization };
}
