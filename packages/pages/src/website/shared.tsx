"use client";

import { useScrollSpy } from "@tibeb-ui/hooks";
import { cn } from "@tibeb-ui/utils";
import { useId, type ComponentProps, type MouseEvent, type ReactNode } from "react";

/** A date as a `Date` or an ISO string. Date-only strings ("2026-11-20") are local dates. */
export type DateInput = Date | string;

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses a date, reading "YYYY-MM-DD" as a local date so it never shifts a day by time zone. */
export function toDate(value: DateInput): Date {
  if (value instanceof Date) return value;
  const match = DATE_ONLY.exec(value);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Date(value);
}

/** A machine-readable `dateTime` for `<time>`: the date only, in local time. */
export function toDateTime(value: DateInput): string {
  const date = toDate(value);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Formats a date for reading, such as "20 Nov 2026" in the given locale. */
export function formatDate(
  value: DateInput,
  locale?: Intl.LocalesArgument,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
): string {
  return new Intl.DateTimeFormat(locale, options).format(toDate(value));
}

export interface WebsitePageProps extends ComponentProps<"div"> {
  /** `narrow` suits a form or a single text column; `wide` suits grids. */
  width?: "narrow" | "default" | "wide";
}

const widths = { narrow: "max-w-3xl", default: "max-w-6xl", wide: "max-w-7xl" };

/** The content frame of a website page: centered, padded and responsive to its own width. */
export function WebsitePage({
  width = "default",
  className,
  children,
  ...props
}: WebsitePageProps) {
  return (
    <div className={cn("@container/page w-full", className)} {...props}>
      <div
        className={cn(
          "mx-auto grid w-full gap-12 px-4 py-12 @lg/page:px-6 @3xl/page:gap-16 @3xl/page:py-16",
          widths[width],
        )}
      >
        {children}
      </div>
    </div>
  );
}

export interface PageIntroProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  titleId?: string;
  /** Content under the description, such as actions or a search field. */
  children?: ReactNode;
  className?: string;
}

/** The page's opening: eyebrow, the h1 and a short description. */
export function PageIntro({
  eyebrow,
  title,
  description,
  titleId,
  children,
  className,
}: PageIntroProps) {
  return (
    <header className={cn("grid max-w-3xl gap-4", className)}>
      {eyebrow ? <p className="text-sm font-semibold text-primary-emphasis">{eyebrow}</p> : null}
      <h1
        id={titleId}
        className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance @3xl/page:text-5xl"
      >
        {title}
      </h1>
      {description ? (
        <div className="text-lg text-pretty text-muted-foreground">{description}</div>
      ) : null}
      {children}
    </header>
  );
}

export interface TocItem {
  /** The id of the heading or section the entry jumps to. */
  id: string;
  label: ReactNode;
  /** 3 indents the entry under the previous one. */
  level?: 2 | 3;
}

export interface TableOfContentsProps extends Omit<ComponentProps<"nav">, "children" | "title"> {
  items: readonly TocItem[];
  /** The visible title, which also names the navigation. */
  title?: ReactNode;
  /** The entry to mark as current. Defaults to the section being read. */
  activeId?: string;
  /**
   * Write the entry's `#id` to the address bar, so the section can be shared. Defaults to true.
   * Turn it off when the hash is used for routing.
   */
  syncHash?: boolean;
}

/** Scrolls to a section and moves focus there, so the next Tab continues from it. */
export function jumpToSection(id: string, syncHash: boolean): boolean {
  const target = document.getElementById(id);
  if (!target) return false;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  target.scrollIntoView?.({ behavior: reduce ? "auto" : "smooth", block: "start" });
  if (syncHash) window.history.replaceState(window.history.state, "", `#${id}`);
  return true;
}

/**
 * In-page navigation for long pages. The current section is marked with
 * `aria-current="location"` as the reader scrolls.
 */
export function TableOfContents({
  items,
  title = "On this page",
  activeId,
  syncHash = true,
  className,
  ...props
}: TableOfContentsProps) {
  const titleId = useId();
  const spied = useScrollSpy(items.map((item) => item.id));
  const current = activeId ?? spied;

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (jumpToSection(id, syncHash)) event.preventDefault();
  };

  return (
    <nav
      aria-labelledby={titleId}
      data-slot="table-of-contents"
      className={cn("grid content-start gap-3 text-sm", className)}
      {...props}
    >
      <p id={titleId} className="font-semibold">
        {title}
      </p>
      <ol className="grid gap-0.5 border-s">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={current === item.id ? "location" : undefined}
              onClick={(event) => jump(event, item.id)}
              className={cn(
                "-ms-px block border-s-2 border-transparent py-1.5 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring aria-[current=location]:border-primary aria-[current=location]:font-medium aria-[current=location]:text-foreground",
                item.level === 3 ? "ps-7" : "ps-4",
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
