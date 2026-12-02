import type { TopicEntry, TopicEntryLocale } from "./topic-entry-schema";

export const topicEntryCopy = (locale: TopicEntryLocale) =>
  ({
    "pt-BR": {
      sources: "Fontes:",
      reference: "Consultar referência",
      navigation: "Seções do verbete",
      references: "Fontes e referências",
      compactReferences: "Referências",
      related: "Artigos relacionados",
      definition: "Definição científica",
      guide: "Guia de leitura",
      within: "Neste verbete",
      navigate: "Neste verbete — navegar pelas seções",
      checked: "Fontes consultadas em",
      approved: "Revisão editorial aprovada em",
      pending:
        "Revisão editorial formal pendente; nenhuma aprovação científica humana foi registrada.",
      note: "Rota de produção, emissões e viabilidade econômica são avaliações diferentes.",
    },
    en: {
      sources: "Sources:",
      reference: "Consult reference",
      navigation: "Entry sections",
      references: "Sources and references",
      compactReferences: "References",
      related: "Related articles",
      definition: "Scientific definition",
      guide: "Reading guide",
      within: "In this entry",
      navigate: "In this entry — navigate sections",
      checked: "Sources accessed on",
      approved: "Editorial review approved on",
      pending: "Formal editorial review pending; no human scientific approval has been recorded.",
      note: "Follow the cited sources to examine the scope and limitations of each concept.",
    },
    es: {
      sources: "Fuentes:",
      reference: "Consultar referencia",
      navigation: "Secciones de la entrada",
      references: "Fuentes y referencias",
      compactReferences: "Referencias",
      related: "Artículos relacionados",
      definition: "Definición científica",
      guide: "Guía de lectura",
      within: "En esta entrada",
      navigate: "En esta entrada — navegar por secciones",
      checked: "Fuentes consultadas el",
      approved: "Revisión editorial aprobada el",
      pending:
        "Revisión editorial formal pendiente; no se ha registrado aprobación científica humana.",
      note: "Consulte las fuentes para conocer el alcance y las limitaciones de cada concepto.",
    },
  })[locale];

export function topicEntryDate(day: string, locale: TopicEntryLocale) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(day + "T00:00:00Z"),
  );
}
export function topicEntryReviewText(entry: TopicEntry) {
  if (entry.status === "validated-translation")
    return entry.locale === "es"
      ? "Traducción automática por IA de un original PT-BR aprobado por una persona. Validación automática; sin revisión humana de esta traducción ni certificación científica integral."
      : "AI translation of a human-approved PT-BR original. Automatically validated; no human review of this translation or comprehensive scientific certification.";
  const copy = topicEntryCopy(entry.locale);
  return entry.editorialReviewedAt
    ? `${copy.approved} ${topicEntryDate(entry.editorialReviewedAt, entry.locale)}.`
    : copy.pending;
}
