import { ADSENSE_SCRIPT_URL } from "../src/lib/advertising/adsense";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Same local SSR entry point as scripts/smoke-worker.ts. No network or remote bindings.
const worker = (await import(pathToFileURL(resolve(".output/server/index.mjs")).href)).default;
const context = { waitUntil: () => undefined };
const pt = "/artigo/terras-raras-os-17-elementos-que-movem-a-tecnologia-parte-1";
const en = "/en/article/rare-earths-17-elements-technology-brazil-part-1";
const es = "/es/articulo/tierras-raras-17-elementos-tecnologia-brasil-parte-1";
function assert(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}
async function get(path: string, status: number, adsEligible = status === 200) {
  const response = await worker.fetch(
    new Request(`https://sulglobalenergia.com.br${path}`),
    {},
    context,
  );
  const html = await response.text();
  assert(response.status === status, `${path}: HTTP ${response.status}, expected ${status}`);
  if (status === 200 && html.includes("<html")) {
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
    const scriptTags = (text: string) =>
      (text.match(/<script\b[^>]*>/gi) ?? []).filter((tag) => tag.includes(ADSENSE_SCRIPT_URL));
    const enabled = adsEligible && !response.headers.get("x-robots-tag")?.includes("noindex");
    assert(scriptTags(head).length === (enabled ? 1 : 0), `${path}: incorrect AdSense head count`);
    assert(scriptTags(html).length === (enabled ? 1 : 0), `${path}: duplicated AdSense script`);
    if (enabled) {
      assert(
        /\basync(?:[\s=>])/.test(scriptTags(head)[0]),
        `${path}: AdSense must be asynchronous`,
      );
      assert(
        /\bcrossorigin="anonymous"/i.test(scriptTags(head)[0]),
        `${path}: AdSense CORS mismatch`,
      );
    }
    assert(!/<ins\b[^>]*adsbygoogle/i.test(html), `${path}: ad unit unexpectedly added`);

    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
    assert(header && !header.includes("Language / Idioma"), `${path}: language selector remains`);
    assert(
      !/tradução indisponível|translation unavailable|traducción no disponible/.test(header),
      `${path}: obsolete translation message remains`,
    );
    assert(
      header.includes('aria-label="Buscar no portal"') &&
        /aria-label="Ativar modo (claro|escuro)"/.test(header),
      `${path}: search or theme control missing`,
    );
    assert(
      header.includes("Sul Global Energia e Sustentabilidade — página inicial"),
      `${path}: logo link missing`,
    );
  }
  if (!adsEligible)
    assert(!html.includes(ADSENSE_SCRIPT_URL), path + ": inesperado script AdSense");
  console.log(`OK ${path}: HTTP ${status}`);
  return html;
}
for (const path of [
  "/busca",
  "/busca?q=zzzauditoria",
  "/categoria/desenvolvimento",
  "/en?q=zzzauditoria",
  "/es?q=zzzauditoria",
  "/privacidade",
]) {
  const html = await get(path, 200, false);
  assert(html.includes('name="google-adsense-account"'), path + ": verificação AdSense ausente");
}
await get("/404-auditoria-adsense", 404);
const original = await get(pt, 200);
assert(original.includes(`<html lang="pt-BR"`), "PT lang changed");
const canonical = original.match(/rel="canonical" href="([^"]+)"/)?.[1];
assert(canonical && new URL(canonical).pathname === pt, "PT canonical changed");
const origin = new URL(canonical).origin;
const indexable = !original.includes('name="robots" content="noindex');
assert(
  !original.includes("Language / Idioma") && !original.includes("tradução indisponível"),
  "removed header language selector remains in SSR",
);
for (const locale of ["en", "es"]) {
  const catalog = await get(`/${locale}`, 200);
  assert(catalog.includes(`<html lang="${locale}"`), "HTML lang mismatch");
  assert(
    catalog.includes(
      indexable
        ? 'name="robots" content="index, follow"'
        : 'name="robots" content="noindex, nofollow"',
    ),
    "discovery indexing must follow the deployment environment",
  );
  assert(
    (catalog.match(/<article[ >]/g) ?? []).length >= 2,
    "discovery catalog must contain localized cards",
  );
  assert(
    catalog.includes(
      "/artigo/agrivoltaica-e-possivel-colher-alimentos-e-eletricidade-na-mesma-terra",
    ),
    "direct Portuguese original link missing",
  );
  assert(
    catalog.includes(
      locale === "en"
        ? "These are localised summaries, not full translations."
        : "Estos son resúmenes localizados, no traducciones completas.",
    ),
    "summary disclosure missing",
  );
  // Only the equivalent editorial entry pages may be alternates; never invent article editions.
  const entryAlternates = (catalog.match(/<link\b[^>]*\bhref[Ll]ang="[^"]*"[^>]*>/g) ?? []).map(
    (tag: string) => ({
      locale: tag.match(/\bhref[Ll]ang="([^"]*)"/)?.[1],
      href: tag.match(/\bhref="([^"]*)"/)?.[1],
    }),
  );
  const expectedEntryAlternates = indexable
    ? ["en", "es"].map((language) => ({ locale: language, href: `${origin}/${language}` }))
    : [];
  assert(
    JSON.stringify(entryAlternates) === JSON.stringify(expectedEntryAlternates),
    "entry alternates must be reciprocal clean EN/ES roots only, and absent outside production",
  );
  assert(
    catalog.includes(`rel="canonical" href="${origin}/${locale}"`),
    "catalog canonical mismatch",
  );
  const feed = await get(`/${locale}/rss.xml`, 200);
  assert(
    feed.includes(`<language>${locale}</language>`) &&
      !feed.includes(locale === "en" ? en : es) &&
      feed.includes("o-que-e-potencia") === indexable,
    "draft exposed in language RSS",
  );
}
for (const path of [en, es, "/en/article/not-a-translation", "/fr"]) {
  const missing = await get(path, 404);
  assert(!missing.includes('rel="canonical"'), "404 must not advertise canonical");
}
const sitemap = await get("/sitemap.xml", 200);
assert(
  sitemap.includes(pt) === indexable && !sitemap.includes(en) && !sitemap.includes(es),
  "draft exposed or PT publication changed in sitemap",
);
assert(
  sitemap.includes(`<loc>${origin}/en</loc>`) === indexable &&
    sitemap.includes(`<loc>${origin}/es</loc>`) === indexable,
  "discovery sitemap does not match indexability",
);
const rss = await get("/rss.xml", 200);
assert(
  rss.includes(pt) === indexable && !rss.includes(en) && !rss.includes(es),
  "Portuguese feed changed languages",
);
for (const path of ["/en/article/o-que-e-potencia", "/es/articulo/o-que-e-potencia"]) {
  const full = await get(path, 200);
  assert(
    full.includes('hrefLang="pt-BR"') || full.includes('hreflang="pt-BR"'),
    "published full edition lost its source alternate",
  );
}
console.log(
  "I18N SSR smoke: 20 local responses verified; discovery catalogs, full editions and draft exclusions preserved; no external requests.",
);
