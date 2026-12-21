"use client";

import { cn } from "@tibeb-ui/utils";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { normalizePath } from "../config/paths.js";
import { useDashboard } from "./context.js";
import { DashboardLink } from "./link.js";

export interface DashboardMainProps extends Omit<ComponentProps<"main">, "ref"> {
  /**
   * Render a `<main>` landmark. Turn it off when the dashboard sits inside another page's main
   * content, such as a documentation example. Defaults to true.
   */
  landmark?: boolean;
  /** After navigation, scroll to the top and move focus here. Defaults to true. */
  focusOnNavigate?: boolean;
  /** Content below the page, inside the scrolling area: usually `<DashboardFooter />`. */
  footer?: ReactNode;
}

/**
 * The scrolling content area. It centers content at the page width (or uses the full width, per
 * `layout.content`), and after each navigation it scrolls to the top and takes focus so screen
 * readers start at the new page.
 */
export function DashboardMain({
  landmark = true,
  focusOnNavigate = true,
  footer,
  className,
  children,
  ...props
}: DashboardMainProps) {
  const { dashboard, mainId, currentPath } = useDashboard();
  const ref = useRef<HTMLElement>(null);
  // A new query string, such as "?new" opening a dialog, is the same page: only paths count.
  const path = normalizePath(currentPath);
  const firstPath = useRef(path);

  useEffect(() => {
    const element = ref.current;
    // Not on the first page: focus stays where the browser put it.
    if (!element || path === firstPath.current) return;
    firstPath.current = "";
    element.scrollTop = 0;
    if (focusOnNavigate && !element.contains(document.activeElement)) {
      element.focus({ preventScroll: true });
    }
  }, [path, focusOnNavigate]);

  const Element = landmark ? "main" : "div";
  return (
    <Element
      ref={ref as never}
      id={mainId}
      // In the tab order, so keyboard users can scroll it even when a page has nothing to focus.
      tabIndex={0}
      data-slot="dashboard-main"
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-y-auto outline-none",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    >
      {/* A named container, so pages can respond to the width they get: `@3xl/page:grid-cols-4`. */}
      <div
        className={cn(
          "@container/page w-full flex-1 px-gutter py-6",
          dashboard.layout.content === "contained" && "mx-auto max-w-page",
        )}
      >
        {children}
      </div>
      {footer}
    </Element>
  );
}

/** The optional footer from the configuration's `footer`: a line of text and links. */
export function DashboardFooter({ className, ...props }: ComponentProps<"footer">) {
  const { dashboard } = useDashboard();
  const footer = dashboard.footer;
  if (!footer) return null;
  return (
    <footer
      data-slot="dashboard-footer"
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t px-gutter py-4 text-sm text-muted-foreground",
        className,
      )}
      {...props}
    >
      {footer.text ? <p>{footer.text}</p> : null}
      {footer.links && footer.links.length > 0 ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {footer.links.map((link) => (
            <li key={link.href}>
              <DashboardLink
                href={link.href}
                external={link.external}
                className="inline-flex items-center gap-1 rounded-sm underline-offset-4 hover:text-foreground hover:underline outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {link.label}
              </DashboardLink>
            </li>
          ))}
        </ul>
      ) : null}
    </footer>
  );
}
