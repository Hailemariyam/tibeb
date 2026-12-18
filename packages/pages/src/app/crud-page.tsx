"use client";

import { EmptyState, toast } from "@tibeb-ui/feedback";
import {
  Form,
  FormErrorSummary,
  FormSubmit,
  useZodForm,
  type ZodFormSchema,
} from "@tibeb-ui/forms";
import {
  ConfirmDialog,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@tibeb-ui/overlays";
import {
  DataTable,
  type ColumnDef,
  type DataTableCardContext,
  type DataTableExportOptions,
  type DataTableFacet,
  type DataTableLabels,
  type DataTableServerOptions,
  type DataTableView,
  type Row,
  type SortingState,
} from "@tibeb-ui/tables";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
} from "@tibeb-ui/ui";
import { Ellipsis, Inbox, Pencil, Plus, Trash2 } from "lucide-react";
import { createContext, use, useMemo, useRef, useState, type ReactNode } from "react";
import type { DefaultValues, UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { AppPage, AppPageHeader, type PageCrumb } from "./app-page.js";

/** What the page manages, in the singular and plural: "customer", "customers". */
export interface CrudResource {
  singular: string;
  plural: string;
}

export interface CrudLabels {
  /** The create button. Defaults to "New customer". */
  create: (resource: CrudResource) => string;
  createTitle: (resource: CrudResource) => string;
  createSubmit: (resource: CrudResource) => string;
  editTitle: (label: string) => string;
  save: string;
  saving: string;
  cancel: string;
  /** The row menu button. Defaults to "Actions for Selam Coffee". */
  rowActions: (label: string) => string;
  /** The hidden header of the row menu column. */
  actionsColumn: string;
  edit: string;
  delete: string;
  deleteTitle: (count: number, label: string | undefined, resource: CrudResource) => string;
  deleteDescription: (count: number, resource: CrudResource) => string;
  deleteConfirm: (count: number, resource: CrudResource) => string;
  created: (label: string | undefined, resource: CrudResource) => string;
  updated: (label: string) => string;
  deleted: (count: number, label: string | undefined, resource: CrudResource) => string;
  emptyTitle: (resource: CrudResource) => string;
  emptyDescription: (resource: CrudResource) => string;
  search: (resource: CrudResource) => string;
  noMatches: (resource: CrudResource) => string;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const defaultCrudLabels: CrudLabels = {
  create: (resource) => `New ${resource.singular}`,
  createTitle: (resource) => `New ${resource.singular}`,
  createSubmit: (resource) => `Create ${resource.singular}`,
  editTitle: (label) => `Edit ${label}`,
  save: "Save changes",
  saving: "Saving…",
  cancel: "Cancel",
  rowActions: (label) => `Actions for ${label}`,
  actionsColumn: "Actions",
  edit: "Edit",
  delete: "Delete",
  deleteTitle: (count, label, resource) =>
    count === 1 && label ? `Delete ${label}?` : `Delete ${count} ${resource.plural}?`,
  deleteDescription: (count) =>
    count === 1 ? "This can't be undone." : "They can't be restored after they are deleted.",
  deleteConfirm: (count, resource) =>
    count === 1 ? `Delete ${resource.singular}` : `Delete ${count} ${resource.plural}`,
  created: (label, resource) => `${label ?? capitalize(resource.singular)} created`,
  updated: (label) => `${label} saved`,
  deleted: (count, label, resource) =>
    count === 1 && label ? `${label} deleted` : `${count} ${resource.plural} deleted`,
  emptyTitle: (resource) => `No ${resource.plural} yet`,
  emptyDescription: (resource) => `When you create a ${resource.singular}, it shows up here.`,
  search: (resource) => `Search ${resource.plural}`,
  noMatches: (resource) => `No ${resource.plural} match.`,
};

/** An extra item in a row's menu, such as "Duplicate" or "Send reminder". */
export interface CrudRowAction<TData> {
  label: string;
  icon?: ReactNode;
  onSelect: (row: TData) => void;
  destructive?: boolean;
  disabled?: boolean;
}

export interface CrudFormContext<TData, TSchema extends ZodFormSchema> {
  form: UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>>;
  mode: "create" | "edit";
  /** The record being edited. */
  row?: TData;
}

/** The create and edit form, shown in a side drawer. */
export interface CrudFormConfig<TData, TSchema extends ZodFormSchema> {
  schema: TSchema;
  /** Values for a new record. */
  defaultValues: DefaultValues<z.input<TSchema>>;
  /** Values to edit a record with. */
  toValues: (row: TData) => DefaultValues<z.input<TSchema>>;
  /** The fields: `FormField`s named after the schema's keys. */
  fields: (context: CrudFormContext<TData, TSchema>) => ReactNode;
  /** A line under the drawer's title. */
  description?: (context: { mode: "create" | "edit"; row?: TData }) => ReactNode;
  /** Drawer width. Defaults to "md". */
  size?: "sm" | "md" | "lg" | "xl";
}

export interface CrudCardContext extends DataTableCardContext {
  /** The row's menu (edit, delete and your actions), or null when it has none. */
  menu: ReactNode;
}

export interface CrudPageProps<TData, TSchema extends ZodFormSchema = ZodFormSchema> {
  title: string;
  description?: ReactNode;
  breadcrumbs?: readonly PageCrumb[];
  /** More buttons beside the create button, such as "Import". */
  actions?: ReactNode;
  resource: CrudResource;

  // The list. Each prop is passed to DataTable.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- column value types vary per column
  columns: Array<ColumnDef<TData, any>>;
  /** Every record, or with `server` the current page. */
  data: TData[];
  getRowId: (row: TData) => string;
  /** A record's name in menus, dialogs and messages, such as its title or number. */
  getRowLabel: (row: TData) => string;
  /** Show the search field. Defaults to true. */
  searchable?: boolean;
  facets?: DataTableFacet[];
  initialSorting?: SortingState;
  pageSize?: number;
  pageSizeOptions?: number[];
  server?: DataTableServerOptions;
  loading?: boolean;
  /** Loading failed: a message, or true for the default one. */
  error?: ReactNode;
  onRetry?: () => void;
  exportOptions?: DataTableExportOptions<TData>;
  onRowClick?: (row: TData) => void;
  /** Extra toolbar content beside export. */
  toolbar?: ReactNode;
  /** Show records as cards too, with a Table/Grid switch. */
  renderCard?: (row: TData, context: CrudCardContext) => ReactNode;
  view?: DataTableView;
  defaultView?: DataTableView;
  onViewChange?: (view: DataTableView) => void;
  gridClassName?: string;
  /** Checkboxes for bulk actions. Defaults to true when there are bulk actions or deletes. */
  selectable?: boolean;
  /** Actions for chosen records, shown before Delete. */
  bulkActions?: (rows: TData[], clearSelection: () => void) => ReactNode;
  /** Extra items in each record's menu. */
  rowActions?: (row: TData) => Array<CrudRowAction<TData>>;

  // Changes. Resolve when saved; throw an Error to show its message.
  /** The create and edit form. Needed for `onCreate` and `onUpdate`. */
  form?: CrudFormConfig<TData, TSchema>;
  /** Creates a record. Return it to name it in the confirmation. */
  onCreate?: (values: z.output<TSchema>) => unknown;
  onUpdate?: (row: TData, values: z.output<TSchema>) => unknown;
  /** Deletes records, from a row's menu or for the chosen rows, after confirmation. */
  onDelete?: (rows: TData[]) => unknown;

  /**
   * There are no records at all, so the page shows its empty state instead of the list. Client
   * pages work it out from `data`; server pages should set it, since `data` is one page.
   */
  isEmpty?: boolean;
  emptyIcon?: ReactNode;
  /** Buttons in the empty state besides "New …", such as "Import". */
  emptyActions?: ReactNode;
  /** Content between the header and the list, such as summary figures or an alert. */
  children?: ReactNode;
  locale?: string;
  labels?: Partial<CrudLabels>;
  /** Labels for the list itself. */
  tableLabels?: DataTableLabels;
  className?: string;
}

interface CrudContextValue {
  menu: (row: unknown) => ReactNode;
  actionsColumn: string;
}

const CrudContext = createContext<CrudContextValue | null>(null);

/*
 * The row menu column. TanStack renders header and cell functions as components, so they live
 * at module level with one identity, and read the page's callbacks from context: a new
 * function each render would remount the menu button and drop keyboard focus.
 */
function ActionsHeader() {
  const context = use(CrudContext);
  return <span className="sr-only">{context?.actionsColumn}</span>;
}

function ActionsCell({ row }: { row: Row<unknown> }) {
  const context = use(CrudContext);
  return context ? context.menu(row.original) : null;
}

const actionsColumn: ColumnDef<unknown, unknown> = {
  id: "actions",
  enableSorting: false,
  enableHiding: false,
  enableGlobalFilter: false,
  meta: { align: "end", className: "w-14", export: false },
  header: ActionsHeader,
  cell: ActionsCell,
};

interface RowMenuProps<TData> {
  row: TData;
  label: string;
  actions: Array<CrudRowAction<TData>>;
  onEdit: ((trigger: HTMLElement | null) => void) | undefined;
  onDelete: ((trigger: HTMLElement | null) => void) | undefined;
  labels: CrudLabels;
}

function RowMenu<TData>({ row, label, actions, onEdit, onDelete, labels }: RowMenuProps<TData>) {
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton ref={trigger} variant="ghost" size="sm" label={labels.rowActions(label)}>
          <Ellipsis />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {onEdit ? (
          <DropdownMenuItem onSelect={() => onEdit(trigger.current)}>
            <Pencil aria-hidden="true" />
            {labels.edit}
          </DropdownMenuItem>
        ) : null}
        {actions.map((action) => (
          <DropdownMenuItem
            key={action.label}
            disabled={action.disabled}
            {...(action.destructive ? { variant: "destructive" as const } : {})}
            onSelect={() => action.onSelect(row)}
          >
            {action.icon}
            {action.label}
          </DropdownMenuItem>
        ))}
        {onDelete ? (
          <>
            {onEdit || actions.length > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuItem variant="destructive" onSelect={() => onDelete(trigger.current)}>
              <Trash2 aria-hidden="true" />
              {labels.delete}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface CrudEditorProps<TData, TSchema extends ZodFormSchema> {
  config: CrudFormConfig<TData, TSchema>;
  mode: "create" | "edit";
  row: TData | undefined;
  submitLabel: string;
  labels: CrudLabels;
  onSubmit: (values: z.output<TSchema>) => Promise<void>;
}

function CrudEditor<TData, TSchema extends ZodFormSchema>({
  config,
  mode,
  row,
  submitLabel,
  labels,
  onSubmit,
}: CrudEditorProps<TData, TSchema>) {
  const form = useZodForm(config.schema, {
    defaultValues:
      mode === "edit" && row !== undefined ? config.toValues(row) : config.defaultValues,
  });
  return (
    <Form form={form} onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
      <DrawerBody className="grid content-start gap-5">
        <FormErrorSummary />
        {config.fields(row === undefined ? { form, mode } : { form, mode, row })}
      </DrawerBody>
      <DrawerFooter>
        <DrawerClose asChild>
          <Button variant="outline">{labels.cancel}</Button>
        </DrawerClose>
        <FormSubmit loadingText={labels.saving}>{submitLabel}</FormSubmit>
      </DrawerFooter>
    </Form>
  );
}

interface EditorState<TData> {
  open: boolean;
  mode: "create" | "edit";
  row?: TData;
  /** Counts openings, so each one starts with a fresh form. */
  session: number;
}

interface RemovalState<TData> {
  open: boolean;
  rows: TData[];
  clear?: () => void;
}

/**
 * A page for managing records: a searchable, filterable, sortable list (DataTable) with paging,
 * an optional card grid, a create and edit form in a drawer, deletion after confirmation, bulk
 * actions and export. It shows an empty state when there are no records, and loading and error
 * states from your data. Saving and loading stay in your app: each change is an async callback,
 * and throwing an Error shows its message in the form or the dialog.
 *
 * Confirmations are toasts, so render a `Toaster` from @tibeb-ui/feedback once in your app.
 */
export function CrudPage<TData, TSchema extends ZodFormSchema = ZodFormSchema>({
  title,
  description,
  breadcrumbs,
  actions,
  resource,
  columns,
  data,
  getRowId,
  getRowLabel,
  searchable = true,
  facets,
  initialSorting,
  pageSize,
  pageSizeOptions,
  server,
  loading = false,
  error,
  onRetry,
  exportOptions,
  onRowClick,
  toolbar,
  renderCard,
  view,
  defaultView,
  onViewChange,
  gridClassName,
  selectable,
  bulkActions,
  rowActions,
  form,
  onCreate,
  onUpdate,
  onDelete,
  isEmpty,
  emptyIcon = <Inbox />,
  emptyActions,
  children,
  locale,
  labels: labelsProp,
  tableLabels,
  className,
}: CrudPageProps<TData, TSchema>) {
  const labels = { ...defaultCrudLabels, ...labelsProp };
  const [editor, setEditor] = useState<EditorState<TData>>({
    open: false,
    mode: "create",
    session: 0,
  });
  const [removal, setRemoval] = useState<RemovalState<TData>>({ open: false, rows: [] });
  const opener = useRef<HTMLElement | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const canCreate = Boolean(form && onCreate);
  const canEdit = Boolean(form && onUpdate);
  const hasMenu = Boolean(rowActions || canEdit || onDelete);
  const empty = isEmpty ?? (!server && !loading && !error && data.length === 0);

  const tableColumns = useMemo(
    () => (hasMenu ? [...columns, actionsColumn as ColumnDef<TData, unknown>] : columns),
    [columns, hasMenu],
  );

  function openEditor(mode: "create" | "edit", trigger: HTMLElement | null, row?: TData) {
    opener.current = trigger;
    setEditor((current) => ({
      open: true,
      mode,
      ...(row === undefined ? {} : { row }),
      session: current.session + 1,
    }));
  }

  function confirmRemoval(rows: TData[], trigger: HTMLElement | null, clear?: () => void) {
    opener.current = trigger;
    setRemoval({ open: true, rows, ...(clear ? { clear } : {}) });
  }

  /*
   * Dialogs opened from a row menu or the bulk bar have no Radix trigger, and the element that
   * opened them may be gone (a deleted row, the bulk bar after its rows are cleared). Return to
   * it when it is still there; otherwise to the list, or the heading when the list is gone too.
   */
  function restoreFocus(event: Event) {
    event.preventDefault();
    const element = opener.current;
    opener.current = null;
    if (element?.isConnected) {
      element.focus();
      return;
    }
    const results = list.current?.querySelector<HTMLElement>("[data-slot=data-table-results]");
    (results ?? heading.current)?.focus();
  }

  const menu = (value: unknown) => {
    const row = value as TData;
    return (
      <RowMenu
        row={row}
        label={getRowLabel(row)}
        actions={rowActions?.(row) ?? []}
        onEdit={canEdit ? (trigger) => openEditor("edit", trigger, row) : undefined}
        onDelete={onDelete ? (trigger) => confirmRemoval([row], trigger) : undefined}
        labels={labels}
      />
    );
  };

  async function save(values: z.output<TSchema>) {
    if (editor.mode === "edit" && editor.row !== undefined) {
      const row = editor.row;
      await onUpdate?.(row, values);
      toast.success(labels.updated(getRowLabel(row)));
    } else {
      const created = await onCreate?.(values);
      // A created record is named in the confirmation when onCreate returns one.
      const label =
        created !== undefined && created !== null && typeof created === "object"
          ? getRowLabel(created as TData)
          : undefined;
      toast.success(labels.created(label, resource));
    }
    setEditor((current) => ({ ...current, open: false }));
  }

  const createButton = canCreate ? (
    <Button startIcon={<Plus />} onClick={(event) => openEditor("create", event.currentTarget)}>
      {labels.create(resource)}
    </Button>
  ) : null;

  const removalCount = removal.rows.length;
  const removalLabel = removalCount === 1 ? getRowLabel(removal.rows[0] as TData) : undefined;
  const editing = editor.mode === "edit" && editor.row !== undefined;

  return (
    <AppPage data-slot="crud-page" className={className}>
      <AppPageHeader
        title={title}
        description={description}
        {...(breadcrumbs ? { breadcrumbs } : {})}
        headingRef={heading}
        actions={
          // While the list is empty, its empty state carries the create button.
          actions || (createButton && !empty) ? (
            <>
              {actions}
              {empty ? null : createButton}
            </>
          ) : undefined
        }
      />
      {children}
      <div ref={list} className="min-w-0">
        {empty ? (
          <EmptyState
            variant="dashed"
            icon={emptyIcon}
            title={labels.emptyTitle(resource)}
            description={labels.emptyDescription(resource)}
            actions={
              createButton || emptyActions ? (
                <>
                  {createButton}
                  {emptyActions}
                </>
              ) : undefined
            }
          />
        ) : (
          <CrudContext value={{ menu, actionsColumn: labels.actionsColumn }}>
            <DataTable
              caption={title}
              hideCaption
              columns={tableColumns}
              data={data}
              getRowId={getRowId}
              getRowLabel={getRowLabel}
              searchable={searchable}
              selectable={selectable ?? Boolean(onDelete || bulkActions)}
              {...(facets ? { facets } : {})}
              {...(initialSorting ? { initialSorting } : {})}
              {...(pageSize ? { pageSize } : {})}
              {...(pageSizeOptions ? { pageSizeOptions } : {})}
              {...(server ? { server } : {})}
              loading={loading}
              error={error}
              {...(onRetry ? { onRetry } : {})}
              {...(exportOptions ? { exportOptions } : {})}
              {...(onRowClick ? { onRowClick } : {})}
              toolbar={toolbar}
              {...(renderCard
                ? {
                    renderCard: (row: TData, context: DataTableCardContext) =>
                      renderCard(row, { ...context, menu: hasMenu ? menu(row) : null }),
                  }
                : {})}
              {...(view ? { view } : {})}
              {...(defaultView ? { defaultView } : {})}
              {...(onViewChange ? { onViewChange } : {})}
              {...(gridClassName ? { gridClassName } : {})}
              {...(onDelete || bulkActions
                ? {
                    bulkActions: (rows: TData[], clear: () => void) => (
                      <>
                        {bulkActions?.(rows, clear)}
                        {onDelete ? (
                          <Button
                            size="sm"
                            variant="destructive"
                            startIcon={<Trash2 />}
                            onClick={(event) => confirmRemoval(rows, event.currentTarget, clear)}
                          >
                            {labels.delete}
                          </Button>
                        ) : null}
                      </>
                    ),
                  }
                : {})}
              {...(locale ? { locale } : {})}
              labels={{
                search: labels.search(resource),
                searchPlaceholder: `${labels.search(resource)}…`,
                empty: labels.noMatches(resource),
                ...tableLabels,
              }}
            />
          </CrudContext>
        )}
      </div>

      {form ? (
        <Drawer
          open={editor.open}
          onOpenChange={(open) => {
            if (!open) setEditor((current) => ({ ...current, open: false }));
          }}
        >
          <DrawerContent side="end" size={form.size ?? "md"} onCloseAutoFocus={restoreFocus}>
            <DrawerHeader>
              <DrawerTitle>
                {editing
                  ? labels.editTitle(getRowLabel(editor.row as TData))
                  : labels.createTitle(resource)}
              </DrawerTitle>
              {form.description ? (
                <DrawerDescription>
                  {form.description(
                    editing ? { mode: "edit", row: editor.row as TData } : { mode: "create" },
                  )}
                </DrawerDescription>
              ) : null}
            </DrawerHeader>
            {editor.session > 0 ? (
              <CrudEditor
                key={editor.session}
                config={form}
                mode={editor.mode}
                row={editor.row}
                submitLabel={editing ? labels.save : labels.createSubmit(resource)}
                labels={labels}
                onSubmit={save}
              />
            ) : null}
          </DrawerContent>
        </Drawer>
      ) : null}

      {onDelete ? (
        <ConfirmDialog
          open={removal.open}
          onOpenChange={(open) => {
            if (!open) setRemoval((current) => ({ ...current, open: false }));
          }}
          title={labels.deleteTitle(removalCount, removalLabel, resource)}
          description={labels.deleteDescription(removalCount, resource)}
          confirmLabel={labels.deleteConfirm(removalCount, resource)}
          tone="destructive"
          onConfirm={async () => {
            const { rows, clear } = removal;
            await onDelete(rows);
            clear?.();
            toast.success(labels.deleted(rows.length, removalLabel, resource));
          }}
          onCloseAutoFocus={restoreFocus}
        />
      ) : null}
    </AppPage>
  );
}
