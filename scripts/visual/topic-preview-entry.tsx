import { createRoot } from "react-dom/client";
import { createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TagTopicPageView } from "@/routes/tag.$slug";
import { getTagTopic } from "@/content/tags";
import { compactPreviewFixture } from "./compact-fixture";
import proposals from "../../docs/editorial/piloto-tags-internacionais/revisoes-e-evidencias.json";
import { topicEntrySchema } from "@/content/topic-entry-schema";
import { discoveryTopics } from "@/content/discovery";
import { TaxonomyPage } from "@/components/article/TaxonomyPage";
import { EditorialLocaleContext } from "@/content/locale-context";

import "@/styles.css";
const entry = compactPreviewFixture(),
  topic = getTagTopic("eficiencia-energetica");
if (!topic || entry.status !== "prototype")
  throw Error("Prévia exige a fixture sintética e a taxonomia existente.");
const params = new URLSearchParams(location.search);
const international = params.has("locale")
  ? proposals.find((p) => p.key === `${params.get("topic")}:${params.get("locale")}`)
  : undefined;
if (params.has("locale") && !international) throw Error("Proposta de prévia inexistente.");
const localizedEntry = international ? topicEntrySchema.parse(international.entry) : undefined;
const localizedTopic =
  localizedEntry && localizedEntry.locale !== "pt-BR"
    ? discoveryTopics(localizedEntry.locale).find((t) => t.term.id === localizedEntry.termId)
    : undefined;
document.documentElement.lang = localizedEntry?.locale ?? "pt-BR";
const client = new QueryClient();
export function Preview() {
  return (
    <EditorialLocaleContext.Provider value={localizedEntry?.locale ?? "pt-BR"}>
      <QueryClientProvider client={client}>
        <SiteHeader />
        <main id="conteudo">
          {localizedEntry && localizedTopic ? (
            <TaxonomyPage topic={localizedTopic} entry={localizedEntry} />
          ) : (
            <TagTopicPageView topic={topic!} entry={entry} />
          )}
        </main>
        <SiteFooter />
      </QueryClientProvider>
    </EditorialLocaleContext.Provider>
  );
}
const root = createRootRoute({ component: Preview });
const index = createRoute({ getParentRoute: () => root, path: "/" });
const router = createRouter({ routeTree: root.addChildren([index]) });
const mount = document.getElementById("root");
if (!mount) throw Error("Preview mount missing");
createRoot(mount).render(<RouterProvider router={router} />);
