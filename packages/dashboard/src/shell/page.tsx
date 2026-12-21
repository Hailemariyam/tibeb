"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@tibeb-ui/navigation";
import { Heading } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Fragment, useEffect, type ComponentProps, type ReactNode } from "react";
import { itemHref } from "../config/navigation.js";
import { useDashboard } from "./context.js";
import { DashboardLink } from "./link.js";

export interface DashboardCrumb {
  label: string;
  /** Leave it out for the current page or a section without a page. */
  href?: string;
}

export interface DashboardBreadcrumbsProps extends Omit<ComponentProps<"nav">, "children"> {
  /** Crumbs after the navigation trail, such as the record a detail page shows. */
  items?: readonly DashboardCrumb[];
}

/**
 * Breadcrumbs from the navigation: the trail to the current page, found by active route
 * detection, followed by any `items` you add. The last crumb is the current page. A lone crumb
 * would only repeat the page's heading, so top-level pages show none.
 */
export function DashboardBreadcrumbs({
  items = [],
  className,
  ...props
}: DashboardBreadcrumbsProps) {
  const { trail, labels } = useDashboard();
  const crumbs: DashboardCrumb[] = [
    ...(trail?.items ?? []).map((item) => {
      const href = itemHref(item);
      return href ? { label: item.label, href } : { label: item.label };
    }),
    ...items,
  ];
  if (crumbs.length < 2) return null;
  return (
    <Breadcrumb aria-label={labels.breadcrumbs} className={className} {...props}>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <Fragment key={`${index}-${crumb.label}`}>
              <BreadcrumbItem>
                {last ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : crumb.href ? (
                  <BreadcrumbLink asChild>
                    <DashboardLink href={crumb.href}>{crumb.label}</DashboardLink>
                  </BreadcrumbLink>
                ) : (
                  <span>{crumb.label}</span>
                )}
              </BreadcrumbItem>
              {last ? null : <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export interface DashboardPageProps extends Omit<ComponentProps<"div">, "title"> {
  /** The page's heading, also used for the document title when the brand has a `titleTemplate`. */
  title: string;
  description?: ReactNode;
  /** Buttons beside the title, such as "New loan". */
  actions?: ReactNode;
  /** Crumbs after the navigation trail, or false to hide breadcrumbs on this page. */
  breadcrumbs?: readonly DashboardCrumb[] | false;
}

/**
 * A page inside the dashboard: breadcrumbs, a heading with its description and actions, then
 * the page content. Sets the document title from the brand's `titleTemplate`.
 */
export function DashboardPage({
  title,
  description,
  actions,
  breadcrumbs = [],
  className,
  children,
  ...props
}: DashboardPageProps) {
  const { dashboard } = useDashboard();
  const template = dashboard.brand.titleTemplate;

  useEffect(() => {
    if (!template) return;
    const previous = document.title;
    document.title = template.replace("%s", title);
    return () => {
      document.title = previous;
    };
  }, [template, title]);

  return (
    <div
      data-slot="dashboard-page"
      // One flexible column, so wide content scrolls inside its own box instead of the page.
      className={cn("grid grid-cols-1 gap-6", className)}
      {...props}
    >
      <div className="grid gap-3">
        {breadcrumbs !== false && dashboard.layout.breadcrumbs ? (
          <DashboardBreadcrumbs items={breadcrumbs} />
        ) : null}
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          {/* Grows first, so actions stay beside the title until the title needs the row. */}
          <div className="grid min-w-0 flex-1 basis-64 gap-1">
            <Heading level={1} size="lg">
              {title}
            </Heading>
            {description ? (
              <div className="max-w-content text-sm text-muted-foreground">{description}</div>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      </div>
      {children}
    </div>
  );
}
