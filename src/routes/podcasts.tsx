import { createFileRoute } from "@tanstack/react-router";
import { PodcastsPage } from "@/components/podcasts/PodcastsPage";
import { podcastsPageHead } from "@/lib/podcasts-seo";

export const Route = createFileRoute("/podcasts")({
  head: podcastsPageHead,
  component: PodcastsPage,
});
