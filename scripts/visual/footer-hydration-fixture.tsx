import { useEffect, useMemo } from "react";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { SiteFooter } from "../../src/components/layout/SiteFooter";
import { EditorialLocaleContext } from "../../src/content/locale-context";
import { languageForPath } from "../../src/content/i18n";

/** Isolated test tree; no public route or content mutation. */
export function FooterHydrationFixture({
  path,
  onHydrated,
}: {
  path: string;
  onHydrated?: () => void;
}) {
  const router = useMemo(
    () =>
      createRouter({
        routeTree: createRootRoute(),
        history: createMemoryHistory({ initialEntries: [path] }),
      }),
    [path],
  );
  useEffect(() => onHydrated?.(), [onHydrated]);
  return (
    <RouterContextProvider router={router}>
      <EditorialLocaleContext.Provider value={languageForPath(path)}>
        <SiteFooter />
      </EditorialLocaleContext.Provider>
    </RouterContextProvider>
  );
}
