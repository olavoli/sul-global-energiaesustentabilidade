import { useEditorialLocale } from "@/content/locale-context";
import { TaxonomyNavLink } from "@/components/navigation/TaxonomyNavLink";
import { useCallback, useReducer, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search } from "lucide-react";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "@/components/navigation/MobileMenu";
import { mobileMenuReducer } from "@/components/navigation/mobile-menu-state";
import { podcastNavItem, primaryNav } from "@/components/navigation/nav-items";
import { ScienceMenu } from "@/components/navigation/ScienceMenu";

export function SiteHeader() {
  const locale = useEditorialLocale();
  const [menuOpen, dispatchMenu] = useReducer(mobileMenuReducer, false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => dispatchMenu("close"), []);
  const today = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(new Date());

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="border-b border-border/60 bg-primary text-primary-foreground">
        <Container className="flex h-8 items-center justify-between">
          <span className="overline">Sul Global Energia e Sustentabilidade</span>
          <span className="hidden overline sm:inline" suppressHydrationWarning>
            {today}
          </span>
        </Container>
      </div>

      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            ref={menuTriggerRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:hidden"
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-dialog"
            onClick={() => dispatchMenu("toggle")}
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <div className="max-[399px]:[&_span]:hidden">
            <Logo />
          </div>
        </div>

        <nav aria-label="Navegação principal" className="hidden xl:flex xl:items-center xl:gap-5">
          {primaryNav
            .slice(0, 6)
            .map((item) =>
              item.params?.slug === "ciencia" ? (
                <ScienceMenu key={item.label} />
              ) : (
                <TaxonomyNavLink
                  key={item.label}
                  item={item}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                />
              ),
            )}
          <Link
            to={podcastNavItem.to}
            lang="pt-BR"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            {podcastNavItem.label}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={locale === "pt-BR" ? "/busca" : `/${locale}`}
            aria-label="Buscar no portal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-muted"
          >
            <Search className="h-4 w-4" aria-hidden />
          </a>
          <ThemeToggle />
        </div>
      </Container>

      <MobileMenu open={menuOpen} onClose={closeMenu} returnFocusRef={menuTriggerRef} />
    </header>
  );
}
