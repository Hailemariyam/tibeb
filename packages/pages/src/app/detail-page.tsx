"use client";

import { Alert, AlertActions, AlertDescription, AlertTitle, toast } from "@tibeb-ui/feedback";
import { useControllableState, useCopyToClipboard } from "@tibeb-ui/hooks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  Skeleton,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Copy, Ellipsis, RotateCcw, Trash2 } from "lucide-react";
import { useId, useRef, useState, type ComponentProps, type ReactNode, type Ref } from "react";
import { AppPage, AppPageHeader, type PageCrumb } from "./app-page.js";

/** A labelled value, in a panel or the summary strip. */
export interface DetailField {
  label: string;
  /** Empty values (null, undefined or "") show "Not set". */
  value: ReactNode;
  /** Adds a copy button, for ids, emails and account numbers. */
  copyValue?: string;
}

export interface DetailFieldLabels {
  notSet: string;
  copy: (label: string) => string;
  copied: string;
}

export const defaultDetailFieldLabels: DetailFieldLabels = {
  notSet: "Not set",
  copy: (label) => `Copy ${label}`,
  copied: "Copied",
};

function isEmptyValue(value: ReactNode) {
  return value === null || value === undefined || value === "";
}

/** A copy button with a status message, for values people paste elsewhere. */
export function CopyValueButton({
  value,
  label,
  labels,
}: {
  value: string;
  label: string;
  labels: DetailFieldLabels;
}) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <>
      <IconButton
        variant="ghost"
        size="sm"
        label={labels.copy(label)}
        className="-my-1 size-7 shrink-0 text-muted-foreground"
        onClick={() => void copy(value)}
      >
        {copied ? <Check /> : <Copy />}
      </IconButton>
      <span role="status" className="sr-only">
        {copied ? labels.copied : ""}
      </span>
    </>
  );
}

function FieldValue({ field, labels }: { field: DetailField; labels: DetailFieldLabels }) {
  if (isEmptyValue(field.value)) {
    return <span className="text-muted-foreground">{labels.notSet}</span>;
  }
  return (
    <>
      <span className="min-w-0 break-words">{field.value}</span>
      {field.copyValue ? (
        <CopyValueButton value={field.copyValue} label={field.label} labels={labels} />
      ) : null}
    </>
  );
}

/** Labelled values as a description list, in one or two columns (by the panel's width). */
export function DetailFieldList({
  fields,
  columns = 1,
  labels,
}: {
  fields: readonly DetailField[];
  columns?: 1 | 2;
  labels: DetailFieldLabels;
}) {
  return (
    <dl className={cn("grid grid-cols-1 gap-4", columns === 2 && "@md/panel:grid-cols-2")}>
      {fields.map((field) => (
        <div key={field.label} className="grid min-w-0 content-start gap-1">
          <dt className="text-xs font-medium text-muted-foreground">{field.label}</dt>
          <dd className="flex min-w-0 items-center gap-1 text-sm">
            <FieldValue field={field} labels={labels} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface DetailPanelProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  /** Heading level. Defaults to 2. */
  level?: 2 | 3;
  /** Beside the title, such as an "Edit" button. */
  action?: ReactNode;
  fields?: readonly DetailField[];
  /** Two columns of fields when the panel is wide enough. */
  columns?: 1 | 2;
  labels?: Partial<DetailFieldLabels>;
}

/** A titled card of labelled values (a description list), or any content. */
export function DetailPanel({
  title,
  level = 2,
  action,
  fields,
  columns = 1,
  labels: labelsProp,
  className,
  children,
  ...props
}: DetailPanelProps) {
  const titleId = useId();
  const labels = { ...defaultDetailFieldLabels, ...labelsProp };
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <section
      data-slot="detail-panel"
      aria-labelledby={titleId}
      className={cn(
        "@container/panel rounded-xl border bg-surface text-surface-foreground shadow-xs",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-9 items-center justify-between gap-3 px-4 pt-4">
        <Heading id={titleId} className="font-heading text-base font-semibold">
          {title}
        </Heading>
        {action}
      </div>
      <div className="grid grid-cols-1 gap-4 p-4 pt-3">
        {fields && fields.length > 0 ? (
          <DetailFieldList fields={fields} columns={columns} labels={labels} />
        ) : null}
        {children}
      </div>
    </section>
  );
}

export interface DetailTab {
  id: string;
  label: string;
  /** A count beside the label, such as the number of invoices. */
  count?: number;
  content: ReactNode;
}

/** An item in the page's "More actions" menu. */
export interface DetailMenuAction {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export interface DetailLabels extends DetailFieldLabels {
  moreActions: string;
  delete: string;
  deleteTitle: (title: string) => string;
  deleteDescription: string;
  deleteConfirm: (resource: string | undefined) => string;
  deleted: (title: string) => string;
  /** Names the tab list. */
  sections: string;
  loading: string;
  error: string;
  retry: string;
}

export const defaultDetailLabels: DetailLabels = {
  ...defaultDetailFieldLabels,
  moreActions: "More actions",
  delete: "Delete",
  deleteTitle: (title) => `Delete ${title}?`,
  deleteDescription: "This can't be undone.",
  deleteConfirm: (resource) => (resource ? `Delete ${resource}` : "Delete"),
  deleted: (title) => `${title} deleted`,
  sections: "Sections",
  loading: "Loading…",
  error: "This record couldn't be loaded.",
  retry: "Try again",
};

export interface DetailPageProps {
  title: string;
  description?: ReactNode;
  breadcrumbs?: readonly PageCrumb[];
  /** Beside the title, such as a status badge. */
  status?: ReactNode;
  /** A line under the title, such as "Customer since March 2024". */
  meta?: ReactNode;
  /** Before the title, such as an avatar. */
  media?: ReactNode;
  /** The main buttons, such as "Edit" and "New invoice". */
  actions?: ReactNode;
  /** Less common actions, in a "More actions" menu. */
  menuActions?: readonly DetailMenuAction[];
  /**
   * Deletes the record after confirmation (adds Delete to the menu). Resolve when done, and
   * usually navigate away; throw an Error to show its message in the dialog.
   */
  onDelete?: () => unknown;
  /** What the record is, for the delete button: "customer" gives "Delete customer". */
  resource?: string;
  /** Key facts in a strip under the header. */
  summary?: readonly DetailField[];
  /** Sections such as Overview, Invoices, Activity and Files. */
  tabs?: readonly DetailTab[];
  /** The open tab (controlled), for example from the URL. */
  tab?: string;
  defaultTab?: string;
  onTabChange?: (tab: string) => void;
  /** A side column, such as contact details in `DetailPanel`s. Stacks below on narrow pages. */
  aside?: ReactNode;
  /** Main content above the tabs, or instead of them. */
  children?: ReactNode;
  /** The record is loading: shows placeholders. */
  loading?: boolean;
  /** Loading failed: a message, or true for the default one. */
  error?: ReactNode;
  onRetry?: () => void;
  labels?: Partial<DetailLabels>;
  className?: string;
}

/**
 * One record: a header with its status and actions, key facts, tabs for its sections (overview,
 * related records, activity, files) and a side column. Delete asks for confirmation first.
 * Loading the record and acting on it stay in your app.
 */
export function DetailPage({
  title,
  description,
  breadcrumbs,
  status,
  meta,
  media,
  actions,
  menuActions = [],
  onDelete,
  resource,
  summary,
  tabs,
  tab: tabProp,
  defaultTab,
  onTabChange,
  aside,
  children,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
}: DetailPageProps) {
  const labels = { ...defaultDetailLabels, ...labelsProp };
  const [tab, setTab] = useControllableState({
    value: tabProp,
    defaultValue: defaultTab ?? tabs?.[0]?.id ?? "",
    onChange: onTabChange,
  });
  const [deleting, setDeleting] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasMenu = menuActions.length > 0 || Boolean(onDelete);

  if (loading) {
    return (
      <AppPage data-slot="detail-page" aria-busy="true" className={className}>
        <p role="status" className="sr-only">
          {labels.loading}
        </p>
        <div aria-hidden="true" className="grid grid-cols-1 gap-3">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div
          aria-hidden="true"
          className="grid grid-cols-1 gap-6 @3xl/page:grid-cols-[minmax(0,1fr)_18rem]"
        >
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </AppPage>
    );
  }

  const menu = hasMenu ? (
    <ActionsMenu
      actions={menuActions}
      triggerRef={menuTrigger}
      label={labels.moreActions}
      extra={
        onDelete ? (
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
            <Trash2 aria-hidden="true" />
            {labels.delete}
          </DropdownMenuItem>
        ) : null
      }
    />
  ) : null;

  return (
    <AppPage data-slot="detail-page" className={className}>
      <AppPageHeader
        title={title}
        description={description}
        {...(breadcrumbs ? { breadcrumbs } : {})}
        status={status}
        meta={meta}
        media={media}
        headingRef={heading}
        actions={
          error || (!actions && !menu) ? undefined : (
            <>
              {actions}
              {menu}
            </>
          )
        }
      />
      {error ? (
        <LoadError error={error} onRetry={onRetry} labels={labels} />
      ) : (
        <>
          {summary && summary.length > 0 ? (
            <dl className="flex flex-wrap overflow-hidden rounded-xl border bg-surface text-surface-foreground">
              {summary.map((field) => (
                // Facts grow to fill each row, so a short last row leaves no gap.
                <div
                  key={field.label}
                  className="-ms-px -mt-px grid min-w-0 flex-1 basis-32 gap-1 border-s border-t px-4 py-3"
                >
                  <dt className="text-xs font-medium text-muted-foreground">{field.label}</dt>
                  <dd className="flex min-w-0 items-center gap-1 font-heading text-lg font-semibold tabular-nums">
                    <FieldValue field={field} labels={labels} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          <RecordBody
            tabs={tabs}
            tab={tab}
            onTabChange={setTab}
            aside={aside}
            sectionsLabel={labels.sections}
          >
            {children}
          </RecordBody>
        </>
      )}
      {onDelete ? (
        <ConfirmDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={labels.deleteTitle(title)}
          description={labels.deleteDescription}
          confirmLabel={labels.deleteConfirm(resource)}
          tone="destructive"
          onConfirm={async () => {
            await onDelete();
            toast.success(labels.deleted(title));
          }}
          onCloseAutoFocus={(event) => {
            // Opened from a menu item, so return to the menu button, or the heading if the
            // app kept the page after deleting.
            event.preventDefault();
            (menuTrigger.current?.isConnected ? menuTrigger.current : heading.current)?.focus();
          }}
        />
      ) : null}
    </AppPage>
  );
}

/** The "More actions" menu of a record or profile page. */
export function ActionsMenu({
  actions,
  extra,
  label,
  triggerRef,
}: {
  actions: readonly DetailMenuAction[];
  /** Items after a separator, such as Delete. */
  extra?: ReactNode;
  label: string;
  triggerRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton ref={triggerRef} variant="outline" label={label}>
          <Ellipsis />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        {actions.map((action) => (
          <DropdownMenuItem
            key={action.label}
            disabled={action.disabled}
            {...(action.destructive ? { variant: "destructive" as const } : {})}
            onSelect={action.onSelect}
          >
            {action.icon}
            {action.label}
          </DropdownMenuItem>
        ))}
        {extra ? (
          <>
            {actions.length > 0 ? <DropdownMenuSeparator /> : null}
            {extra}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The message shown instead of a page whose data couldn't load, with a retry. */
export function LoadError({
  error,
  onRetry,
  labels,
}: {
  error: ReactNode;
  onRetry?: (() => void) | undefined;
  labels: { error: string; retry: string };
}) {
  return (
    <Alert tone="destructive" role="alert">
      <AlertTitle>
        {typeof error === "string" || typeof error === "number" ? error : labels.error}
      </AlertTitle>
      {error !== true && typeof error !== "string" && typeof error !== "number" ? (
        <AlertDescription>{error}</AlertDescription>
      ) : null}
      {onRetry ? (
        <AlertActions>
          <Button variant="outline" size="sm" startIcon={<RotateCcw />} onClick={onRetry}>
            {labels.retry}
          </Button>
        </AlertActions>
      ) : null}
    </Alert>
  );
}

/** Main content and tabs, with an optional side column that stacks below on narrow pages. */
export function RecordBody({
  tabs,
  tab,
  onTabChange,
  aside,
  sectionsLabel,
  children,
}: {
  tabs?: readonly DetailTab[] | undefined;
  tab: string;
  onTabChange: (tab: string) => void;
  aside?: ReactNode;
  sectionsLabel: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-1 gap-6",
        aside && "@3xl/page:grid-cols-[minmax(0,1fr)_18rem]",
      )}
    >
      <div className="grid min-w-0 grid-cols-1 content-start gap-6">
        {children}
        {tabs && tabs.length > 0 ? (
          <Tabs value={tab} onValueChange={onTabChange}>
            <TabsList aria-label={sectionsLabel}>
              {tabs.map((item) => (
                <TabsTrigger key={item.id} value={item.id}>
                  {item.label}
                  {item.count === undefined ? null : (
                    <Badge appearance="soft" size="sm" className="tabular-nums">
                      {item.count}
                    </Badge>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map((item) => (
              <TabsContent key={item.id} value={item.id} className="grid grid-cols-1 gap-6">
                {item.content}
              </TabsContent>
            ))}
          </Tabs>
        ) : null}
      </div>
      {aside ? <div className="grid min-w-0 grid-cols-1 content-start gap-6">{aside}</div> : null}
    </div>
  );
}
