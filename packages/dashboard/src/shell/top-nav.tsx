"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@tibeb-ui/overlays";
import { cn } from "@tibeb-ui/utils";
import { ChevronDown } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { itemHref, topLevelItems } from "../config/navigation.js";
import type { DashboardNavItem } from "../config/types.js";
import { NavBadge, NavIcon } from "../internal/icon.js";
import { useDashboard } from "./context.js";
import { DashboardLink } from "./link.js";
import { NavItemList, useTrailIds } from "./nav-tree.js";

const topItemClasses = cn(
  "flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground",
  "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
  "data-current:bg-muted data-current:text-foreground",
  // Windows High Contrast drops the fill: outline the current item instead.
  "forced-colors:data-current:outline-1 forced-colors:data-current:-outline-offset-1 forced-colors:data-current:outline-solid",
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
);

/** `page` for the current page itself, `true` for the section that contains it. */
function currentValue(item: DashboardNavItem, activeId: string | undefined, trailIds: Set<string>) {
  return item.id === activeId
    ? ("page" as const)
    : trailIds.has(item.id)
      ? ("true" as const)
      : undefined;
}

function TopLink({ item }: { item: DashboardNavItem }) {
  const { activeId, trailIds } = useTrailIds();
  const href = itemHref(item);
  if (!href) return null;
  const current = currentValue(item, activeId, trailIds);
  return (
    <DashboardLink
      href={href}
      external={item.external}
      aria-current={current}
      data-current={current ? "" : undefined}
      className={topItemClasses}
    >
      <NavIcon icon={item.icon} />
      {item.label}
      <NavBadge badge={item.badge} />
    </DashboardLink>
  );
}

function TopMenu({ item }: { item: DashboardNavItem }) {
  const { portalContainer } = useDashboard();
  const { trailIds } = useTrailIds();
  const [open, setOpen] = useState(false);
  const inTrail = trailIds.has(item.id);
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger data-current={inTrail ? "" : undefined} className={topItemClasses}>
        <NavIcon icon={item.icon} />
        {item.label}
        <NavBadge badge={item.badge} />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform duration-150 motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={item.label}
        container={portalContainer}
        className="w-64 p-2"
        onClickCapture={closeOnLink}
      >
        <NavItemList items={item.href ? [{ ...item, items: [] }, ...item.items] : item.items} />
      </PopoverContent>
    </Popover>
  );
}

/**
 * The horizontal layout's navigation across the header. Items with nested pages open a dropdown
 * of links. Hidden on narrow screens, where the menu button opens the drawer.
 */
export function DashboardHorizontalNav({ className }: { className?: string }) {
  const { navigation, labels } = useDashboard();
  return (
    <nav
      aria-label={labels.navigation}
      data-slot="dashboard-horizontal-nav"
      className={cn("hidden min-w-0 overflow-x-auto py-1 @3xl/dashboard:block", className)}
    >
      <ul className="flex items-center gap-1 px-1">
        {topLevelItems(navigation).map((item) => (
          <li key={item.id}>
            {item.items.length > 0 ? <TopMenu item={item} /> : <TopLink item={item} />}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The topbar layout's sections: each top-level item, linking to its first page. */
export function DashboardTopbarSections({ className }: { className?: string }) {
  const { navigation, labels } = useDashboard();
  return (
    <nav
      aria-label={labels.navigation}
      data-slot="dashboard-topbar-sections"
      className={cn("hidden min-w-0 overflow-x-auto py-1 @3xl/dashboard:block", className)}
    >
      <ul className="flex items-center gap-1 px-1">
        {topLevelItems(navigation).map((item) => (
          <li key={item.id}>
            <TopLink item={item} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The topbar layout's second row: the pages of the active section, as tabs-like links. Renders
 * nothing when the active section has no nested pages.
 */
export function DashboardSecondaryNav({ className }: { className?: string }) {
  const { trail, labels } = useDashboard();
  const { activeId, trailIds } = useTrailIds();
  const section = trail?.items[0];
  const pages = section?.items.filter((item) => !item.hidden) ?? [];
  if (!section || pages.length === 0) return null;
  return (
    <nav
      aria-label={labels.sectionPages(section.label)}
      data-slot="dashboard-secondary-nav"
      className={cn(
        "hidden shrink-0 overflow-x-auto border-b px-gutter @3xl/dashboard:block",
        className,
      )}
    >
      <ul className="flex items-center gap-1">
        {pages.map((item) => {
          const href = itemHref(item);
          if (!href) return null;
          const current = currentValue(item, activeId, trailIds);
          return (
            <li key={item.id}>
              <DashboardLink
                href={href}
                external={item.external}
                aria-current={current}
                data-current={current ? "" : undefined}
                className={cn(
                  "relative flex h-11 items-center gap-2 px-3 text-sm whitespace-nowrap text-muted-foreground hover:text-foreground",
                  "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full data-current:font-medium data-current:text-foreground data-current:after:bg-primary",
                  "rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
                )}
              >
                {item.label}
                <NavBadge badge={item.badge} />
              </DashboardLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
