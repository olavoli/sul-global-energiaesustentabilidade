import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useRouterState,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ArticleDetailView } from "@/routes/artigo.$slug";
import { getArticleBySlug, getRelatedArticles } from "@/content/repository";
import { EditorialLocaleContext, LanguageNavigationContext } from "@/content/locale-context";
import { PodcastsProposal } from "@/components/podcasts/PodcastsProposal";
import { airConditioningSeoProposal } from "@/content/seo-proposals/air-conditioning";
import "@/styles.css";

const query = new QueryClient();
export function Preview() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const proposal = airConditioningSeoProposal;
  const article = path.startsWith("/artigo/") ? getArticleBySlug(path.slice(8)) : undefined;
  const isSeoProposal = article?.slug === proposal.slug;
  const displayed =
    article && isSeoProposal
      ? { ...article, seoDescription: proposal.proposedDescription }
      : article;
  useEffect(() => {
    document.documentElement.lang = "pt-BR";
    document.title = article
      ? `${article.seoTitle ?? article.title} — Sul Global`
      : "Sul Global — Podcasts";
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.name = "description";
      document.head.append(description);
    }
    description.content = isSeoProposal
      ? proposal.proposedDescription
      : "Podcasts do Sul Global: ciência, tecnologia e políticas públicas.";
  }, [article, isSeoProposal, proposal]);
  return (
    <QueryClientProvider client={query}>
      <EditorialLocaleContext.Provider value="pt-BR">
        <LanguageNavigationContext.Provider value={[]}>
          <div
            className="border-b border-border bg-muted px-4 py-2 text-center text-sm"
            data-review-notice
          >
            PRÉVIA LOCAL · Propostas em revisão. Nada publicado ou alterado em produção.
          </div>
          <SiteHeader />
          <main id="conteudo">
            {displayed ? (
              <ArticleDetailView
                article={displayed}
                related={getRelatedArticles(displayed)}
                previewOnly
              />
            ) : (
              <PodcastsProposal />
            )}
          </main>
          <SiteFooter />
        </LanguageNavigationContext.Provider>
      </EditorialLocaleContext.Provider>
    </QueryClientProvider>
  );
}
const root = createRootRoute({ component: Preview });
const index = createRoute({ getParentRoute: () => root, path: "/" });
const rest = createRoute({ getParentRoute: () => root, path: "$" });
const router = createRouter({ routeTree: root.addChildren([index, rest]) });
const mount = document.getElementById("root");
if (!mount) throw new Error("Local preview mount missing");
createRoot(mount).render(<RouterProvider router={router} />);
