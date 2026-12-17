"use client";

import { ExternalLink } from "lucide-react";
import type { ComponentProps, MouseEvent } from "react";
import { defaultDashboardLabels } from "../config/labels.js";
import { isExternalHref } from "../config/paths.js";
import { useOptionalDashboard } from "./context.js";

export interface DashboardLinkProps extends ComponentProps<"a"> {
  href: string;
  /** Open in a new tab with an external-link icon. Defaults to true for absolute URLs. */
  external?: boolean;
  /** Show the external-link icon. Defaults to true; icon-only links turn it off. */
  externalIcon?: boolean;
}

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * A link inside the dashboard. It renders your router's `linkComponent`, or calls `onNavigate`
 * on a plain click, and closes the navigation drawer. External links open in a new tab and say
 * so to screen readers.
 */
export function DashboardLink({
  href,
  external = isExternalHref(href),
  externalIcon = true,
  onClick,
  children,
  ...props
}: DashboardLinkProps) {
  const dashboard = useOptionalDashboard();
  const labels = dashboard?.labels ?? defaultDashboardLabels;

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} {...props}>
        {children}
        {externalIcon ? (
          <ExternalLink aria-hidden="true" className="size-3.5 shrink-0 opacity-70" />
        ) : null}
        {/* The space sits outside the hidden text, so name computation cannot trim it away. */}{" "}
        <span className="sr-only">{labels.newTab}</span>
      </a>
    );
  }

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !dashboard) return;
    dashboard.setMobileNavOpen(false);
    if (dashboard.linkComponent || !dashboard.onNavigate || !isPlainClick(event)) return;
    event.preventDefault();
    dashboard.onNavigate(href);
  };

  const LinkComponent = dashboard?.linkComponent;
  return LinkComponent ? (
    <LinkComponent href={href} onClick={handleClick} {...props}>
      {children}
    </LinkComponent>
  ) : (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
