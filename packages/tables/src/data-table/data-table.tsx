"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import {
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from "@tibeb-ui/ui";
import { cn, formatNumber } from "@tibeb-ui/utils";
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type CellContext,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type FilterFn,
  type HeaderContext,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CirclePlus,
  Download,
  Inbox,
  LayoutGrid,
  RotateCcw,
  Rows3,
  Search,
  SearchX,
  Settings2,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  ColumnManagerDialog,
  defaultColumnManagerLabels,
  type ColumnManagerLabels,
} from "./column-manager.js";
import { downloadFile, toCsv } from "./csv.js";
import { useScrollEdges } from "./scroll-edges.js";

declare module "@tanstack/react-table" {
  // Type parameters must match TanStack's declaration to merge.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Alignment of the header and cells. Use "end" for numbers and money. */
    align?: "start" | "center" | "end";
    /** Name of the column in menus and announcements when the header is not plain text. */
    title?: string;
    /** Classes for every cell in the column. */
    className?: string;
    /** The value written to exports, when it differs from the column's raw value. */
    exportValue?: (row: TData) => unknown;
    /** Leave the column out of exports. Columns without an accessor are always left out. */
    export?: boolean;
  }

  interface TableMeta<TData extends RowData> {
    /** Accessible name of the select-all checkbox in DataTable's selection column. */
    selectAllLabel?: string;
    /** Accessible name of a row's checkbox in DataTable's selection column. */
    selectRowLabel?: (row: Row<TData>) => string;
  }
}

export interface DataTableFacet {
  /** The column to filter. */
  columnId: string;
  /** Name of the filter button and menu, e.g. "Status". */
  title: string;
  /**
   * The choices. `count` is shown beside each one; client tables count the rows themselves, so
   * it is only needed for server tables.
   */
  options: Array<{ label: string; value: string; icon?: ReactNode; count?: number }>;
}

/** Everything a server needs to return one page: paging, sorting, search and filters. */
export interface DataTableQuery {
  pageIndex: number;
  pageSize: number;
  sorting: SortingState;
  globalFilter: string;
  columnFilters: ColumnFiltersState;
}

export interface DataTableServerOptions {
  /** Rows matching the query across all pages. */
  rowCount: number;
  /**
   * Called on mount and whenever the user pages, sorts, searches or filters. Load that page and
   * pass it as `data`. Search waits for typing to pause.
   */
  onQueryChange: (query: DataTableQuery) => void;
  /** Milliseconds to wait after typing before searching. Defaults to 300. */
  searchDelay?: number;
}

export type DataTableExportFormat = "csv" | "json";
export type DataTableExportScope = "selected" | "page" | "all";

export interface DataTableExportRequest<TData> {
  format: DataTableExportFormat;
  scope: DataTableExportScope;
  rows: TData[];
  /** The visible exportable columns, in order. */
  columns: Array<{ id: string; title: string }>;
  filename: string;
}

export interface DataTableExportOptions<TData> {
  /** File name without the extension, e.g. "orders-2026-12-14". */
  filename: string;
  /** Defaults to CSV and JSON. */
  formats?: DataTableExportFormat[];
  /**
   * For server tables: every row matching the query, so "All matching rows" exports more than
   * the current page. Without it, server tables offer the page and the selection.
   */
  fetchAll?: (query: DataTableQuery) => Promise<TData[]>;
  /** Handle the export yourself, for example with a server-side job, instead of downloading. */
  onExport?: (request: DataTableExportRequest<TData>) => void | Promise<void>;
}

export type DataTableDensity = "compact" | "comfortable" | "spacious";

/** Rows in a table, or cards in a grid (with `renderCard`). */
export type DataTableView = "table" | "grid";

/** What `renderCard` receives besides the row. */
export interface DataTableCardContext {
  /** Whether the row is chosen. */
  selected: boolean;
  /**
   * The row's labelled selection checkbox, or null when the table is not `selectable`. Place it
   * in the card, for example in a corner.
   */
  checkbox: ReactNode;
}

export interface DataTableLabels {
  /** Accessible name of the search field. Defaults to "Search". */
  search?: string;
  searchPlaceholder?: string;
  /** The button that empties the search field. Defaults to "Clear search". */
  clearSearch?: string;
  /** The last item in a facet menu, shown while it has choices. Defaults to "Clear filter". */
  clearFilter?: string;
  /** A facet button with more choices than it can list. Defaults to "3 selected". */
  facetSelected?: (count: number) => string;
  /** The column visibility menu. Defaults to "Columns". */
  columns?: string;
  rowsPerPage?: string;
  page?: (page: number, count: number) => string;
  firstPage?: string;
  previousPage?: string;
  nextPage?: string;
  lastPage?: string;
  /** Announced after filtering. Defaults to "12 results". */
  results?: (count: number) => string;
  /** Selection summary. Defaults to "3 of 48 selected". */
  selected?: (count: number, total: number) => string;
  /** Announced after sorting. Defaults to "Sorted by Amount, ascending". */
  sorted?: (column: string, direction: "ascending" | "descending" | "none") => string;
  selectAll?: string;
  /** The visible select-all box in grid view. Defaults to "Select all on this page". */
  selectAllCards?: string;
  selectRow?: (rowLabel: string) => string;
  clearSelection?: string;
  resetFilters?: string;
  /** Shown when no rows match. */
  empty?: ReactNode;
  /**
   * Shown under `empty` while a search or filter is on. Defaults to "Try a different search,
   * or reset the filters to see every row."
   */
  emptyFiltered?: ReactNode;
  loading?: string;
  /** The export menu. Defaults to "Export". */
  export?: string;
  exportSelected?: (count: number) => string;
  exportPage?: (count: number) => string;
  exportAll?: (count: number) => string;
  exportFormat?: (format: DataTableExportFormat) => string;
  /** Announced after an export. Defaults to "Exported 48 rows as CSV." */
  exported?: (count: number, format: DataTableExportFormat) => string;
  exportFailed?: string;
  exporting?: string;
  density?: string;
  densities?: Record<DataTableDensity, string>;
  /** Opens the dialog for reordering columns. Defaults to "Reorder columns…". */
  manageColumns?: string;
  columnManager?: Partial<ColumnManagerLabels>;
  /** Shown when `error` is set without a message of its own. */
  error?: string;
  retry?: string;
  /** The view switch. Defaults to "View", "Table" and "Grid". */
  view?: string;
  tableView?: string;
  gridView?: string;
  /** The sort menu in grid view, where there are no column headers. Defaults to "Sort". */
  sort?: string;
  /** The sort menu's button when sorted. Defaults to "Sort: Amount". */
  sortedBy?: (column: string) => string;
  sortAscending?: (column: string) => string;
  sortDescending?: (column: string) => string;
  /** The sort menu's choice for no sorting. Defaults to "Default order". */
  unsorted?: string;
}

export interface DataTableProps<TData> {
  /**
   * Column definitions. Give data columns a `header` string, or `meta.title`. Define them outside
   * the component (or memoize them) so cells keep their state between renders.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- columns mix value types.
  columns: Array<ColumnDef<TData, any>>;
  /** Every row, or for a server table the rows of the current page. */
  data: TData[];
  /** What the table lists, e.g. "Invoices". It names the table and its scroll region. */
  caption: ReactNode;
  /** Hide the caption visually when a heading above already says the same thing. */
  hideCaption?: boolean;
  /** A stable id per row. Required for server tables, so selection survives refreshes. */
  getRowId?: (row: TData, index: number) => string;
  /** A short name for a row, used in checkbox labels: "Select INV-1042". Defaults to the row id. */
  getRowLabel?: (row: TData) => string;
  /** Show a search field that filters across text and number columns. */
  searchable?: boolean;
  /** Multi-choice filters for columns such as status or region. */
  facets?: DataTableFacet[];
  /** Add a checkbox column for choosing rows. */
  selectable?: boolean;
  /** Actions for the chosen rows, shown in a bar while any are chosen. */
  bulkActions?: (rows: TData[], clearSelection: () => void) => ReactNode;
  /** Show the menu for hiding columns. Defaults to true. */
  columnVisibility?: boolean;
  /** Let people reorder columns from the columns menu. */
  columnOrdering?: boolean;
  /** Offer compact, comfortable and spacious rows in the columns menu. */
  densityControl?: boolean;
  /** Starting row density. Defaults to "comfortable". */
  defaultDensity?: DataTableDensity;
  /**
   * Split rows into pages. Turn it off for short report tables that show every row; the
   * paging controls go away. Server tables always page. Defaults to true.
   */
  pagination?: boolean;
  /** Rows per page. Defaults to 10. */
  pageSize?: number;
  pageSizeOptions?: number[];
  initialSorting?: SortingState;
  /** Show placeholder rows while data loads; a server table keeps its rows and dims them. */
  loading?: boolean;
  /** Loading failed: shows the message (or a default) with a retry button when `onRetry` is set. */
  error?: ReactNode;
  onRetry?: () => void;
  /** Load pages from a server: sorting, search, filters and paging become queries. */
  server?: DataTableServerOptions;
  /** Add an export menu: CSV or JSON of the selection, the page or every matching row. */
  exportOptions?: DataTableExportOptions<TData>;
  /**
   * A mouse shortcut: clicking a row's empty space calls this. Also give each row a link or
   * button (usually in its first cell) so keyboard and screen reader users can open it.
   */
  onRowClick?: (row: TData) => void;
  /** Limit the table's height and keep the header row in view while it scrolls, e.g. "32rem". */
  maxHeight?: string;
  /** Extra toolbar content, such as a "New invoice" button. */
  toolbar?: ReactNode;
  /**
   * Show rows as cards: return one card for a row. Adds a Table/Grid switch to the toolbar, and
   * in grid view a sort menu, since there are no column headers to click. Search, filters,
   * selection, paging and export work the same in both views.
   */
  renderCard?: (row: TData, context: DataTableCardContext) => ReactNode;
  /** The current view (controlled). "grid" needs `renderCard`. */
  view?: DataTableView;
  /** The view to start with. Defaults to "table". */
  defaultView?: DataTableView;
  onViewChange?: (view: DataTableView) => void;
  /** Classes for the grid of cards, for example to change its columns. */
  gridClassName?: string;
  /** Locale for counts. */
  locale?: string;
  labels?: DataTableLabels;
  className?: string;
}

const DEFAULT_PAGE_SIZES = [10, 20, 50];

const densityRow: Record<DataTableDensity, string> = {
  compact: "h-9",
  comfortable: "h-12",
  spacious: "h-16",
};

/** Placeholder bar lengths, varied so loading rows read as text rather than a grid. */
const SKELETON_WIDTHS = ["w-3/4", "w-1/2", "w-2/3", "w-2/5"];

/** Matches rows whose value is one of the chosen facet values. */
const facetFilter: FilterFn<unknown> = (row, columnId, chosen: unknown) => {
  if (!Array.isArray(chosen) || chosen.length === 0) return true;
  return chosen.includes(String(row.getValue(columnId)));
};

function columnTitle<TData>(column: Column<TData, unknown>): string {
  const meta = column.columnDef.meta;
  if (meta?.title) return meta.title;
  const header = column.columnDef.header;
  return typeof header === "string" ? header : column.id;
}

function alignClass(align: "start" | "center" | "end" | undefined) {
  if (align === "end") return "text-end";
  if (align === "center") return "text-center";
  return "text-start";
}

/*
 * flexRender renders a function header or cell as a component, so these must keep one identity
 * across renders: an inline function would remount the checkbox and drop keyboard focus.
 */
function SelectAllCheckbox<TData>({ table }: HeaderContext<TData, unknown>) {
  return (
    <Checkbox
      aria-label={table.options.meta?.selectAllLabel ?? "Select all rows on this page"}
      checked={
        table.getIsAllPageRowsSelected()
          ? true
          : table.getIsSomePageRowsSelected()
            ? "indeterminate"
            : false
      }
      onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
    />
  );
}

function SelectRowCheckbox<TData>({ row, table }: CellContext<TData, unknown>) {
  return (
    <Checkbox
      aria-label={table.options.meta?.selectRowLabel?.(row) ?? `Select row ${row.index + 1}`}
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onCheckedChange={(checked) => row.toggleSelected(checked === true)}
    />
  );
}

const selectColumn: ColumnDef<unknown, unknown> = {
  id: "select",
  enableSorting: false,
  enableHiding: false,
  enableGlobalFilter: false,
  meta: { className: "w-10", export: false },
  header: SelectAllCheckbox,
  cell: SelectRowCheckbox,
};

function columnKey<TData>(column: ColumnDef<TData, unknown>): string | undefined {
  if (column.id) return column.id;
  return "accessorKey" in column && typeof column.accessorKey === "string"
    ? column.accessorKey
    : undefined;
}

/** Clicks on these inside a row belong to them, not to the row. */
const INTERACTIVE =
  "a,button,input,select,textarea,label,summary,[role=checkbox],[role=menuitem],[role=button],[contenteditable=true]";

/**
 * A data table: sort by clicking a column header, search, filter by facets, page through rows,
 * choose rows for bulk actions, hide and reorder columns, change density and export to CSV or
 * JSON. It works on rows in memory or, with `server`, on pages loaded from an API. Built on
 * TanStack Table, so column definitions are plain TanStack `ColumnDef`s. Results of sorting,
 * filtering and exporting are announced to screen readers.
 *
 * @example
 * <DataTable
 *   caption="Invoices"
 *   columns={columns}
 *   data={invoices}
 *   searchable
 *   selectable
 *   facets={[{ columnId: "status", title: "Status", options: statusOptions }]}
 *   bulkActions={(rows, clear) => <Button onClick={() => remind(rows).then(clear)}>Send reminders</Button>}
 *   exportOptions={{ filename: "invoices" }}
 * />
 */
export function DataTable<TData>({
  columns,
  data,
  caption,
  hideCaption = false,
  getRowId,
  getRowLabel,
  searchable = false,
  facets = [],
  selectable = false,
  bulkActions,
  columnVisibility: showColumnMenu = true,
  columnOrdering = false,
  densityControl = false,
  defaultDensity = "comfortable",
  pagination: paginateProp = true,
  pageSize = 10,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  initialSorting = [],
  loading = false,
  error,
  onRetry,
  server,
  exportOptions,
  onRowClick,
  maxHeight,
  toolbar,
  renderCard,
  view: viewProp,
  defaultView = "table",
  onViewChange,
  gridClassName,
  locale,
  labels,
  className,
}: DataTableProps<TData>) {
  const id = useId();
  const captionId = `${id}-caption`;
  const [setScroller, edges] = useScrollEdges<HTMLDivElement>();
  const searchInput = useRef<HTMLInputElement>(null);
  const { play } = useSound();
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [searchText, setSearchText] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const [density, setDensity] = useState<DataTableDensity>(defaultDensity);
  const [managerOpen, setManagerOpen] = useState(false);
  const [view, setView] = useControllableState<DataTableView>({
    value: viewProp,
    defaultValue: defaultView,
    onChange: onViewChange,
  });
  const gridView = view === "grid" && renderCard !== undefined;
  const paginate = paginateProp || Boolean(server);
  const [exporting, setExporting] = useState(false);
  // "results" announces the current result count, so it is read after rows re-render.
  const [announcement, setAnnouncement] = useState<{ results: true } | { message: string } | null>(
    null,
  );

  const count = (value: number) => formatNumber(value, { locale });
  const text = {
    results: labels?.results ?? ((n: number) => `${count(n)} ${n === 1 ? "result" : "results"}`),
    selected:
      labels?.selected ?? ((n: number, total: number) => `${count(n)} of ${count(total)} selected`),
    sorted:
      labels?.sorted ??
      ((column: string, direction: string) =>
        direction === "none" ? `Not sorted by ${column}` : `Sorted by ${column}, ${direction}`),
    page:
      labels?.page ?? ((page: number, pages: number) => `Page ${count(page)} of ${count(pages)}`),
    selectRow: labels?.selectRow ?? ((row: string) => `Select ${row}`),
    exportSelected: labels?.exportSelected ?? ((n: number) => `Selected rows (${count(n)})`),
    exportPage: labels?.exportPage ?? ((n: number) => `This page (${count(n)})`),
    exportAll: labels?.exportAll ?? ((n: number) => `All matching rows (${count(n)})`),
    exportFormat: labels?.exportFormat ?? ((format: DataTableExportFormat) => format.toUpperCase()),
    exported:
      labels?.exported ??
      ((n: number, format: DataTableExportFormat) =>
        `Exported ${count(n)} ${n === 1 ? "row" : "rows"} as ${format.toUpperCase()}.`),
    densities: labels?.densities ?? {
      compact: "Compact",
      comfortable: "Comfortable",
      spacious: "Spacious",
    },
    facetSelected: labels?.facetSelected ?? ((n: number) => `${count(n)} selected`),
    sortedBy: labels?.sortedBy ?? ((column: string) => `Sort: ${column}`),
    sortAscending: labels?.sortAscending ?? ((column: string) => `${column}, ascending`),
    sortDescending: labels?.sortDescending ?? ((column: string) => `${column}, descending`),
  };

  // Server tables start over on the first page, and drop a selection the next page cannot show.
  const restart = () => {
    if (!server) return;
    setPagination((current) => ({ ...current, pageIndex: 0 }));
    setRowSelection({});
  };

  // In a server table, search waits for typing to pause.
  const searchDelay = server ? (server.searchDelay ?? 300) : 0;
  useEffect(() => {
    if (searchText === globalFilter) return;
    const timer = setTimeout(() => {
      setGlobalFilter(searchText);
      if (server) {
        setPagination((current) => ({ ...current, pageIndex: 0 }));
        setRowSelection({});
      }
      setAnnouncement({ results: true });
    }, searchDelay);
    return () => clearTimeout(timer);
  }, [searchText, globalFilter, searchDelay, server]);

  const query: DataTableQuery = { ...pagination, sorting, globalFilter, columnFilters };
  const queryKey = JSON.stringify(query);
  const emitQuery = useEffectEvent((key: string) => {
    server?.onQueryChange(JSON.parse(key) as DataTableQuery);
  });
  useEffect(() => {
    emitQuery(queryKey);
  }, [queryKey]);

  const facetKey = facets.map((facet) => facet.columnId).join("\n");
  // Stable column definitions: TanStack recomputes every row model when they change.
  const tableColumns = useMemo(() => {
    const facetIds = new Set(facetKey.split("\n"));
    const result: Array<ColumnDef<TData, unknown>> = columns.map((column) => {
      const key = columnKey(column);
      return key && facetIds.has(key)
        ? { ...column, filterFn: facetFilter as FilterFn<TData> }
        : column;
    });
    if (selectable) result.unshift(selectColumn as ColumnDef<TData, unknown>);
    return result;
  }, [columns, facetKey, selectable]);

  // TanStack Table keeps its own mutable model; it is not memoized by the React Compiler.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: tableColumns,
    getRowId,
    state: {
      sorting,
      globalFilter,
      columnFilters,
      columnVisibility: visibility,
      columnOrder,
      rowSelection,
      pagination,
    },
    enableRowSelection: selectable,
    manualPagination: Boolean(server),
    manualSorting: Boolean(server),
    manualFiltering: Boolean(server),
    ...(server ? { rowCount: server.rowCount } : {}),
    meta: {
      selectAllLabel: labels?.selectAll,
      selectRowLabel: (row) =>
        text.selectRow(getRowLabel ? getRowLabel(row.original) : `row ${count(row.index + 1)}`),
    },
    onSortingChange: (updater) => {
      setSorting(updater);
      restart();
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: (updater) => {
      setColumnFilters(updater);
      restart();
    },
    onColumnVisibilityChange: setVisibility,
    onColumnOrderChange: setColumnOrder,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: (updater) => {
      setPagination(updater);
      if (server) setRowSelection({});
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    ...(paginate ? { getPaginationRowModel: getPaginationRowModel() } : {}),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  const filteredCount = server ? server.rowCount : table.getFilteredRowModel().rows.length;
  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
  const pageRows = table.getRowModel().rows;
  const filtering = globalFilter !== "" || searchText !== "" || columnFilters.length > 0;
  const pageCount = Math.max(1, table.getPageCount());
  const visibleColumns = table.getVisibleLeafColumns().length;
  const hideable = table.getAllLeafColumns().filter((column) => column.getCanHide());
  // Columns people arrange: everything but the selection checkboxes.
  const arrangeable = table.getAllLeafColumns().filter((column) => column.id !== "select");
  const defaultOrder = tableColumns
    .map((column) => columnKey(column))
    .filter((key): key is string => key !== undefined && key !== "select");
  const exportColumns = table
    .getVisibleLeafColumns()
    .filter((column) => column.accessorFn && column.columnDef.meta?.export !== false);
  const formats = exportOptions?.formats ?? ["csv", "json"];
  const canExportAll = !server || Boolean(exportOptions?.fetchAll);
  // Cards have no columns to hide and no row height, so grid view drops that menu.
  const showToolbarMenu = !gridView && showColumnMenu && (hideable.length > 0 || densityControl);
  // Grid view sorts from a menu: one column at a time, either direction.
  const sortable = gridView
    ? table.getAllLeafColumns().filter((column) => column.getCanSort())
    : [];
  const currentSort = sorting[0];
  const sortedColumn = currentSort ? table.getColumn(currentSort.id) : undefined;

  function sortFromMenu(value: string) {
    play("select");
    // Column choices are "id:asc" or "id:desc", so "none" never clashes with one.
    if (value === "none") {
      table.setSorting([]);
      if (sortedColumn)
        setAnnouncement({ message: text.sorted(columnTitle(sortedColumn), "none") });
      return;
    }
    const separator = value.lastIndexOf(":");
    const columnId = value.slice(0, separator);
    const desc = value.slice(separator + 1) === "desc";
    const column = table.getColumn(columnId);
    if (!column) return;
    table.setSorting([{ id: columnId, desc }]);
    setAnnouncement({
      message: text.sorted(columnTitle(column), desc ? "descending" : "ascending"),
    });
  }

  function announceResults(next: () => void) {
    next();
    setAnnouncement({ results: true });
  }

  function clearSelection() {
    setRowSelection({});
  }

  function resetFilters() {
    announceResults(() => {
      setSearchText("");
      setGlobalFilter("");
      setColumnFilters([]);
      restart();
    });
  }

  function moveColumn(columnId: string, offset: number) {
    setColumnOrder((current) => {
      const order = current.length > 0 ? [...current] : [...defaultOrder];
      const from = order.indexOf(columnId);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= order.length) return current;
      order.splice(to, 0, ...order.splice(from, 1));
      return selectable ? ["select", ...order.filter((key) => key !== "select")] : order;
    });
  }

  async function runExport(format: DataTableExportFormat, scope: DataTableExportScope) {
    if (!exportOptions) return;
    setExporting(true);
    try {
      let rows: TData[];
      if (scope === "selected") rows = selectedRows;
      else if (scope === "page") rows = pageRows.map((row) => row.original);
      else if (server) rows = exportOptions.fetchAll ? await exportOptions.fetchAll(query) : data;
      else rows = table.getPrePaginationRowModel().rows.map((row) => row.original);

      const columnsOut = exportColumns.map((column) => ({
        id: column.id,
        title: columnTitle(column),
      }));
      const values = rows.map((row, index) =>
        exportColumns.map((column) => {
          const exportValue = column.columnDef.meta?.exportValue;
          return exportValue ? exportValue(row) : column.accessorFn?.(row, index);
        }),
      );
      const extension = format === "csv" ? "csv" : "json";
      const filename = `${exportOptions.filename}.${extension}`;
      if (exportOptions.onExport) {
        await exportOptions.onExport({ format, scope, rows, columns: columnsOut, filename });
      } else if (format === "csv") {
        const header = columnsOut.map((column) => column.title);
        downloadFile(filename, toCsv([header, ...values]), "text/csv;charset=utf-8");
      } else {
        const records = values.map((cells) =>
          Object.fromEntries(columnsOut.map((column, index) => [column.id, cells[index]])),
        );
        downloadFile(filename, JSON.stringify(records, null, 2), "application/json");
      }
      setAnnouncement({ message: text.exported(rows.length, format) });
    } catch {
      setAnnouncement({ message: labels?.exportFailed ?? "The export failed. Try again." });
    } finally {
      setExporting(false);
    }
  }

  const handleRowClick = onRowClick
    ? (row: TData) => (event: MouseEvent<HTMLTableRowElement>) => {
        const target = event.target as Element;
        if (target.closest(INTERACTIVE)) return;
        // Selecting text is not a click on the row.
        if (window.getSelection()?.toString()) return;
        onRowClick(row);
      }
    : undefined;

  const managerLabels = { ...defaultColumnManagerLabels, ...labels?.columnManager };
  // The current page size is always a choice, so the select never shows blank.
  const sizeChoices = pageSizeOptions.includes(pagination.pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pagination.pageSize].sort((a, b) => a - b);

  const errorContent = (
    <div role="alert" className="grid justify-items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-lg bg-destructive-soft text-destructive-emphasis [&_svg]:size-5"
      >
        <TriangleAlert />
      </span>
      <p className="max-w-md text-sm">
        {typeof error === "string" || typeof error === "number"
          ? error
          : error === true
            ? (labels?.error ?? "The rows couldn't be loaded.")
            : error}
      </p>
      {onRetry ? (
        <Button variant="outline" size="sm" startIcon={<RotateCcw />} onClick={onRetry}>
          {labels?.retry ?? "Try again"}
        </Button>
      ) : null}
    </div>
  );
  const emptyContent = (
    <div data-slot="data-table-empty" className="grid justify-items-center gap-1 text-sm">
      <span
        aria-hidden="true"
        className="mb-2 grid size-10 place-items-center rounded-lg border bg-surface text-muted-foreground shadow-xs [&_svg]:size-5"
      >
        {filtering ? <SearchX /> : <Inbox />}
      </span>
      <div className="font-medium text-foreground">{labels?.empty ?? "No rows match."}</div>
      {filtering ? (
        <>
          <div className="max-w-xs text-muted-foreground">
            {labels?.emptyFiltered ??
              "Try a different search, or reset the filters to see every row."}
          </div>
          <Button variant="outline" size="sm" className="mt-3" onClick={resetFilters}>
            {labels?.resetFilters ?? "Reset filters"}
          </Button>
        </>
      ) : null}
    </div>
  );
  const hasFilterTools = searchable || facets.length > 0 || sortable.length > 0 || filtering;
  const showRowsDimmed = loading && pageRows.length > 0 && Boolean(server);
  const showSkeleton = loading && !showRowsDimmed;

  return (
    <div data-slot="data-table" className={cn("grid w-full min-w-0 grid-cols-1 gap-3", className)}>
      {searchable ||
      facets.length > 0 ||
      showToolbarMenu ||
      toolbar ||
      exportOptions ||
      renderCard ? (
        <div data-slot="data-table-toolbar" className="flex flex-wrap items-start gap-2">
          {hasFilterTools ? (
            // Search and filters wrap among themselves, so the actions keep their place.
            <div className="flex min-w-0 flex-[1_1_20rem] flex-wrap items-center gap-2">
              {searchable ? (
                <InputGroup size="sm" className="w-full sm:w-60 lg:w-64">
                  <InputGroupAddon>
                    <Search aria-hidden="true" />
                  </InputGroupAddon>
                  <InputGroupInput
                    ref={searchInput}
                    type="search"
                    aria-label={labels?.search ?? "Search"}
                    placeholder={labels?.searchPlaceholder ?? "Search…"}
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    // Escape empties the field in every browser, not only those that do it natively.
                    onKeyDown={(event) => {
                      if (event.key === "Escape" && searchText) {
                        event.preventDefault();
                        setSearchText("");
                      }
                    }}
                    // The clear button below replaces the browser's own.
                    className="[&::-webkit-search-cancel-button]:appearance-none"
                  />
                  {searchText ? (
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        size="icon-xs"
                        aria-label={labels?.clearSearch ?? "Clear search"}
                        onClick={() => {
                          setSearchText("");
                          searchInput.current?.focus();
                        }}
                      >
                        <X />
                      </InputGroupButton>
                    </InputGroupAddon>
                  ) : null}
                </InputGroup>
              ) : null}
              {facets.map((facet) => {
                const column = table.getColumn(facet.columnId);
                if (!column) return null;
                const chosen = (column.getFilterValue() as string[] | undefined) ?? [];
                const counts = server ? null : column.getFacetedUniqueValues();
                const chosenOptions = facet.options.filter((option) =>
                  chosen.includes(option.value),
                );
                const chip = "rounded-sm bg-foreground/8 px-1.5 font-normal";
                return (
                  <DropdownMenu key={facet.columnId}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        startIcon={<CirclePlus />}
                        aria-label={
                          chosen.length > 0
                            ? `${facet.title}, ${count(chosen.length)} chosen`
                            : undefined
                        }
                        // A dashed border marks a filter chip, as distinct from an action.
                        className="border-dashed"
                      >
                        {facet.title}
                        {chosen.length > 0 ? (
                          <span aria-hidden="true" className="flex items-center gap-1">
                            <span className="mx-1 h-4 w-px bg-border" />
                            {/* Phones show a count; wider screens name up to two choices. */}
                            <Badge size="sm" className={cn(chip, "sm:hidden")}>
                              {count(chosen.length)}
                            </Badge>
                            {chosenOptions.length > 2 ? (
                              <Badge size="sm" className={cn(chip, "max-sm:hidden")}>
                                {text.facetSelected(chosen.length)}
                              </Badge>
                            ) : (
                              chosenOptions.map((option) => (
                                <Badge
                                  key={option.value}
                                  size="sm"
                                  className={cn(chip, "max-sm:hidden")}
                                >
                                  {option.label}
                                </Badge>
                              ))
                            )}
                          </span>
                        ) : null}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="min-w-52">
                      <DropdownMenuLabel>{facet.title}</DropdownMenuLabel>
                      {facet.options.map((option) => {
                        const optionCount = counts ? (counts.get(option.value) ?? 0) : option.count;
                        return (
                          <DropdownMenuCheckboxItem
                            key={option.value}
                            checked={chosen.includes(option.value)}
                            // Keep the menu open to choose several.
                            onSelect={(event) => event.preventDefault()}
                            onCheckedChange={(checked) => {
                              const next = checked
                                ? [...chosen, option.value]
                                : chosen.filter((value) => value !== option.value);
                              announceResults(() =>
                                column.setFilterValue(next.length > 0 ? next : undefined),
                              );
                            }}
                          >
                            {option.icon ? (
                              <span aria-hidden="true" className="flex text-muted-foreground">
                                {option.icon}
                              </span>
                            ) : null}
                            <span className="flex-1">{option.label}</span>
                            {optionCount === undefined ? null : (
                              <span className="ms-4 font-mono text-xs text-muted-foreground tabular-nums">
                                {count(optionCount)}
                              </span>
                            )}
                          </DropdownMenuCheckboxItem>
                        );
                      })}
                      {chosen.length > 0 ? (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="justify-center"
                            onSelect={() => announceResults(() => column.setFilterValue(undefined))}
                          >
                            {labels?.clearFilter ?? "Clear filter"}
                          </DropdownMenuItem>
                        </>
                      ) : null}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
              {sortable.length > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      startIcon={
                        currentSort ? (
                          currentSort.desc ? (
                            <ArrowDown />
                          ) : (
                            <ArrowUp />
                          )
                        ) : (
                          <ArrowUpDown />
                        )
                      }
                      // The arrow shows the direction; the name says it, after the visible text.
                      aria-label={
                        sortedColumn
                          ? `${text.sortedBy(columnTitle(sortedColumn))}, ${currentSort?.desc ? "descending" : "ascending"}`
                          : undefined
                      }
                    >
                      {sortedColumn
                        ? text.sortedBy(columnTitle(sortedColumn))
                        : (labels?.sort ?? "Sort")}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="min-w-56">
                    <DropdownMenuLabel>{labels?.sort ?? "Sort"}</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                      value={
                        currentSort
                          ? `${currentSort.id}:${currentSort.desc ? "desc" : "asc"}`
                          : "none"
                      }
                      onValueChange={sortFromMenu}
                    >
                      <DropdownMenuRadioItem value="none">
                        {labels?.unsorted ?? "Default order"}
                      </DropdownMenuRadioItem>
                      {sortable.flatMap((column) => [
                        <DropdownMenuRadioItem key={`${column.id}:asc`} value={`${column.id}:asc`}>
                          {text.sortAscending(columnTitle(column))}
                        </DropdownMenuRadioItem>,
                        <DropdownMenuRadioItem
                          key={`${column.id}:desc`}
                          value={`${column.id}:desc`}
                        >
                          {text.sortDescending(columnTitle(column))}
                        </DropdownMenuRadioItem>,
                      ])}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
              {filtering ? (
                <Button variant="ghost" size="sm" endIcon={<X />} onClick={resetFilters}>
                  {labels?.resetFilters ?? "Reset"}
                </Button>
              ) : null}
            </div>
          ) : null}
          <div className="ms-auto flex flex-wrap items-center gap-2">
            {toolbar}
            {exportOptions ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    startIcon={<Download />}
                    disabled={exporting}
                    aria-busy={exporting || undefined}
                  >
                    {exporting
                      ? (labels?.exporting ?? "Preparing export…")
                      : (labels?.export ?? "Export")}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-56">
                  {formats.map((format, index) => (
                    <div key={format} role="group" aria-label={text.exportFormat(format)}>
                      {index > 0 ? <DropdownMenuSeparator /> : null}
                      <DropdownMenuLabel>{text.exportFormat(format)}</DropdownMenuLabel>
                      {selectable && selectedRows.length > 0 ? (
                        <DropdownMenuItem onSelect={() => void runExport(format, "selected")}>
                          {text.exportSelected(selectedRows.length)}
                        </DropdownMenuItem>
                      ) : null}
                      <DropdownMenuItem
                        disabled={pageRows.length === 0}
                        onSelect={() => void runExport(format, "page")}
                      >
                        {text.exportPage(pageRows.length)}
                      </DropdownMenuItem>
                      {canExportAll ? (
                        <DropdownMenuItem
                          disabled={filteredCount === 0}
                          onSelect={() => void runExport(format, "all")}
                        >
                          {text.exportAll(filteredCount)}
                        </DropdownMenuItem>
                      ) : null}
                    </div>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            {showToolbarMenu ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" startIcon={<Settings2 />}>
                    {labels?.columns ?? "Columns"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-52">
                  {densityControl ? (
                    <>
                      <DropdownMenuLabel>{labels?.density ?? "Density"}</DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={density}
                        onValueChange={(value) => setDensity(value as DataTableDensity)}
                      >
                        {(["compact", "comfortable", "spacious"] as const).map((option) => (
                          <DropdownMenuRadioItem
                            key={option}
                            value={option}
                            onSelect={(event) => event.preventDefault()}
                          >
                            {text.densities[option]}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                      {hideable.length > 0 ? <DropdownMenuSeparator /> : null}
                    </>
                  ) : null}
                  {hideable.length > 0 ? (
                    <>
                      <DropdownMenuLabel>{labels?.columns ?? "Columns"}</DropdownMenuLabel>
                      {hideable.map((column) => (
                        <DropdownMenuCheckboxItem
                          key={column.id}
                          checked={column.getIsVisible()}
                          onSelect={(event) => event.preventDefault()}
                          onCheckedChange={(checked) => column.toggleVisibility(checked)}
                        >
                          {columnTitle(column)}
                        </DropdownMenuCheckboxItem>
                      ))}
                    </>
                  ) : null}
                  {columnOrdering ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => setManagerOpen(true)}>
                        {labels?.manageColumns ?? "Reorder columns…"}
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            {renderCard ? (
              <div
                role="group"
                aria-label={labels?.view ?? "View"}
                data-slot="data-table-view"
                className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5"
              >
                {(["table", "grid"] as const).map((option) => (
                  <Button
                    key={option}
                    variant="ghost"
                    size="sm"
                    aria-pressed={view === option}
                    startIcon={option === "table" ? <Rows3 /> : <LayoutGrid />}
                    onClick={() => {
                      if (view === option) return;
                      play("select");
                      setView(option);
                    }}
                    className="h-7 px-2.5 text-muted-foreground hover:bg-surface/60 aria-pressed:bg-surface aria-pressed:text-foreground aria-pressed:shadow-xs"
                  >
                    {option === "table"
                      ? (labels?.tableView ?? "Table")
                      : (labels?.gridView ?? "Grid")}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {selectable && selectedRows.length > 0 ? (
        <div
          data-slot="data-table-bulk-actions"
          className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border bg-surface py-1.5 ps-3 pe-1.5 shadow-xs animate-fade-in motion-reduce:animate-none"
        >
          <p className="flex items-center gap-2 text-sm font-medium tabular-nums">
            <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
            {text.selected(selectedRows.length, server ? server.rowCount : data.length)}
          </p>
          {bulkActions ? (
            <>
              <span aria-hidden="true" className="h-5 w-px bg-border max-sm:hidden" />
              <div className="flex flex-wrap items-center gap-2">
                {bulkActions(selectedRows, clearSelection)}
              </div>
            </>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            endIcon={<X />}
            className="ms-auto text-muted-foreground"
            onClick={clearSelection}
          >
            {labels?.clearSelection ?? "Clear selection"}
          </Button>
        </div>
      ) : null}

      {gridView ? (
        <div data-slot="data-table-grid" className="@container/data-table-grid grid min-w-0 gap-3">
          <div className="flex min-h-6 flex-wrap items-center gap-x-6 gap-y-2">
            {selectable && pageRows.length > 0 && !error && !showSkeleton ? (
              // Cards have no header row, so the select-all box carries visible text.
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox
                  checked={
                    table.getIsAllPageRowsSelected()
                      ? true
                      : table.getIsSomePageRowsSelected()
                        ? "indeterminate"
                        : false
                  }
                  onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
                />
                {labels?.selectAllCards ?? "Select all on this page"}
              </label>
            ) : null}
            <p
              id={captionId}
              className={cn("text-sm text-muted-foreground", hideCaption && "sr-only")}
            >
              {caption}
            </p>
          </div>
          {error ? (
            <div className="rounded-lg border bg-surface px-3 py-12 text-center">
              {errorContent}
            </div>
          ) : showSkeleton ? (
            <ul
              aria-busy="true"
              aria-labelledby={captionId}
              className={cn(
                "grid gap-4 @xl/data-table-grid:grid-cols-2 @4xl/data-table-grid:grid-cols-3",
                gridClassName,
              )}
            >
              {Array.from({ length: Math.min(pagination.pageSize, 6) }, (_, index) => (
                <li key={index} className="grid gap-3 rounded-xl border bg-surface p-4">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </li>
              ))}
            </ul>
          ) : pageRows.length === 0 ? (
            <div className="rounded-lg border bg-surface px-3 py-12 text-center">
              {emptyContent}
            </div>
          ) : (
            <ul
              data-slot="data-table-results"
              aria-labelledby={captionId}
              aria-busy={loading || undefined}
              // Focus can land here after the focused card is removed, e.g. on delete.
              tabIndex={-1}
              className={cn(
                "grid gap-4 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring",
                "@xl/data-table-grid:grid-cols-2 @4xl/data-table-grid:grid-cols-3",
                "transition-opacity motion-reduce:transition-none",
                showRowsDimmed && "opacity-60",
                gridClassName,
              )}
            >
              {pageRows.map((row) => (
                <li
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="flex min-w-0 *:min-w-0 *:flex-1"
                >
                  {renderCard?.(row.original, {
                    selected: row.getIsSelected(),
                    checkbox: selectable ? (
                      <Checkbox
                        aria-label={text.selectRow(
                          getRowLabel ? getRowLabel(row.original) : `row ${count(row.index + 1)}`,
                        )}
                        checked={row.getIsSelected()}
                        disabled={!row.getCanSelect()}
                        onCheckedChange={(checked) => row.toggleSelected(checked === true)}
                      />
                    ) : null,
                  })}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div data-slot="data-table-viewport" className="relative min-w-0">
          {/* A focusable scroll region, so keyboard users can scroll wide tables sideways. */}
          <div
            ref={setScroller}
            data-slot="data-table-results"
            role="region"
            aria-labelledby={captionId}
            // Scrollable regions must be focusable (axe scrollable-region-focusable, WCAG 2.1.1).
            // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
            tabIndex={0}
            style={maxHeight ? { maxHeight } : undefined}
            className={cn(
              "relative rounded-lg border bg-surface text-surface-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              maxHeight ? "overflow-auto" : "overflow-x-auto",
            )}
          >
            {showRowsDimmed ? (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-primary/15"
              >
                <div className="h-full w-1/3 animate-[tb-data-table-progress_1.2s_ease-in-out_infinite] bg-primary motion-reduce:w-full motion-reduce:animate-none" />
              </div>
            ) : null}
            <table
              aria-busy={loading || undefined}
              className="w-full caption-bottom border-collapse text-sm"
            >
              <caption
                id={captionId}
                className={cn(
                  "px-4 py-3 text-start text-sm text-muted-foreground",
                  hideCaption && "sr-only",
                )}
              >
                {caption}
              </caption>
              <thead className={cn("border-b", maxHeight ? "" : "bg-muted/50")}>
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id}>
                    {group.headers.map((header) => {
                      const column = header.column;
                      const meta = column.columnDef.meta;
                      const sorted = column.getIsSorted();
                      const canSort = column.getCanSort();
                      const content = header.isPlaceholder
                        ? null
                        : flexRender(column.columnDef.header, header.getContext());
                      return (
                        <th
                          key={header.id}
                          scope="col"
                          aria-sort={
                            canSort
                              ? sorted === "asc"
                                ? "ascending"
                                : sorted === "desc"
                                  ? "descending"
                                  : "none"
                              : undefined
                          }
                          className={cn(
                            "h-10 px-3 align-middle font-medium whitespace-nowrap text-muted-foreground",
                            // An opaque header, so rows scroll beneath it.
                            maxHeight &&
                              "sticky top-0 z-10 bg-muted shadow-[inset_0_-1px_0_var(--tb-border)]",
                            alignClass(meta?.align),
                            meta?.className,
                          )}
                        >
                          {canSort ? (
                            <button
                              type="button"
                              className={cn(
                                "-mx-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 hover:bg-muted hover:text-foreground",
                                "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
                                meta?.align === "end" && "flex-row-reverse",
                                sorted && "text-foreground",
                              )}
                              onClick={(event) => {
                                const next = column.getNextSortingOrder();
                                play("select");
                                column.getToggleSortingHandler()?.(event);
                                setAnnouncement({
                                  message: text.sorted(
                                    columnTitle(column),
                                    next === "asc"
                                      ? "ascending"
                                      : next === "desc"
                                        ? "descending"
                                        : "none",
                                  ),
                                });
                              }}
                            >
                              {content}
                              {sorted === "asc" ? (
                                <ArrowUp aria-hidden="true" className="size-3.5" />
                              ) : sorted === "desc" ? (
                                <ArrowDown aria-hidden="true" className="size-3.5" />
                              ) : (
                                <ArrowUpDown aria-hidden="true" className="size-3.5 opacity-60" />
                              )}
                            </button>
                          ) : (
                            content
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody
                className={cn(
                  "transition-opacity motion-reduce:transition-none",
                  showRowsDimmed && "opacity-60",
                )}
              >
                {error ? (
                  <tr>
                    <td colSpan={visibleColumns} className="px-3 py-12 text-center">
                      {errorContent}
                    </td>
                  </tr>
                ) : showSkeleton ? (
                  Array.from({ length: pagination.pageSize }, (_, index) => (
                    <tr key={index} className="border-b last:border-b-0">
                      {table.getVisibleLeafColumns().map((column, cell) => {
                        const meta = column.columnDef.meta;
                        return (
                          <td
                            key={column.id}
                            className={cn(densityRow[density], "px-3", meta?.className)}
                          >
                            {column.id === "select" ? (
                              <Skeleton className="size-4 rounded-sm" />
                            ) : column.accessorFn ? (
                              // Bars of varied length, aligned like the column's values.
                              <Skeleton
                                className={cn(
                                  "h-3.5",
                                  SKELETON_WIDTHS[(index + cell) % SKELETON_WIDTHS.length],
                                  meta?.align === "end" && "ms-auto",
                                  meta?.align === "center" && "mx-auto",
                                )}
                              />
                            ) : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={visibleColumns} className="px-3 py-12 text-center">
                      {emptyContent}
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row) => (
                    // Row clicks are a mouse shortcut only: each row's link or button is the keyboard path.
                    <tr
                      key={row.id}
                      data-state={row.getIsSelected() ? "selected" : undefined}
                      onClick={handleRowClick?.(row.original)}
                      className={cn(
                        "border-b transition-colors last:border-b-0 hover:bg-muted/50 data-[state=selected]:bg-primary-soft",
                        onRowClick && "cursor-pointer",
                      )}
                    >
                      {row.getVisibleCells().map((cell) => {
                        const meta = cell.column.columnDef.meta;
                        return (
                          <td
                            key={cell.id}
                            className={cn(
                              densityRow[density],
                              // Cells keep to one line; a wide table scrolls sideways instead.
                              "px-3 align-middle whitespace-nowrap",
                              alignClass(meta?.align),
                              meta?.className,
                            )}
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Content fades out at an edge that hides more columns, a hint that the table scrolls. */}
          <span
            aria-hidden="true"
            data-slot="data-table-edge"
            data-edge="start"
            className={cn(
              "pointer-events-none absolute inset-y-px start-px z-20 w-10 rounded-s-lg bg-linear-to-r from-surface to-transparent opacity-0 transition-opacity rtl:bg-linear-to-l",
              edges.start && "opacity-100",
            )}
          />
          <span
            aria-hidden="true"
            data-slot="data-table-edge"
            data-edge="end"
            className={cn(
              "pointer-events-none absolute inset-y-px end-px z-20 w-10 rounded-e-lg bg-linear-to-l from-surface to-transparent opacity-0 transition-opacity rtl:bg-linear-to-r",
              edges.end && "opacity-100",
            )}
          />
        </div>
      )}

      {paginate || selectable ? (
        <div
          data-slot="data-table-pagination"
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm"
        >
          <p className="text-muted-foreground">
            {loading
              ? (labels?.loading ?? "Loading…")
              : selectable
                ? text.selected(selectedRows.length, filteredCount)
                : text.results(filteredCount)}
          </p>
          {paginate ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-2">
                <span id={`${id}-page-size`} className="whitespace-nowrap text-muted-foreground">
                  {labels?.rowsPerPage ?? "Rows per page"}
                </span>
                <Select
                  value={String(pagination.pageSize)}
                  onValueChange={(value) => {
                    table.setPageSize(Number(value));
                    if (server) setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                >
                  <SelectTrigger size="sm" className="w-20" aria-labelledby={`${id}-page-size`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sizeChoices.map((size) => (
                      <SelectItem key={size} value={String(size)}>
                        {count(size)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* The page number stays beside its buttons when the bar wraps. */}
              <div className="flex items-center gap-3">
                <p className="font-medium whitespace-nowrap tabular-nums">
                  {text.page(pagination.pageIndex + 1, pageCount)}
                </p>
                <div className="flex items-center gap-1">
                  <IconButton
                    variant="outline"
                    size="sm"
                    label={labels?.firstPage ?? "First page"}
                    disabled={!table.getCanPreviousPage()}
                    onClick={() => table.firstPage()}
                    className="max-sm:hidden"
                  >
                    <ChevronsLeft className="rtl:rotate-180" />
                  </IconButton>
                  <IconButton
                    variant="outline"
                    size="sm"
                    label={labels?.previousPage ?? "Previous page"}
                    disabled={!table.getCanPreviousPage()}
                    onClick={() => table.previousPage()}
                  >
                    <ChevronLeft className="rtl:rotate-180" />
                  </IconButton>
                  <IconButton
                    variant="outline"
                    size="sm"
                    label={labels?.nextPage ?? "Next page"}
                    disabled={!table.getCanNextPage()}
                    onClick={() => table.nextPage()}
                  >
                    <ChevronRight className="rtl:rotate-180" />
                  </IconButton>
                  <IconButton
                    variant="outline"
                    size="sm"
                    label={labels?.lastPage ?? "Last page"}
                    disabled={!table.getCanNextPage()}
                    onClick={() => table.lastPage()}
                    className="max-sm:hidden"
                  >
                    <ChevronsRight className="rtl:rotate-180" />
                  </IconButton>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <p role="status" aria-live="polite" className="sr-only">
        {announcement === null
          ? ""
          : "results" in announcement
            ? text.results(filteredCount)
            : announcement.message}
      </p>

      {columnOrdering ? (
        <ColumnManagerDialog
          open={managerOpen}
          onOpenChange={setManagerOpen}
          columns={(() => {
            const order = columnOrder.length > 0 ? columnOrder : defaultOrder;
            return order
              .map((key) => arrangeable.find((column) => column.id === key))
              .filter((column): column is Column<TData, unknown> => column !== undefined)
              .map((column) => ({
                id: column.id,
                title: columnTitle(column),
                visible: column.getIsVisible(),
                canHide: column.getCanHide(),
              }));
          })()}
          onMove={moveColumn}
          onVisibleChange={(columnId, visible) =>
            table.getColumn(columnId)?.toggleVisibility(visible)
          }
          onReset={() => {
            setColumnOrder([]);
            setVisibility({});
          }}
          isDefault={columnOrder.length === 0 && Object.values(visibility).every(Boolean)}
          labels={managerLabels}
        />
      ) : null}
    </div>
  );
}
