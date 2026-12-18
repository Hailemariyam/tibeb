import { Badge } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { isValidElement, type ReactNode } from "react";
import type { ResolvedIcon, ResolvedNavBadge } from "../config/types.js";

/** Renders a resolved navigation icon at a consistent size, hidden from assistive technology. */
export function NavIcon({
  icon,
  className,
}: {
  icon: ResolvedIcon | undefined;
  className?: string;
}) {
  if (!icon) return null;
  if (isValidElement(icon)) {
    return (
      <span aria-hidden="true" className={cn("flex shrink-0 [&_svg]:size-4", className)}>
        {icon}
      </span>
    );
  }
  const Icon = icon;
  return (
    <span aria-hidden="true" className={cn("flex shrink-0", className)}>
      <Icon className="size-4" />
    </span>
  );
}

/** A letter tile for items without an icon in icon-only navigation. */
export function Monogram({ label, className }: { label: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-md bg-muted text-xs font-semibold text-foreground",
        className,
      )}
    >
      {Array.from(label.trim())[0]?.toLocaleUpperCase() ?? "•"}
    </span>
  );
}

/**
 * A navigation badge. The visible value is hidden from screen readers and replaced with its
 * label after a comma, so a link reads "Applications, 12 waiting for review".
 */
export function NavBadge({ badge }: { badge: ResolvedNavBadge | undefined }): ReactNode {
  if (!badge) return null;
  return (
    <>
      <Badge
        aria-hidden="true"
        size="sm"
        tone={badge.tone}
        appearance="soft"
        className="ms-auto shrink-0 tabular-nums"
      >
        {badge.value}
      </Badge>
      <span className="sr-only">, {badge.label ?? badge.value}</span>
    </>
  );
}

/** Text for a tooltip or name that includes the badge: "Applications (12)". */
export function withBadgeText(label: string, badge: ResolvedNavBadge | undefined): string {
  return badge ? `${label} (${badge.label ?? badge.value})` : label;
}
