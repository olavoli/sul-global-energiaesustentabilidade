import { sourceTerm, taxonomyPath } from "@/content/taxonomy-catalog";
import { articleUi, useEditorialLocale } from "@/content/locale-context";
import { Link } from "@tanstack/react-router";
import { Instagram, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "./Container";
import { getArticlesByCategory } from "@/content/repository";
import { categories } from "@/data/categories";
import { useEffect, useState } from "react";

const copyrightYearId = "sulglobal-copyright-year";
const institutionalYear = new Intl.DateTimeFormat("pt-BR", {
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

function currentYear() {
  return institutionalYear.format(new Date());
}

function initialYear() {
  // Hydrate the actual SSR snapshot, even if midnight passed while HTML was in transit.
  const snapshot =
    typeof document === "undefined"
      ? undefined
      : document.getElementById(copyrightYearId)?.getAttribute("data-year");
  return snapshot && /^\d{4}$/.test(snapshot) ? snapshot : currentYear();
}

export function SiteFooter() {
  const [year, setYear] = useState(initialYear);
  useEffect(() => {
    const updateYear = () => setYear(currentYear());
    updateYear();
    const timer = window.setInterval(updateYear, 60_000);
    document.addEventListener("visibilitychange", updateYear);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", updateYear);
    };
  }, []);
  const locale = useEditorialLocale();
  const ui = articleUi[locale];
  const hasDevelopmentArticles = getArticlesByCategory("desenvolvimento").length > 0;
  const footerCategories = categories.filter(
    (category) => category.slug !== "desenvolvimento" || hasDevelopmentArticles,
  );
  return (
    <footer lang="pt-BR" className="mt-24 border-t border-border bg-muted/40">
      <Container className="grid gap-10 py-14 md:grid-cols-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-foreground">
            Sul <span className="text-primary">Global</span>
          </h2>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Energia e Sustentabilidade
          </p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Jornalismo editorial brasileiro sobre energia, transição, ciência e desenvolvimento —
            para leitores que precisam de rigor técnico, não manchete.
          </p>
        </div>

        <nav
          aria-label={
            locale === "en" ? "Categories" : locale === "es" ? "Categorías" : "Categorias"
          }
          lang={locale}
        >
          <h3 className="overline text-muted-foreground">
            {locale === "en" ? "Categories" : locale === "es" ? "Categorías" : "Categorias"}
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {footerCategories.map((c) => (
              <li key={c.slug}>
                <Link
                  to={taxonomyPath(sourceTerm("category", c.slug), locale)}
                  className="text-foreground hover:underline"
                >
                  {sourceTerm("category", c.slug).editions[locale].label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Institucional">
          <h3 className="overline text-muted-foreground">Institucional</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/sobre" className="text-foreground hover:underline">
                Sobre
              </Link>
            </li>
            <li>
              <Link to="/contato" className="text-foreground hover:underline">
                Contato
              </Link>
            </li>
            <li>
              <Link to="/busca" className="text-foreground hover:underline">
                Busca
              </Link>
            </li>
            <li>
              <Link to="/privacidade" className="text-foreground hover:underline">
                Privacidade
              </Link>
            </li>
            <li>
              <Link to="/termos" className="text-foreground hover:underline">
                Termos
              </Link>
            </li>
            <li>
              <Link to="/politica-editorial" className="text-foreground hover:underline">
                Política editorial
              </Link>
            </li>
            <li>
              <Link to="/metodologia" className="text-foreground hover:underline">
                Metodologia
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h3 className="overline text-muted-foreground">Acompanhe</h3>
          <ul
            className="mt-4 flex flex-wrap gap-3 text-sm text-foreground"
            aria-label="Redes sociais e RSS"
          >
            <li>
              <Button asChild variant="outline" className="min-h-11 focus-visible:ring-2">
                <a
                  href="https://www.linkedin.com/company/sul-global-energia-e-sustentabilidade"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin aria-hidden="true" />
                  LinkedIn
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </Button>
            </li>
            <li>
              <Button asChild variant="outline" className="min-h-11 focus-visible:ring-2">
                <a
                  href="https://www.instagram.com/sulglobalenergia"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram aria-hidden="true" />
                  Instagram
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </Button>
            </li>
            <li>
              <a
                href="/rss.xml"
                lang={locale}
                className="rounded border border-border px-2 py-1 text-foreground hover:underline"
              >
                {ui.originalRss}
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col items-start justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            ©{" "}
            <span id={copyrightYearId} data-year={year}>
              {year}
            </span>{" "}
            Sul Global Energia e Sustentabilidade. Todos os direitos reservados.
          </p>
          <p lang={locale}>{ui.editionLanguage}</p>
        </Container>
      </div>
    </footer>
  );
}
