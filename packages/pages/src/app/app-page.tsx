import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@tibeb-ui/navigation";
import { Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Fragment, type ComponentProps, type ReactNode, type Ref } from "react";

export interface PageCrumb {
  label: string;
  /** Leave it out for the current page or a section without a page. */
  href?: string;
}

export interface AppPageProps extends ComponentProps<"div"> {
  children: ReactNode;
}

/**
 * The frame of an application page such as a list, a record or settings. It responds to its
 * own width (`@container/page`), so it fits a dashboard's content area, a split view or a docs
 * example. Put it inside your app shell; it does not add a `main` landmark.
 */
export function AppPage({ className, children, ...props }: AppPageProps) {
  return (
    <div
      data-slot="app-page"
      className={cn("@container/page grid w-full min-w-0 grid-cols-1 gap-6", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface AppPageHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  /** Id for the heading, so the page or a section can be named by it. */
  titleId?: string;
  description?: ReactNode;
  /** The trail to this page. The last crumb is the current page. */
  breadcrumbs?: readonly PageCrumb[];
  breadcrumbsLabel?: string;
  /** Beside the title, for example a status badge. */
  status?: ReactNode;
  /** A line under the description, such as "Created 3 Dec 2026 · Updated today". */
  meta?: ReactNode;
  /** Before the title, such as an avatar or icon. */
  media?: ReactNode;
  /** Buttons for the page, such as "New customer". */
  actions?: ReactNode;
  /** The heading, for moving focus to it (it has `tabIndex={-1}`). */
  headingRef?: Ref<HTMLHeadingElement>;
}

/** Breadcrumbs, the page heading (`h1`) with its description, and the page's actions. */
export function AppPageHeader({
  title,
  titleId,
  description,
  breadcrumbs = [],
  breadcrumbsLabel = "Breadcrumb",
  status,
  meta,
  media,
  actions,
  headingRef,
  className,
  ...props
}: AppPageHeaderProps) {
  return (
    <div data-slot="app-page-header" className={cn("grid grid-cols-1 gap-3", className)} {...props}>
      <PageBreadcrumbs breadcrumbs={breadcrumbs} label={breadcrumbsLabel} />
      <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-80 items-start gap-4">
          {media ? <div className="shrink-0">{media}</div> : null}
          <div className="grid min-w-0 gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1
                ref={headingRef}
                id={titleId}
                tabIndex={-1}
                className="font-heading text-2xl font-semibold tracking-tight text-balance outline-none @3xl/page:text-3xl"
              >
                {title}
              </h1>
              {status}
            </div>
            {description ? (
              <p className="max-w-3xl text-sm text-pretty text-muted-foreground @3xl/page:text-base">
                {description}
              </p>
            ) : null}
            {meta ? <div className="text-sm text-muted-foreground">{meta}</div> : null}
          </div>
        </div>
        {actions ? (
          <div data-slot="app-page-actions" className="flex flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** The trail to a page; the last crumb is the current page. Hidden with fewer than two crumbs. */
export function PageBreadcrumbs({
  breadcrumbs,
  label = "Breadcrumb",
}: {
  breadcrumbs: readonly PageCrumb[];
  label?: string;
}) {
  if (breadcrumbs.length < 2) return null;
  return (
    <Breadcrumb aria-label={label}>
      <BreadcrumbList>
        {breadcrumbs.map((crumb, index) => {
          const last = index === breadcrumbs.length - 1;
          return (
            <Fragment key={`${index}-${crumb.label}`}>
              <BreadcrumbItem>
                {last ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : crumb.href ? (
                  <BreadcrumbLink asChild>
                    <Link href={crumb.href} unstyled>
                      {crumb.label}
                    </Link>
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
