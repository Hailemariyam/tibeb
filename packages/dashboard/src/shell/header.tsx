"use client";

import { IconButton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Menu } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { DashboardBrandMark } from "./brand.js";
import { useDashboard } from "./context.js";
import { DashboardHorizontalNav, DashboardTopbarSections } from "./top-nav.js";

export interface DashboardHeaderProps extends Omit<ComponentProps<"header">, "children"> {
  /** Tools at the end of the header: search, notifications, theme and user menus. */
  tools?: ReactNode;
}

/**
 * The application header: a menu button that opens the navigation drawer on narrow screens, the
 * brand where no sidebar shows it, the horizontal or topbar navigation, and your tools.
 */
export function DashboardHeader({ tools, className, ...props }: DashboardHeaderProps) {
  const { dashboard, labels, mobileNavOpen, setMobileNavOpen } = useDashboard();
  const { type, header } = dashboard.layout;
  const sidebarShowsBrand = type === "sidebar" || type === "split";
  return (
    <header
      data-slot="dashboard-header"
      className={cn(
        "flex h-header shrink-0 items-center gap-2 border-b bg-background px-gutter",
        // Without a header, narrow screens still need the menu button.
        !header && "@3xl/dashboard:hidden",
        className,
      )}
      {...props}
    >
      <IconButton
        label={labels.openNavigation}
        aria-haspopup="dialog"
        aria-expanded={mobileNavOpen}
        onClick={(event) => setMobileNavOpen(true, event.currentTarget)}
        className={cn("-ms-2 shrink-0", type !== "full-width" && "@3xl/dashboard:hidden")}
      >
        <Menu />
      </IconButton>
      <DashboardBrandMark
        className={cn(
          // On narrow screens the name truncates so the tools keep their room.
          "min-w-0 @3xl/dashboard:shrink-0",
          sidebarShowsBrand && "@3xl/dashboard:hidden",
        )}
      />
      {type === "horizontal" ? (
        <DashboardHorizontalNav className="ms-4" />
      ) : type === "topbar" ? (
        <DashboardTopbarSections className="ms-4" />
      ) : null}
      <div className="ms-auto flex shrink-0 items-center gap-1">{tools}</div>
    </header>
  );
}
