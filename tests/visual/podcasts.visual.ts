import { test, expect } from "@playwright/test";
import { podcastEpisodes } from "../../src/components/podcasts/episodes";
import { checkHeader } from "./header-checks";

for (const theme of ["light", "dark"] as const) {
  test(`podcasts: four verified episodes, responsive artwork and keyboard (${theme})`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto("/podcasts");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sul Global — Podcasts");
    const toggle = page.getByRole("button", { name: /Ativar modo (claro|escuro)/ });
    if (
      (await page.locator("html").evaluate((e) => e.classList.contains("dark"))) !==
      (theme === "dark")
    )
      await toggle.click();
    await expect
      .poll(() => page.locator("html").evaluate((e) => e.classList.contains("dark")))
      .toBe(theme === "dark");
    const cards = page.locator("#episodios article");
    await expect(cards).toHaveCount(4);
    await page.locator("#episodios img").evaluateAll((images) =>
      Promise.all(
        images.map(async (image) => {
          const img = image as HTMLImageElement;
          img.loading = "eager";
          await img.decode();
        }),
      ),
    );
    for (const [index, episode] of podcastEpisodes.entries()) {
      const card = cards.nth(index);
      await expect(card.getByRole("heading", { level: 3 })).toHaveText(episode.title);
      await expect(card.locator("time")).toHaveAttribute("datetime", episode.publishedAt);
      const link = card.getByRole("link", {
        name: `Abrir vídeo no YouTube: ${episode.title}`,
        exact: true,
      });
      await expect(link).toHaveAttribute("href", episode.videoUrl);
      await expect(link).toHaveAttribute("target", "_blank");
      await link.focus();
      await expect(link).toBeFocused();
      const image = card.locator("img");
      expect(await image.evaluate((i) => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      if (episode.thumbnailImage) {
        await expect(image).toHaveAttribute("srcset", /480w.*720w.*1200w/);
        await expect(image).toHaveCSS("object-fit", "contain");
        expect(await image.evaluate((i) => (i as HTMLImageElement).currentSrc)).toContain(
          "/images/podcasts/",
        );
      }
      if (episode.articlePath)
        await expect(card.locator(`a[href="${episode.articlePath}"]`)).toBeVisible();
      else await expect(card.getByText("Para aprofundar")).toHaveCount(0);
    }
    await expect(page.locator("main iframe, main video, main audio")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await checkHeader(page, "pt-BR");
    await page.evaluate(() => {
      (document.activeElement as HTMLElement)?.blur();
      window.scrollTo(0, 0);
    });
    await info.attach(`podcasts-${theme}-candidate-NOT-APPROVED`, {
      body: await page.screenshot({ fullPage: true, animations: "disabled" }),
      contentType: "image/png",
    });
    expect(errors).toEqual([]);
  });
}
