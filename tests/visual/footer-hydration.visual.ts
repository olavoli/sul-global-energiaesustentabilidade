import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { test, expect } from "@playwright/test";

const paths = ["/", "/artigo/a-segunda-vida-dos-metais", "/podcasts", "/en", "/es"];
const timezonePairs = [
  { server: "UTC", browser: "America/Los_Angeles" },
  { server: "Asia/Tokyo", browser: "America/Sao_Paulo" },
];

for (const nextYear of [2027, 2028]) {
  for (const zones of timezonePairs) {
    test(`footer: ${nextYear - 1} to ${nextYear}, SSR ${zones.server}, browser ${zones.browser}`, async ({
      browser,
      request,
      baseURL,
      viewport,
    }) => {
      const templateResponse = await request.get("/__footer-hydration-template", {
        headers: { accept: "text/html" },
      });
      expect(templateResponse.status()).toBe(200);
      const template = await templateResponse.text();
      expect(template).toContain('src="/scripts/visual/review-entry.tsx"');
      for (const path of paths) {
        const ssr = execFileSync(
          "bun",
          [
            "run",
            "scripts/visual/footer-hydration-render.tsx",
            `${nextYear}-01-01T02:59:59.900Z`,
            path,
          ],
          {
            cwd: resolve(import.meta.dirname, "../.."),
            env: {
              ...process.env,
              TZ: zones.server,
              VITE_APP_ENV: process.env.VITE_APP_ENV ?? "development",
            },
            encoding: "utf8",
          },
        );
        expect(ssr).toContain(`data-year="${nextYear - 1}">${nextYear - 1}</span>`);
        const html = template
          .replace('<div id="root"></div>', `<div id="root" data-path="${path}">${ssr}</div>`)
          .replace(
            "/scripts/visual/review-entry.tsx",
            "/scripts/visual/footer-hydration-entry.tsx",
          );
        const context = await browser.newContext({
          timezoneId: zones.browser,
          viewport: viewport ?? undefined,
        });
        // Fulfilled fixture HTML needs explicit loopback access for Vite's local HMR socket.
        await context.grantPermissions(["local-network-access"], { origin: baseURL });
        const page = await context.newPage();
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        // Font downloads are irrelevant to hydration; keep the fixture offline and deterministic.
        await page.route("https://fonts.googleapis.com/**", (route) =>
          route.fulfill({ status: 200, contentType: "text/css", body: "" }),
        );
        // Midnight in Sao Paulo occurs after SSR but before the browser hydrates.
        await page.clock.install({ time: new Date(`${nextYear}-01-01T03:00:00.100Z`) });
        await page.route("**/__footer-hydration", (route) =>
          route.fulfill({ status: 200, contentType: "text/html", body: html }),
        );
        await page.goto(`${baseURL}/__footer-hydration`);
        await page.waitForFunction(() => window.footerHydration?.hydrated);
        const year = page.locator("#sulglobal-copyright-year");
        await expect(year).toHaveText(String(nextYear));
        await expect(year).toHaveAttribute("data-year", String(nextYear));
        expect(await page.evaluate(() => window.footerHydration.initialSnapshot)).toBe(
          String(nextYear - 1),
        );
        expect(await page.evaluate(() => window.footerHydration.errors)).toEqual([]);
        expect(
          await page.evaluate(
            () =>
              window.footerHydration.originalYearNode ===
              document.getElementById("sulglobal-copyright-year"),
          ),
        ).toBe(true);
        expect(errors).toEqual([]);
        await expect(page.locator('footer[lang="pt-BR"]')).toHaveCount(1);
        await expect(page.locator('footer a[href="/rss.xml"]')).toHaveCount(1);
        if (nextYear === 2027 && path === "/") {
          // An already open page also follows the next institutional year automatically.
          await page.clock.setSystemTime(new Date("2028-01-01T02:59:59.900Z"));
          await page.clock.runFor(60_000);
          await expect(year).toHaveText("2028");
          expect(await page.evaluate(() => window.footerHydration.errors)).toEqual([]);
          expect(errors).toEqual([]);
        }
        await context.close();
      }
    });
  }
}
