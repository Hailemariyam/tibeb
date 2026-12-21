"use client";

import { useKeyboardShortcut } from "@tibeb-ui/hooks";
import { Tooltip, TooltipContent, TooltipTrigger } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { DashboardBrandMark } from "./brand.js";
import { useDashboard } from "./context.js";
import { NavTree, useInlineEndSide } from "./nav-tree.js";

function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

export interface SidebarSlotState {
  /** The sidebar shows icons only. */
  collapsed: boolean;
}

export interface DashboardSidebarProps extends Omit<ComponentProps<"div">, "children"> {
  /** Content under the brand, such as a workspace switcher. */
  top?: ReactNode | ((state: SidebarSlotState) => ReactNode);
  /** Content above the collapse button, such as a help link or storage meter. */
  bottom?: ReactNode | ((state: SidebarSlotState) => ReactNode);
  /** Toggle a collapsible sidebar with Ctrl/⌘+B. Defaults to true. */
  shortcut?: boolean;
}

/**
 * The vertical sidebar for wide screens: brand, navigation from the configuration and, in
 * `collapsible` mode, a button that shrinks it to icons. On narrow screens it is hidden and the
 * header's menu button opens the same navigation in a drawer.
 */
export function DashboardSidebar({
  top,
  bottom,
  shortcut = true,
  className,
  ...props
}: DashboardSidebarProps) {
  const {
    navigation,
    labels,
    sidebarCollapsed: collapsed,
    sidebarCollapsible,
    setSidebarCollapsed,
    portalContainer,
  } = useDashboard();
  const side = useInlineEndSide();
  const state = { collapsed };
  const [tooltipOpen, setTooltipOpen] = useState(false);

  useKeyboardShortcut(
    "mod+b",
    (event) => {
      // In text, Ctrl/⌘+B means bold.
      if (isEditable(event.target)) return;
      event.preventDefault();
      setSidebarCollapsed(!collapsed);
    },
    { enabled: sidebarCollapsible && shortcut, preventDefault: false },
  );

  const toggleLabel = collapsed ? labels.expandSidebar : labels.collapseSidebar;
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggle = (
    <button
      type="button"
      aria-keyshortcuts={shortcut ? "Control+B Meta+B" : undefined}
      onClick={() => setSidebarCollapsed(!collapsed)}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-md text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        collapsed ? "size-10 justify-center" : "w-full px-2.5",
      )}
    >
      <ToggleIcon aria-hidden="true" className="size-4 shrink-0 rtl:-scale-x-100" />
      <span className={cn(collapsed && "sr-only")}>{toggleLabel}</span>
    </button>
  );

  return (
    <div
      data-slot="dashboard-sidebar"
      data-collapsed={collapsed ? "" : undefined}
      className={cn(
        "hidden h-full shrink-0 flex-col border-e bg-background @3xl/dashboard:flex",
        "transition-[width] duration-200 ease-out motion-reduce:transition-none",
        collapsed ? "w-sidebar-collapsed" : "w-sidebar",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex h-header shrink-0 items-center border-b",
          collapsed ? "justify-center px-2" : "px-4",
        )}
      >
        <DashboardBrandMark compact={collapsed} />
      </div>
      {top ? (
        <div className={cn("shrink-0 border-b p-2", collapsed && "flex justify-center")}>
          {typeof top === "function" ? top(state) : top}
        </div>
      ) : null}
      <nav
        aria-label={labels.navigation}
        className={cn("min-h-0 flex-1 overflow-y-auto p-2", collapsed && "px-1")}
      >
        <NavTree groups={navigation} variant={collapsed ? "mini" : "expanded"} />
      </nav>
      {bottom ? (
        <div className={cn("shrink-0 p-2", collapsed && "flex justify-center")}>
          {typeof bottom === "function" ? bottom(state) : bottom}
        </div>
      ) : null}
      {sidebarCollapsible ? (
        <div className={cn("shrink-0 border-t p-2", collapsed && "flex justify-center")}>
          {/* One structure in both states, so pressing the button never remounts it and focus stays. */}
          <Tooltip open={collapsed && tooltipOpen} onOpenChange={setTooltipOpen}>
            <TooltipTrigger asChild>{toggle}</TooltipTrigger>
            <TooltipContent side={side} container={portalContainer}>
              {toggleLabel}
            </TooltipContent>
          </Tooltip>
        </div>
      ) : null}
    </div>
  );
}
