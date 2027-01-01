import { expect, test } from "bun:test";
import { createPodcastRedirectResponse } from "./podcast-redirect";

for (const path of ["/podcast", "/podcast/"]) {
  for (const search of [
    "",
    "?utm_source=chatgpt.com",
    "?q=a%20b&q=c+d&empty=&flag&next=https%3A%2F%2Fexample.com%2Fx%3Fa%3D1",
  ]) {
    for (const method of ["GET", "HEAD"]) {
      test(`${method} ${path}${search}: single permanent hop preserving the raw query`, async () => {
        const request = new Request(`https://sulglobalenergia.com.br${path}${search}`, { method });
        const response = createPodcastRedirectResponse(request);
        expect(response?.status).toBe(301);
        expect(response?.headers.get("location")).toBe(`/podcasts${search}`);
        expect(await response?.text()).toBe("");
        const target = new URL(response!.headers.get("location")!, request.url);
        expect(target.origin).toBe("https://sulglobalenergia.com.br");
        expect(createPodcastRedirectResponse(new Request(target, { method }))).toBeUndefined();
      });
    }
  }
}

test("does not redirect the official page, unrelated routes or lookalikes", () => {
  for (const path of [
    "/podcasts",
    "/podcasts?utm_source=test",
    "/",
    "/rota-inexistente",
    "/podcast/inexistente",
    "/podcast-inexistente",
    "/Podcast",
    "/en/podcast",
    "/es/podcast",
    "/%70odcast",
  ]) {
    expect(
      createPodcastRedirectResponse(new Request(`https://sulglobalenergia.com.br${path}`)),
      path,
    ).toBeUndefined();
  }
});
