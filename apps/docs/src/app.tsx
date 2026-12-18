import { Badge, Button, Skeleton, SoundToggle } from "@tibeb-ui/ui";
import { Menu } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { DocsSearch } from "./components/docs-search.js";
import { CustomizeMenu, ModeToggle } from "./components/theme-controls.js";
import { MobileNav, NavLinks } from "./components/navigation.js";
import { findRoute } from "./nav.js";
import { NotFoundPage } from "./pages/not-found.js";
import { href, usePath } from "./router.js";

export function App() {
  const path = usePath();
  const route = findRoute(path);
  const Page = route?.component ?? NotFoundPage;
  const [navOpen, setNavOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = `${route?.title ?? "Not found"} — TIBEB`;
  }, [route?.title]);

  // Focus moves to the heading on every navigation, but not on the first page load.
  const [lastPath, setLastPath] = useState(path);
  const [hasNavigated, setHasNavigated] = useState(false);
  if (path !== lastPath) {
    setLastPath(path);
    setHasNavigated(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-3"
      >
        Skip to content
      </button>

      <header className="sticky top-0 z-40 h-header border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-page items-center gap-3 px-gutter">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open navigation"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(true)}
          >
            <Menu />
          </Button>
          <a
            href={href("/")}
            className="flex items-center gap-2.5 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-lg bg-primary text-lg text-primary-foreground"
            >
              ጥ
            </span>
            <span className="font-heading text-lg font-semibold tracking-tight max-sm:sr-only">
              TIBEB
            </span>
            <span lang="am" className="hidden text-muted-foreground sm:inline">
              ጥበብ
            </span>
          </a>
          <Badge tone="primary" size="sm" className="hidden sm:inline-flex">
            v0.2 · Phase 6
          </Badge>
          <div className="ms-auto flex items-center gap-2">
            <DocsSearch currentPath={path} />
            <SoundToggle className="max-sm:hidden" />
            <CustomizeMenu />
            <ModeToggle />
          </div>
        </div>
      </header>

      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} currentPath={path} />

      <div className="mx-auto flex max-w-page">
        <aside className="sticky top-header hidden h-[calc(100dvh-var(--tb-header-height))] w-sidebar shrink-0 overflow-y-auto border-e py-8 ps-gutter pe-4 lg:block">
          <nav aria-label="Documentation">
            <NavLinks currentPath={path} />
          </nav>
        </aside>
        <main
          ref={mainRef}
          id="main"
          tabIndex={-1}
          className="min-w-0 flex-1 px-gutter py-10 outline-none lg:px-12"
        >
          <div className="mx-auto max-w-4xl">
            <Suspense fallback={<PageFallback />}>
              <Page />
              <RouteFocus key={path} enabled={hasNavigated} />
            </Suspense>
            <footer className="mt-20 border-t pt-6 text-sm text-muted-foreground">
              TIBEB (<span lang="am">ጥበብ</span>) — Craftsmanship meets technology.
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}

/**
 * Moves focus to the new page heading so screen reader and keyboard users land on it. It sits
 * inside the Suspense boundary next to the page, so it runs once the lazily loaded page exists.
 */
function RouteFocus({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    window.scrollTo({ top: 0 });
    document.getElementById("page-title")?.focus({ preventScroll: true });
  }, [enabled]);
  return null;
}

function PageFallback() {
  return (
    <div aria-busy="true" className="space-y-4">
      <span className="sr-only">Loading page…</span>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-5 w-full max-w-content" />
    </div>
  );
}
