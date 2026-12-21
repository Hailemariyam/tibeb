"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@tibeb-ui/overlays";
import { Tooltip, TooltipContent, TooltipTrigger, useDirection } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ChevronRight } from "lucide-react";
import { Collapsible } from "radix-ui";
import { useId, useState, type MouseEvent } from "react";
import type { DashboardNavGroup, DashboardNavItem } from "../config/types.js";
import { Monogram, NavBadge, NavIcon, withBadgeText } from "../internal/icon.js";
import { useDashboard } from "./context.js";
import { DashboardLink } from "./link.js";

export type NavTreeVariant = "expanded" | "mini";

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Shared look of a navigation row: links, disclosure buttons and flyout triggers. */
export const navItemClasses = cn(
  "flex min-h-control-md w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-start text-sm text-muted-foreground",
  "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
  "aria-[current=page]:bg-primary-soft aria-[current=page]:font-medium aria-[current=page]:text-primary-emphasis",
  "data-trail:font-medium data-trail:text-foreground",
  // Windows High Contrast drops the fill: outline the current page instead.
  "forced-colors:aria-[current=page]:outline-1 forced-colors:aria-[current=page]:-outline-offset-1 forced-colors:aria-[current=page]:outline-solid",
  focusRing,
);

export const miniItemClasses = cn(
  "relative grid size-10 place-items-center rounded-md text-muted-foreground",
  "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
  "aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-emphasis",
  "data-trail:bg-muted data-trail:text-foreground",
  "forced-colors:aria-[current=page]:outline-1 forced-colors:aria-[current=page]:-outline-offset-1 forced-colors:aria-[current=page]:outline-solid",
  focusRing,
);

export function useTrailIds() {
  const { trail } = useDashboard();
  return {
    activeId: trail?.items.at(-1)?.id,
    trailIds: new Set(trail?.items.map((item) => item.id)),
    groupId: trail?.group.id,
  };
}

/** A side for flyouts and tooltips beside a vertical navigation, following the reading direction. */
export function useInlineEndSide(): "left" | "right" {
  return useDirection() === "rtl" ? "left" : "right";
}

export interface NavTreeProps {
  groups: readonly DashboardNavGroup[];
  variant?: NavTreeVariant;
  /** Show group titles. Defaults to true. */
  groupTitles?: boolean;
  className?: string;
}

/** The navigation groups and items as nested lists of links. */
export function NavTree({
  groups,
  variant = "expanded",
  groupTitles = true,
  className,
}: NavTreeProps) {
  return (
    <div
      data-slot="dashboard-nav-tree"
      data-variant={variant}
      className={cn("grid", variant === "mini" ? "gap-2" : "gap-4", className)}
    >
      {groups.map((group, index) => (
        <NavGroupSection
          key={group.id}
          group={group}
          variant={variant}
          showTitle={groupTitles}
          first={index === 0}
        />
      ))}
    </div>
  );
}

function NavGroupSection({
  group,
  variant,
  showTitle,
  first,
}: {
  group: DashboardNavGroup;
  variant: NavTreeVariant;
  showTitle: boolean;
  first: boolean;
}) {
  const titleId = useId();
  const { groupId } = useTrailIds();
  const holdsActivePage = groupId === group.id;
  const [open, setOpen] = useState(group.defaultOpen || holdsActivePage);
  // Navigating into a folded section unfolds it.
  const [wasHolding, setWasHolding] = useState(holdsActivePage);
  if (wasHolding !== holdsActivePage) {
    setWasHolding(holdsActivePage);
    if (holdsActivePage) setOpen(true);
  }

  const list = (
    <ul
      aria-labelledby={group.title ? titleId : undefined}
      className={cn("grid gap-0.5", variant === "mini" && "justify-items-center")}
    >
      {group.items.map((item) => (
        <NavItemNode key={item.id} item={item} variant={variant} depth={0} />
      ))}
    </ul>
  );

  if (variant === "mini") {
    return (
      <div data-slot="dashboard-nav-group" className={cn(!first && "border-t pt-2")}>
        {group.title ? (
          <span id={titleId} className="sr-only">
            {group.title}
          </span>
        ) : null}
        {list}
      </div>
    );
  }

  const titleClasses = "flex h-8 items-center px-2.5 text-xs font-medium text-muted-foreground";
  if (group.title && group.collapsible) {
    return (
      <Collapsible.Root
        data-slot="dashboard-nav-group"
        open={open}
        onOpenChange={setOpen}
        className="grid"
      >
        <Collapsible.Trigger
          id={titleId}
          className={cn(titleClasses, "gap-1 rounded-md hover:text-foreground", focusRing)}
        >
          {group.title}
          <ChevronRight
            aria-hidden="true"
            className={cn(
              "ms-auto size-3.5 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180",
              open && "rotate-90 rtl:rotate-90",
            )}
          />
        </Collapsible.Trigger>
        <Collapsible.Content>{list}</Collapsible.Content>
      </Collapsible.Root>
    );
  }

  return (
    <div data-slot="dashboard-nav-group" className="grid">
      {group.title && showTitle ? (
        <div id={titleId} className={titleClasses}>
          {group.title}
        </div>
      ) : group.title ? (
        <span id={titleId} className="sr-only">
          {group.title}
        </span>
      ) : null}
      {list}
    </div>
  );
}

function NavItemNode({
  item,
  variant,
  depth,
}: {
  item: DashboardNavItem;
  variant: NavTreeVariant;
  depth: number;
}) {
  return (
    <li className={cn(variant === "expanded" && "grid")}>
      {item.items.length > 0 ? (
        variant === "mini" ? (
          <MiniBranch item={item} />
        ) : (
          <NavBranch item={item} depth={depth} />
        )
      ) : variant === "mini" ? (
        <MiniLeaf item={item} />
      ) : (
        <NavLeaf item={item} />
      )}
    </li>
  );
}

function NavLeaf({ item, className }: { item: DashboardNavItem; className?: string }) {
  const { activeId, trailIds } = useTrailIds();
  if (!item.href) return null;
  const active = item.id === activeId;
  return (
    <DashboardLink
      href={item.href}
      external={item.external}
      aria-current={active ? "page" : undefined}
      data-trail={!active && trailIds.has(item.id) ? "" : undefined}
      className={cn(navItemClasses, className)}
    >
      <NavIcon icon={item.icon} />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <NavBadge badge={item.badge} />
    </DashboardLink>
  );
}

function NavBranch({ item, depth }: { item: DashboardNavItem; depth: number }) {
  const { labels } = useDashboard();
  const { activeId, trailIds } = useTrailIds();
  const inTrail = trailIds.has(item.id);
  const [open, setOpen] = useState(Boolean(item.defaultOpen) || inTrail);
  // Arriving on a nested page opens its branch; leaving it keeps the person's choice.
  const [wasInTrail, setWasInTrail] = useState(inTrail);
  if (wasInTrail !== inTrail) {
    setWasInTrail(inTrail);
    if (inTrail) setOpen(true);
  }
  const chevron = (
    <ChevronRight
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180",
        open && "rotate-90 rtl:rotate-90",
      )}
    />
  );

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="grid">
      {item.href ? (
        <div className="flex items-center gap-0.5">
          <NavLeaf item={item} className="flex-1" />
          <Collapsible.Trigger
            aria-label={labels.toggleSection(item.label)}
            className={cn(
              "grid size-control-md shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground",
              focusRing,
            )}
          >
            {chevron}
          </Collapsible.Trigger>
        </div>
      ) : (
        <Collapsible.Trigger
          data-trail={inTrail && item.id !== activeId ? "" : undefined}
          className={navItemClasses}
        >
          <NavIcon icon={item.icon} />
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          <NavBadge badge={item.badge} />
          {chevron}
        </Collapsible.Trigger>
      )}
      <Collapsible.Content>
        <ul className="ms-4 mt-0.5 grid gap-0.5 border-s ps-2">
          {item.items.map((child) => (
            <NavItemNode key={child.id} item={child} variant="expanded" depth={depth + 1} />
          ))}
        </ul>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

function MiniLeaf({ item }: { item: DashboardNavItem }) {
  const { portalContainer } = useDashboard();
  const { activeId, trailIds } = useTrailIds();
  const side = useInlineEndSide();
  if (!item.href) return null;
  const active = item.id === activeId;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <DashboardLink
          href={item.href}
          external={item.external}
          externalIcon={false}
          aria-current={active ? "page" : undefined}
          data-trail={!active && trailIds.has(item.id) ? "" : undefined}
          className={miniItemClasses}
        >
          {item.icon ? <NavIcon icon={item.icon} /> : <Monogram label={item.label} />}
          <span className="sr-only">
            {item.label}
            {item.badge ? `, ${item.badge.label ?? item.badge.value}` : ""}
          </span>
          {item.badge ? (
            <span
              aria-hidden="true"
              className="absolute end-1.5 top-1.5 size-2 rounded-full bg-primary ring-2 ring-background"
            />
          ) : null}
        </DashboardLink>
      </TooltipTrigger>
      <TooltipContent side={side} container={portalContainer}>
        {withBadgeText(item.label, item.badge)}
      </TooltipContent>
    </Tooltip>
  );
}

function MiniBranch({ item }: { item: DashboardNavItem }) {
  const { portalContainer } = useDashboard();
  const { trailIds } = useTrailIds();
  const side = useInlineEndSide();
  const [open, setOpen] = useState(false);
  const inTrail = trailIds.has(item.id);
  // Following a link inside the flyout closes it.
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger
            aria-label={withBadgeText(item.label, item.badge)}
            data-trail={inTrail ? "" : undefined}
            className={miniItemClasses}
          >
            {item.icon ? <NavIcon icon={item.icon} /> : <Monogram label={item.label} />}
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side={side} container={portalContainer}>
          {withBadgeText(item.label, item.badge)}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        side={side}
        align="start"
        aria-label={item.label}
        container={portalContainer}
        className="w-60 p-2"
        onClickCapture={closeOnLink}
      >
        <p className="px-2.5 pt-1 pb-2 text-sm font-semibold">{item.label}</p>
        <ul className="grid gap-0.5">
          {item.items.map((child) => (
            <NavItemNode key={child.id} item={child} variant="expanded" depth={1} />
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** A list of navigation items, for menus and panels outside the full tree. */
export function NavItemList({
  items,
  className,
}: {
  items: readonly DashboardNavItem[];
  className?: string;
}) {
  return (
    <ul className={cn("grid gap-0.5", className)}>
      {items.map((item) => (
        <NavItemNode key={item.id} item={item} variant="expanded" depth={0} />
      ))}
    </ul>
  );
}
