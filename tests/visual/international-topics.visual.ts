import { test, expect } from "@playwright/test";
import proposals from "../../docs/editorial/piloto-tags-internacionais/revisoes-e-evidencias.json" with { type: "json" };

for (const proposal of proposals) {
  test(`local scientific topic preview: ${proposal.key}`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (route) => {
      const hostname = new URL(route.request().url()).hostname;
      return ["localhost", "127.0.0.1"].includes(hostname) ? route.continue() : route.abort();
    });
    const entry = proposal.entry;
    const response = await page.goto(
      `/__topic-review?locale=${entry.locale}&topic=${entry.termId.slice(4)}`,
    );
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator("html")).toHaveAttribute("lang", entry.locale);
    await expect(page.locator("main h1")).toHaveText(entry.title);
    await expect(page.locator("#definicao > p").first()).toHaveText(entry.definition.paragraphs[0]);
    await expect(page.locator('#fontes li[id^="fonte-"]')).toHaveCount(entry.sources.length);
    await expect(page.locator("#artigos-relacionados")).toBeVisible();
    await expect(page.locator("main details")).toHaveCount(0);
    await expect(page.locator("main article").first()).toBeVisible();
    for (const image of await page.locator("main article img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty("complete", true);
      await image.evaluate((image) => (image as HTMLImageElement).decode());
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    const citation = page.locator('#definicao a[href^="#fonte-"]').first();
    await citation.focus();
    await expect(citation).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`#fonte-${entry.sources[0].id}$`));
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("A");
    await page.evaluate(() => window.scrollTo(0, 0));
    await info.attach(`${proposal.workflowKey}-prototype-NOT-APPROVED`, {
      body: await page.screenshot({ fullPage: true, animations: "disabled" }),
      contentType: "image/png",
    });
    expect(errors).toEqual([]);
  });
}
