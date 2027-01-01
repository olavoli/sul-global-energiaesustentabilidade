/** The singular alias is HTTP-only; /podcasts remains the sole editorial URL. */
export function createPodcastRedirectResponse(request: Request): Response | undefined {
  const url = new URL(request.url);
  if (url.pathname !== "/podcast" && url.pathname !== "/podcast/") return;
  return new Response(null, {
    status: 301,
    headers: { location: `/podcasts${url.search}` },
  });
}
