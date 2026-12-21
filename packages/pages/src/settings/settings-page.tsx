"use client";

import { Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useId, type ReactNode } from "react";
import { AppPage, AppPageHeader, type PageCrumb } from "../app/app-page.js";

export interface SettingsSectionLink {
  id: string;
  label: string;
  /** Shown under the section heading. */
  description?: ReactNode;
  /** A short hint under the label in the wide layout: "Password and 2FA". */
  hint?: string;
  /** Decorative. */
  icon?: ReactNode;
  /** A route for the section. Without it, the section is chosen with `onSectionChange`. */
  href?: string;
}

export interface SettingsPageProps {
  /** Defaults to "Settings". */
  title?: ReactNode;
  description?: ReactNode;
  breadcrumbs?: readonly PageCrumb[];
  sections: readonly SettingsSectionLink[];
  /** The id of the section shown. */
  current: string;
  /** Called with a section id, for sections without `href`. */
  onSectionChange?: (id: string) => void;
  /** Names the section list. Defaults to "Settings sections". */
  navLabel?: string;
  /** Beside the section heading, such as a "Docs" link. */
  sectionActions?: ReactNode;
  /** The current section's content: cards, forms and lists. */
  children: ReactNode;
  className?: string;
}

const itemClasses = (active: boolean) =>
  cn(
    "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm whitespace-nowrap transition-colors outline-none",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    active
      ? "bg-primary-soft font-medium text-primary-emphasis"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );

/**
 * Settings in sections: a list of sections beside the content on wide screens (a scrolling row
 * above it on narrow ones), the section heading and description, and the section's cards.
 * Sections are routes (`href`) or state (`onSectionChange`), so it fits any router.
 */
export function SettingsPage({
  title = "Settings",
  description,
  breadcrumbs,
  sections,
  current,
  onSectionChange,
  navLabel = "Settings sections",
  sectionActions,
  children,
  className,
}: SettingsPageProps) {
  const headingId = useId();
  const section = sections.find((entry) => entry.id === current) ?? sections[0];

  return (
    <AppPage className={className}>
      <AppPageHeader
        title={title}
        {...(description ? { description } : {})}
        {...(breadcrumbs ? { breadcrumbs } : {})}
      />
      <div className="grid grid-cols-1 items-start gap-6 @3xl/page:grid-cols-[14rem_minmax(0,1fr)] @3xl/page:gap-8">
        <nav
          aria-label={navLabel}
          // A scroll box must be positioned, so sr-only text inside stays clipped.
          className="relative -mx-1 overflow-x-auto px-1 pb-1 @3xl/page:sticky @3xl/page:top-4 @3xl/page:overflow-visible"
        >
          <ul className="flex gap-1 @3xl/page:grid">
            {sections.map((entry) => {
              const active = entry.id === section?.id;
              const content = (
                <>
                  {entry.icon ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-md border bg-surface transition-colors [&_svg]:size-4",
                        active
                          ? "border-primary/30 text-primary-emphasis"
                          : "group-hover:text-foreground",
                      )}
                    >
                      {entry.icon}
                    </span>
                  ) : null}
                  <span className="grid min-w-0">
                    <span>{entry.label}</span>
                    {entry.hint ? (
                      <span
                        className={cn(
                          "hidden truncate text-xs font-normal @3xl/page:block",
                          active ? "text-primary-emphasis" : "text-muted-foreground",
                        )}
                      >
                        {entry.hint}
                      </span>
                    ) : null}
                  </span>
                </>
              );
              return (
                <li key={entry.id} className="shrink-0">
                  {entry.href ? (
                    <Link
                      href={entry.href}
                      unstyled
                      aria-current={active ? "page" : undefined}
                      className={itemClasses(active)}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      aria-current={active ? "page" : undefined}
                      className={itemClasses(active)}
                      onClick={() => onSectionChange?.(entry.id)}
                    >
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <section
          aria-labelledby={headingId}
          data-slot="settings-section"
          className="@container/settings grid min-w-0 grid-cols-1 gap-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="grid min-w-0 gap-1">
              <h2 id={headingId} className="font-heading text-xl font-semibold tracking-tight">
                {section?.label}
              </h2>
              {section?.description ? (
                <p className="text-sm text-pretty text-muted-foreground">{section.description}</p>
              ) : null}
            </div>
            {sectionActions}
          </div>
          {children}
        </section>
      </div>
    </AppPage>
  );
}
