"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Tabs } from "radix-ui";
import { useState, type ReactNode } from "react";
import { Monogram, NavIcon } from "../internal/icon.js";
import { DashboardBrandMark } from "./brand.js";
import { useDashboard } from "./context.js";
import { miniItemClasses, NavItemList, useInlineEndSide } from "./nav-tree.js";

export interface DashboardSplitNavProps {
  className?: string;
  /** Content at the bottom of the rail, such as a compact workspace switcher. */
  railBottom?: ReactNode;
}

/**
 * The split layout's navigation: a rail of section icons beside a panel listing the chosen
 * section's pages. The rail is a vertical tab list, so arrow keys move between sections. It
 * shows the section of the current page, and follows it when the page changes.
 */
export function DashboardSplitNav({ className, railBottom }: DashboardSplitNavProps) {
  const { navigation, trail, labels, portalContainer } = useDashboard();
  const side = useInlineEndSide();
  const activeGroup = trail?.group.id;
  const [chosen, setChosen] = useState(activeGroup ?? navigation[0]?.id ?? "");
  const [lastActiveGroup, setLastActiveGroup] = useState(activeGroup);
  if (lastActiveGroup !== activeGroup) {
    setLastActiveGroup(activeGroup);
    if (activeGroup) setChosen(activeGroup);
  }
  // A section can disappear when access changes; fall back to the first one.
  const value = navigation.some((group) => group.id === chosen)
    ? chosen
    : (navigation[0]?.id ?? "");

  return (
    <Tabs.Root
      data-slot="dashboard-split-nav"
      orientation="vertical"
      value={value}
      onValueChange={setChosen}
      className={cn("hidden h-full shrink-0 @3xl/dashboard:flex", className)}
    >
      <div className="flex w-sidebar-collapsed flex-col items-center border-e bg-background">
        <div className="flex h-header w-full shrink-0 items-center justify-center border-b">
          <DashboardBrandMark compact />
        </div>
        <Tabs.List
          aria-label={labels.sections}
          className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto p-2"
        >
          {navigation.map((group) => {
            const title = group.title ?? labels.pages;
            return (
              <Tooltip key={group.id}>
                <TooltipTrigger asChild>
                  <Tabs.Trigger
                    value={group.id}
                    aria-label={title}
                    data-trail={group.id === activeGroup ? "" : undefined}
                    className={cn(
                      miniItemClasses,
                      "data-[state=active]:bg-primary-soft data-[state=active]:text-primary-emphasis",
                    )}
                  >
                    {group.icon ? <NavIcon icon={group.icon} /> : <Monogram label={title} />}
                  </Tabs.Trigger>
                </TooltipTrigger>
                <TooltipContent side={side} container={portalContainer}>
                  {title}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </Tabs.List>
        {railBottom ? <div className="shrink-0 p-2">{railBottom}</div> : null}
      </div>
      {navigation.map((group) => {
        const title = group.title ?? labels.pages;
        return (
          <Tabs.Content
            key={group.id}
            value={group.id}
            className="flex w-sidebar flex-col border-e bg-background outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=inactive]:hidden"
          >
            <div className="flex h-header shrink-0 items-center border-b px-4 text-sm font-semibold">
              {title}
            </div>
            <nav
              aria-label={labels.sectionPages(title)}
              className="min-h-0 flex-1 overflow-y-auto p-2"
            >
              <NavItemList items={group.items} />
            </nav>
          </Tabs.Content>
        );
      })}
    </Tabs.Root>
  );
}
