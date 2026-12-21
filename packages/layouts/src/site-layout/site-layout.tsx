"use client";

import { IconButton, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Menu, X } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface SiteNavLink {
  label: ReactNode;
  href: string;
}

/** Whether a link is the current page: an exact match, or a section the path is inside. */
export function isCurrentLink(href: string, currentPath: string | undefined): boolean {
  if (!currentPath) return false;
  if (href === currentPath) return true;
  return href !== "/" && !href.startsWith("#") && currentPath.startsWith(`${href}/`);
}

export interface SiteLayoutLabels {
  skipToContent: string;
}

export const defaultSiteLayoutLabels: SiteLayoutLabels = { skipToContent: "Skip to content" };

export interface SiteLayoutProps extends Omit<ComponentProps<"div">, "children"> {
  /** Usually a `SiteHeader`. */
  header?: ReactNode;
  /** Usually a `SiteFooter`. */
  footer?: ReactNode;
  /** Renders `main` and the skip link. Turn off inside another page. Defaults to true. */
  landmark?: boolean;
  labels?: Partial<SiteLayoutLabels>;
  children: ReactNode;
}

/**
 * The frame of a marketing or content website: a header, the page and a footer, with a skip
 * link that moves focus to the content without changing the URL.
 */
export function SiteLayout({
  header,
  footer,
  landmark = true,
  labels: labelsProp,
  className,
  children,
  ...props
}: SiteLayoutProps) {
  const labels = { ...defaultSiteLayoutLabels, ...labelsProp };
  const mainId = useId();
  const main = useRef<HTMLDivElement>(null);
  const Main = landmark ? "main" : "div";
  return (
    <div
      data-slot="site-layout"
      className={cn("flex min-h-dvh w-full flex-col bg-background text-foreground", className)}
      {...props}
    >
      {landmark ? (
        <a
          href={`#${mainId}`}
          onClick={(event) => {
            // Move focus without a hash change, which hash-based routers read as navigation.
            event.preventDefault();
            main.current?.focus();
            main.current?.scrollIntoView();
          }}
          className="sr-only rounded-md bg-surface px-4 py-2 font-medium text-surface-foreground shadow-lg focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:outline-2 focus:outline-ring"
        >
          {labels.skipToContent}
        </a>
      ) : null}
      {header}
      <Main
        ref={main}
        id={mainId}
        tabIndex={-1}
        data-slot="site-layout-main"
        className="flex-1 outline-none"
      >
        {children}
      </Main>
      {footer}
    </div>
  );
}

export interface SiteHeaderLabels {
  navigation: string;
  openMenu: string;
  closeMenu: string;
}

export const defaultSiteHeaderLabels: SiteHeaderLabels = {
  navigation: "Main",
  openMenu: "Open menu",
  closeMenu: "Close menu",
};

export interface SiteHeaderProps extends Omit<ComponentProps<"header">, "children" | "ref"> {
  /** Your logo, usually a link home. */
  brand: ReactNode;
  links?: readonly SiteNavLink[];
  /** Marks the matching link as the current page. */
  currentPath?: string;
  /** Buttons at the end, such as "Sign in" and "Get started". Also shown in the menu. */
  actions?: ReactNode;
  /** Stays at the top while scrolling. Defaults to true. */
  sticky?: boolean;
  /** Renders a `header` landmark. Defaults to true. */
  landmark?: boolean;
  labels?: Partial<SiteHeaderLabels>;
}

/**
 * The website header: brand, navigation and actions, which fold into a menu below 48rem of
 * width. The menu is a disclosure: Escape or choosing a link closes it.
 */
export function SiteHeader({
  brand,
  links = [],
  currentPath,
  actions,
  sticky = true,
  landmark = true,
  labels: labelsProp,
  className,
  ...props
}: SiteHeaderProps) {
  const labels = { ...defaultSiteHeaderLabels, ...labelsProp };
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const Header = landmark ? "header" : "div";
  const hasMenu = links.length > 0 || Boolean(actions);

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.current?.focus();
  };

  const navList = (layout: "row" | "column") => (
    <ul className={cn("flex", layout === "row" ? "items-center gap-1" : "flex-col gap-1")}>
      {links.map((link) => {
        const current = isCurrentLink(link.href, currentPath);
        return (
          <li key={link.href}>
            <Link
              unstyled
              href={link.href}
              aria-current={current ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                "block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:text-foreground",
                layout === "column" && "px-3 py-2.5 text-base",
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <Header
      data-slot="site-header"
      onKeyDown={closeOnEscape}
      className={cn(
        "@container/site-header z-40 w-full border-b bg-background",
        // Only a sticky header has content scrolling under it to show through.
        sticky &&
          "sticky top-0 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70",
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-6 px-4 @lg/site-header:px-6">
        <div className="flex shrink-0 items-center">{brand}</div>
        {links.length > 0 ? (
          <nav aria-label={labels.navigation} className="hidden @3xl/site-header:block">
            {navList("row")}
          </nav>
        ) : null}
        {actions ? (
          <div className="ms-auto hidden items-center gap-2 @3xl/site-header:flex">{actions}</div>
        ) : null}
        {hasMenu ? (
          <IconButton
            ref={toggle}
            label={open ? labels.closeMenu : labels.openMenu}
            variant="ghost"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className="ms-auto @3xl/site-header:hidden"
          >
            {open ? <X /> : <Menu />}
          </IconButton>
        ) : null}
      </div>
      {hasMenu ? (
        <div
          id={menuId}
          hidden={!open}
          data-slot="site-header-menu"
          className="border-t bg-background px-4 pt-3 pb-5 @3xl/site-header:hidden"
        >
          {links.length > 0 ? <nav aria-label={labels.navigation}>{navList("column")}</nav> : null}
          {actions ? (
            <div className="mt-4 flex flex-wrap gap-2 border-t pt-4 *:flex-1">{actions}</div>
          ) : null}
        </div>
      ) : null}
    </Header>
  );
}

export interface SiteFooterColumn {
  title: ReactNode;
  links: readonly SiteNavLink[];
}

export interface SiteFooterSocialLink {
  /** The network's name, read by screen readers. */
  label: string;
  href: string;
  icon: ReactNode;
}

export interface SiteFooterProps extends Omit<ComponentProps<"footer">, "children" | "ref"> {
  brand?: ReactNode;
  /** A sentence about the company under the brand. */
  description?: ReactNode;
  columns?: readonly SiteFooterColumn[];
  social?: readonly SiteFooterSocialLink[];
  /** The bottom line: copyright, legal links, the company's registration. */
  legal?: ReactNode;
  /** Extra content beside the brand, such as a newsletter form. */
  children?: ReactNode;
  /** Renders a `footer` landmark. Defaults to true. */
  landmark?: boolean;
}

/** The website footer: brand, link columns, social links and the legal line. */
export function SiteFooter({
  brand,
  description,
  columns = [],
  social = [],
  legal,
  landmark = true,
  className,
  children,
  ...props
}: SiteFooterProps) {
  const Footer = landmark ? "footer" : "div";
  return (
    <Footer
      data-slot="site-footer"
      className={cn("@container/site-footer w-full border-t bg-muted/40", className)}
      {...props}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-14 @lg/site-footer:px-6">
        <div className="grid gap-12 @4xl/site-footer:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          {brand || description || children ? (
            <div className="grid content-start gap-4">
              {brand}
              {description ? (
                <p className="max-w-sm text-sm text-pretty text-muted-foreground">{description}</p>
              ) : null}
              {children}
            </div>
          ) : null}
          {columns.length > 0 ? (
            <div className="grid grid-cols-2 gap-8 @2xl/site-footer:grid-cols-4">
              {columns.map((column, index) => (
                <FooterColumn key={index} column={column} />
              ))}
            </div>
          ) : null}
        </div>
        {legal || social.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-8 text-sm text-muted-foreground">
            {legal ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">{legal}</div>
            ) : null}
            {social.length > 0 ? (
              <ul className="flex items-center gap-1">
                {social.map((link) => (
                  <li key={link.href}>
                    <Link
                      unstyled
                      href={link.href}
                      className="grid size-9 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring [&_svg]:size-4"
                    >
                      <span aria-hidden="true" className="contents">
                        {link.icon}
                      </span>
                      <span className="sr-only">{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </Footer>
  );
}

function FooterColumn({ column }: { column: SiteFooterColumn }) {
  const titleId = useId();
  return (
    <nav aria-labelledby={titleId} className="grid content-start gap-3">
      <h2 id={titleId} className="text-sm font-semibold">
        {column.title}
      </h2>
      <ul className="grid gap-2 text-sm">
        {column.links.map((link) => (
          <li key={link.href}>
            <Link
              unstyled
              href={link.href}
              className="rounded-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
