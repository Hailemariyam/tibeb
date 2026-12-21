import { Button, Separator, Skeleton, SoundToggle } from "@tibeb-ui/ui";
import { Menu } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { PagePager } from "./components/doc-page.js";
import { DocsSearch } from "./components/docs-search.js";
import { CustomizeMenu, ModeToggle } from "./components/theme-controls.js";
import { MobileNav, NavLinks } from "./components/navigation.js";
import { TableOfContents } from "./components/table-of-contents.js";
import { findRoute, HomePage } from "./nav.js";
import { NotFoundPage } from "./pages/not-found.js";
import { href, usePath } from "./router.js";

export function App() {
  const path = usePath();
  const isHome = path === "/";
  const route = findRoute(path);
  const Page = isHome ? HomePage : (route?.component ?? NotFoundPage);
  const [navOpen, setNavOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = isHome
      ? "TIBEB — Beautiful components, accessible in every language"
      : `${route?.title ?? "Not found"} — TIBEB`;
  }, [isHome, route?.title]);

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

      <header className="sticky top-0 z-40 h-header border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[90rem] items-center gap-2 px-4 lg:px-6">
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
            className="me-2 flex items-center gap-2 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-lg bg-primary text-base text-primary-foreground"
            >
              ጥ
            </span>
            <span className="font-heading text-base font-semibold tracking-tight max-sm:sr-only">
              TIBEB
            </span>
          </a>
          <MainNav path={path} />
          <div className="ms-auto flex items-center gap-1.5">
            <DocsSearch currentPath={path} />
            <Separator
              orientation="vertical"
              className="mx-1 max-sm:hidden data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
            />
            <Button asChild variant="ghost" size="icon-sm" className="max-sm:hidden">
              <a href={REPOSITORY} target="_blank" rel="noreferrer" aria-label="TIBEB on GitHub">
                <GitHubMark />
              </a>
            </Button>
            <SoundToggle size="sm" className="max-sm:hidden" />
            <CustomizeMenu />
            <ModeToggle />
          </div>
        </div>
      </header>

      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} currentPath={path} />

      {isHome ? (
        <main ref={mainRef} id="main" tabIndex={-1} className="outline-none">
          <Suspense fallback={<PageFallback />}>
            <Page />
            <RouteFocus key={path} enabled={hasNavigated} />
          </Suspense>
          <footer className="border-t py-8 text-center text-sm text-muted-foreground">
            TIBEB (<span lang="am">ጥበብ</span>): craftsmanship meets technology. Open source under
            the MIT license.
          </footer>
        </main>
      ) : (
        <div className="mx-auto flex max-w-[90rem]">
          <aside className="sticky top-header hidden h-[calc(100dvh-var(--tb-header-height))] w-64 shrink-0 overflow-y-auto py-6 ps-4 pe-3 lg:block">
            <nav aria-label="Documentation">
              <NavLinks currentPath={path} />
            </nav>
          </aside>
          <div
            aria-hidden="true"
            className="sticky top-header hidden h-[calc(100dvh-var(--tb-header-height))] w-px shrink-0 bg-linear-to-b from-transparent via-border to-transparent lg:block"
          />
          <main
            ref={mainRef}
            id="main"
            tabIndex={-1}
            className="min-w-0 flex-1 px-4 py-8 outline-none sm:px-6 lg:px-10 lg:py-10"
          >
            <div className="mx-auto flex max-w-[68rem] gap-10">
              <div className="min-w-0 flex-1">
                <Suspense fallback={<PageFallback />}>
                  <Page />
                  <RouteFocus key={path} enabled={hasNavigated} />
                </Suspense>
                <PagePager path={path} />
                <footer className="mt-12 border-t pt-6 text-sm text-muted-foreground">
                  TIBEB (<span lang="am">ጥበብ</span>): craftsmanship meets technology. Open source
                  under the MIT license.
                </footer>
              </div>
              <aside className="hidden w-48 shrink-0 min-[1440px]:block">
                <div className="sticky top-[calc(var(--tb-header-height)+2.5rem)] max-h-[calc(100dvh-var(--tb-header-height)-5rem)] overflow-y-auto">
                  <TableOfContents path={path} />
                </div>
              </aside>
            </div>
          </main>
        </div>
      )}
    </>
  );
}

const REPOSITORY = "https://github.com/Hailemariyam/tibeb";

const MAIN_LINKS = [
  {
    title: "Docs",
    path: "/introduction",
    match: ["/introduction", "/getting-started", "/foundations"],
  },
  { title: "Components", path: "/components", match: ["/components"] },
  { title: "Blocks", path: "/blocks/marketing", match: ["/blocks"] },
  { title: "Charts", path: "/charts", match: ["/charts"] },
  { title: "Pages", path: "/pages/layouts", match: ["/pages", "/dashboard"] },
  { title: "Templates", path: "/templates/admin", match: ["/templates"] },
  { title: "Themes", path: "/getting-started/theme-builder", match: [] },
] as const;

function MainNav({ path }: { path: string }) {
  const current =
    MAIN_LINKS.find((link) => link.path === path) ??
    MAIN_LINKS.find((link) => link.match.some((prefix) => path.startsWith(prefix)));
  return (
    <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
      {MAIN_LINKS.map((link) => (
        <a
          key={link.title}
          href={href(link.path)}
          aria-current={current === link ? "page" : undefined}
          className="rounded-md px-2.5 py-1.5 text-sm font-medium text-foreground/70 transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring aria-[current=page]:text-foreground"
        >
          {link.title}
        </a>
      ))}
    </nav>
  );
}

/** GitHub's mark (from Octicons, MIT), for the repository link. */
function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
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
