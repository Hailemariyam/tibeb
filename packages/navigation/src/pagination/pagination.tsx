"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import { buttonVariants } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { getPaginationItems } from "./get-pagination-items.js";

export interface PaginationLabels {
  /** Name of the navigation landmark. */
  nav: string;
  previous: string;
  next: string;
  /** Accessible name of a page button, e.g. `(page) => \`Page ${page}\``. */
  page: (page: number) => string;
}

const defaultLabels: PaginationLabels = {
  nav: "Pagination",
  previous: "Previous",
  next: "Next",
  page: (page) => `Page ${page}`,
};

export interface PaginationProps extends Omit<ComponentProps<"nav">, "onChange"> {
  /** Number of pages. Nothing renders when it is less than 1. */
  totalPages: number;
  /** The current page (controlled), starting at 1. */
  page?: number;
  /** The initial page when uncontrolled. Defaults to 1. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Pages shown on each side of the current page. Defaults to 1. */
  siblingCount?: number;
  /** Pages always shown at the start and end. Defaults to 1. */
  boundaryCount?: number;
  /**
   * Render links instead of buttons, for server-rendered or shareable pages. Return the URL for
   * a page. `onPageChange` is still called when a link is clicked, after the browser has started
   * following it; with a client-side router, derive `page` from the URL instead.
   */
  getPageHref?: (page: number) => string;
  size?: "sm" | "md";
  /** Translated text. Unspecified labels keep their English defaults. */
  labels?: Partial<PaginationLabels>;
}

/**
 * Moves through pages of results. The current page is marked with `aria-current="page"`,
 * Previous and Next are disabled at the ends, and the control stays the same width as the
 * page changes.
 */
export function Pagination({
  totalPages,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  siblingCount,
  boundaryCount,
  getPageHref,
  size = "md",
  labels: labelOverrides,
  className,
  ...props
}: PaginationProps) {
  const [rawPage, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });
  const { play } = useSound();
  if (totalPages < 1) return null;

  const labels = { ...defaultLabels, ...labelOverrides };
  const page = Math.min(Math.max(1, rawPage), totalPages);
  const items = getPaginationItems({ page, totalPages, siblingCount, boundaryCount });
  const buttonSize = size === "sm" ? "sm" : "md";
  const cell = size === "sm" ? "min-w-control-sm px-2" : "min-w-control-md px-2";

  const control = (target: number, disabled: boolean, content: ReactNode, extra: ControlExtra) => (
    <PageControl
      target={target}
      disabled={disabled}
      href={getPageHref?.(target)}
      onSelect={(target) => {
        play("select");
        setPage(target);
      }}
      className={cn(
        // The current page is outlined, so it stands out without relying on color alone.
        buttonVariants({ variant: extra.current ? "outline" : "ghost", size: buttonSize }),
        extra.className,
      )}
      aria-label={extra.label}
      aria-current={extra.current ? "page" : undefined}
    >
      {content}
    </PageControl>
  );

  return (
    <nav
      data-slot="pagination"
      aria-label={labels.nav}
      className={cn("flex justify-center", className)}
      {...props}
    >
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          {control(
            page - 1,
            page <= 1,
            <>
              <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
              <span className="hidden sm:inline">{labels.previous}</span>
            </>,
            { label: labels.previous, className: "gap-1 px-2.5 sm:ps-2" },
          )}
        </li>
        {items.map((item) =>
          item.type === "ellipsis" ? (
            <li key={`ellipsis-${item.position}`} aria-hidden="true">
              <span
                className={cn(
                  "flex items-center justify-center text-muted-foreground",
                  size === "sm" ? "size-control-sm" : "size-control-md",
                )}
              >
                <Ellipsis className="size-4" />
              </span>
            </li>
          ) : (
            <li key={item.page}>
              {control(item.page, false, item.page, {
                label: labels.page(item.page),
                current: item.page === page,
                className: cn(cell, "tabular-nums"),
              })}
            </li>
          ),
        )}
        <li>
          {control(
            page + 1,
            page >= totalPages,
            <>
              <span className="hidden sm:inline">{labels.next}</span>
              <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
            </>,
            { label: labels.next, className: "gap-1 px-2.5 sm:pe-2" },
          )}
        </li>
      </ul>
    </nav>
  );
}

interface ControlExtra {
  label: string;
  current?: boolean;
  className?: string;
}

interface PageControlProps {
  target: number;
  disabled: boolean;
  href: string | undefined;
  onSelect: (page: number) => void;
  className: string;
  children: ReactNode;
  "aria-label": string;
  "aria-current": "page" | undefined;
}

function PageControl({ target, disabled, href, onSelect, children, ...rest }: PageControlProps) {
  if (href === undefined) {
    return (
      <button
        type="button"
        data-slot="pagination-button"
        disabled={disabled}
        onClick={() => onSelect(target)}
        {...rest}
      >
        {children}
      </button>
    );
  }

  if (disabled) {
    // A link without href is not focusable; keep it announced as an unavailable link.
    return (
      <a data-slot="pagination-link" role="link" aria-disabled="true" data-disabled="" {...rest}>
        {children}
      </a>
    );
  }

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Let modified clicks (new tab, new window) behave as normal links.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    // Update after the browser has followed the link. React re-renders synchronously at the end
    // of the click, which would change this link's href before the browser reads it.
    setTimeout(() => onSelect(target), 0);
  };

  return (
    <a data-slot="pagination-link" href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
