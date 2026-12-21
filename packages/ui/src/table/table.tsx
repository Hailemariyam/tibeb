"use client";

import { cn } from "@tibeb-ui/utils";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useState,
  type ComponentProps,
} from "react";

type TableSection = "head" | "body" | "foot";
const TableSectionContext = createContext<TableSection>("body");

interface ScrollState {
  overflowing: boolean;
  captionId?: string;
}

/**
 * Watches the scroll container. While the table is wider (or taller) than it, the container
 * must be focusable so keyboard users can scroll it (WCAG 2.1.1, axe scrollable-region-focusable).
 */
function useScrollState(container: HTMLDivElement | null): ScrollState {
  const [state, setState] = useState<ScrollState>({ overflowing: false });

  const measure = useCallback(() => {
    if (!container) return;
    const overflowing =
      container.scrollWidth > container.clientWidth + 1 ||
      container.scrollHeight > container.clientHeight + 1;
    const captionId = container.querySelector("table")?.caption?.id || undefined;
    setState((current) =>
      current.overflowing === overflowing && current.captionId === captionId
        ? current
        : { overflowing, captionId },
    );
  }, [container]);

  useEffect(() => {
    if (!container) return;
    if (typeof ResizeObserver === "undefined") {
      const timer = window.setTimeout(measure);
      return () => window.clearTimeout(timer);
    }
    // The observer also reports the starting size, so this measures once on mount.
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    const table = container.querySelector("table");
    if (table) observer.observe(table);
    return () => observer.disconnect();
  }, [container, measure]);

  return state;
}

export interface TableProps extends ComponentProps<"table"> {
  /** Classes for the scroll container around the `<table>`, such as a border or a max height. */
  containerClassName?: string;
}

/**
 * A semantic data table for static or lightly interactive data: invoices, schedules, specs.
 * Compose `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell` and
 * `TableCaption`. The table sits in a container that scrolls sideways on narrow screens; while
 * it overflows, the container joins the tab order (so arrow keys scroll it) and borrows the
 * table's name from its caption, `aria-label` or `aria-labelledby`. Name every table. For
 * sorting, filtering and pagination, use `DataTable` from `@tibeb-ui/tables`.
 *
 * @example
 * <Table>
 *   <TableCaption>Recent invoices</TableCaption>
 *   <TableHeader>
 *     <TableRow>
 *       <TableHead>Customer</TableHead>
 *       <TableHead numeric>Amount</TableHead>
 *     </TableRow>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell>Hawassa Fresh Foods</TableCell>
 *       <TableCell numeric>ETB 12,400.00</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 */
export function Table({ className, containerClassName, ...props }: TableProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const { overflowing, captionId } = useScrollState(container);
  const label = props["aria-label"];
  const labelledBy = captionId ?? props["aria-labelledby"];
  const named = Boolean(label || labelledBy);

  return (
    <div
      ref={setContainer}
      data-slot="table-container"
      data-overflowing={overflowing ? "" : undefined}
      {...(overflowing
        ? {
            // Only while it scrolls: a focusable, named region keyboard users can scroll.
            tabIndex: 0,
            role: named ? "region" : undefined,
            "aria-labelledby": labelledBy,
            "aria-label": labelledBy ? undefined : label,
          }
        : {})}
      className={cn(
        "relative w-full overflow-x-auto rounded-lg",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom border-collapse text-sm", className)}
        {...props}
      />
    </div>
  );
}

/** The header rows (`<thead>`). `TableHead` cells in it are column headers. No hover fill. */
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <TableSectionContext value="head">
      <thead
        data-slot="table-header"
        className={cn("[&_tr]:border-b [&_tr]:hover:bg-transparent", className)}
        {...props}
      />
    </TableSectionContext>
  );
}

/** The data rows (`<tbody>`). A `TableHead` in a body row is that row's header. */
export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <TableSectionContext value="body">
      <tbody
        data-slot="table-body"
        className={cn("[&_tr:last-child]:border-0", className)}
        {...props}
      />
    </TableSectionContext>
  );
}

/** Summary rows such as totals (`<tfoot>`), on a muted band. */
export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return (
    <TableSectionContext value="foot">
      <tfoot
        data-slot="table-footer"
        className={cn(
          "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0 [&_tr]:hover:bg-transparent",
          className,
        )}
        {...props}
      />
    </TableSectionContext>
  );
}

/**
 * A row. Rows take a muted fill on hover. Set `data-state="selected"` to show a selected row
 * (pair it with a checkbox, which tells screen readers the row is selected).
 */
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors duration-150 motion-reduce:transition-none",
        "hover:bg-muted/50 data-[state=selected]:bg-muted",
        // Windows High Contrast drops the fill, so a selected row also gets an outline.
        "forced-colors:data-[state=selected]:outline-2 forced-colors:data-[state=selected]:outline-solid forced-colors:data-[state=selected]:-outline-offset-2 forced-colors:data-[state=selected]:outline-[Highlight]",
        className,
      )}
      {...props}
    />
  );
}

const cellBase =
  "px-3 align-middle whitespace-nowrap [&:has([role=checkbox])]:w-px [&:has([role=checkbox])]:pe-0";

export interface TableHeadProps extends ComponentProps<"th"> {
  /** Align the column to the end, for numbers and amounts. Use it on the column's cells too. */
  numeric?: boolean;
}

/**
 * A header cell (`<th>`). In `TableHeader` it is a muted column header; in body and footer rows
 * it is that row's header, in the text color and padded like a cell. Its `scope` defaults to
 * "col" or "row" to match, so screen readers announce the right header with each cell.
 */
export function TableHead({ className, numeric = false, scope, ...props }: TableHeadProps) {
  const column = use(TableSectionContext) === "head";
  return (
    <th
      data-slot="table-head"
      scope={scope ?? (column ? "col" : "row")}
      className={cn(
        cellBase,
        "text-start font-medium",
        column ? "h-10 text-muted-foreground" : "py-2.5 text-foreground",
        numeric && "text-end tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export interface TableCellProps extends ComponentProps<"td"> {
  /** Align to the end with tabular figures, so digits line up down the column. */
  numeric?: boolean;
}

/** A data cell (`<td>`). Use `numeric` for numbers and amounts. */
export function TableCell({ className, numeric = false, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      className={cn(cellBase, "py-2.5", numeric && "text-end tabular-nums", className)}
      {...props}
    />
  );
}

/**
 * The table's name, shown below it. It also names the scroll container while the table
 * overflows. Hide it visually with `className="sr-only"` when a heading nearby already names
 * the table, but keep it.
 */
export function TableCaption({ className, id, ...props }: ComponentProps<"caption">) {
  const generated = useId();
  return (
    <caption
      data-slot="table-caption"
      id={id ?? generated}
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}
