import { hydrateRoot } from "react-dom/client";
import { FooterHydrationFixture } from "./footer-hydration-fixture";
import "../../src/styles.css";

declare global {
  interface Window {
    footerHydration: {
      initialSnapshot: string | null;
      hydrated: boolean;
      errors: string[];
      originalYearNode: HTMLElement | null;
    };
  }
}
const root = document.getElementById("root");
if (!root?.dataset.path) throw Error("SSR fixture missing");
const originalYearNode = document.getElementById("sulglobal-copyright-year");
window.footerHydration = {
  initialSnapshot: originalYearNode?.getAttribute("data-year") ?? null,
  hydrated: false,
  errors: [],
  originalYearNode,
};
hydrateRoot(
  root,
  <FooterHydrationFixture
    path={root.dataset.path}
    onHydrated={() => {
      window.footerHydration.hydrated = true;
    }}
  />,
  { onRecoverableError: (error) => window.footerHydration.errors.push(String(error)) },
);
