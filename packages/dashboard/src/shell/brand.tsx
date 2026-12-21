"use client";

import { cn } from "@tibeb-ui/utils";
import type { ReactNode } from "react";
import { flattenNavigation } from "../config/navigation.js";
import { useDashboard } from "./context.js";
import { DashboardLink } from "./link.js";

/** The logo tile: the configured image or element, or the name's first letter on the brand color. */
export function BrandLogo({ className }: { className?: string }): ReactNode {
  const { dashboard } = useDashboard();
  const { logo, name } = dashboard.brand;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg",
        !logo && "bg-primary text-sm font-semibold text-primary-foreground",
        className,
      )}
    >
      {typeof logo === "string" ? (
        <img src={logo} alt="" className="size-full object-contain" />
      ) : (
        (logo ?? Array.from(name.trim())[0]?.toLocaleUpperCase())
      )}
    </span>
  );
}

export interface DashboardBrandMarkProps {
  /** Logo only, with the name kept for screen readers. */
  compact?: boolean;
  className?: string;
}

/** The application's logo and name, linking to its home page. */
export function DashboardBrandMark({ compact = false, className }: DashboardBrandMarkProps) {
  const { dashboard, navigation } = useDashboard();
  const { brand } = dashboard;
  // The first page inside the application; an external first link would open a new tab.
  const home = flattenNavigation(navigation).find(({ item }) => !item.external)?.item.href;
  const href = brand.href ?? home ?? "/";
  return (
    <DashboardLink
      href={href}
      data-slot="dashboard-brand"
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-md text-sm font-semibold text-foreground",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <BrandLogo />
      <span className={cn("truncate", compact && "sr-only")}>{brand.name}</span>
    </DashboardLink>
  );
}
