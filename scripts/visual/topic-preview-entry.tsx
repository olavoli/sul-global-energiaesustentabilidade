import { createRoot } from "react-dom/client";
import { createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TagTopicPageView } from "@/routes/tag.$slug";
import { getTagTopic } from "@/content/tags";
import { compactPreviewFixture } from "./compact-fixture";

import "@/styles.css";
const entry = compactPreviewFixture(),
  topic = getTagTopic("eficiencia-energetica");
if (!topic || entry.status !== "prototype")
  throw Error("Prévia exige a fixture sintética e a taxonomia existente.");
const client = new QueryClient();
export function Preview() {
  return (
    <QueryClientProvider client={client}>
      <SiteHeader />
      <main id="conteudo">
        <TagTopicPageView topic={topic!} entry={entry} />
      </main>
      <SiteFooter />
    </QueryClientProvider>
  );
}
const root = createRootRoute({ component: Preview });
const index = createRoute({ getParentRoute: () => root, path: "/" });
const router = createRouter({ routeTree: root.addChildren([index]) });
const mount = document.getElementById("root");
if (!mount) throw Error("Preview mount missing");
createRoot(mount).render(<RouterProvider router={router} />);
