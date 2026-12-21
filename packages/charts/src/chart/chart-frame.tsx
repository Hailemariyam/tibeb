"use client";

import { Button, useDirection } from "@tibeb-ui/ui";
import { cn, formatNumber } from "@tibeb-ui/utils";
import { BarChart3, Table2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { ResolvedSeries } from "./config.js";

export type ChartView = "chart" | "table";

export interface ChartReferenceLine {
  /** The value the line marks on the value axis. */
  value: number;
  /** What the line means, e.g. "Target" or "Credit limit". */
  label: string;
  /**
   * The end of the line that carries its name and value: "end" (the right end, or the top of a
   * horizontal bar chart's line) or "start". Pick the end the data leaves clear. Defaults to "end".
   */
  labelPosition?: "start" | "end";
}

export interface ChartLabels {
  /** The toggle between the chart and its data table. Defaults to "Table view". */
  tableView?: string;
  /** Accessible name of the legend list. Defaults to "Legend". */
  legend?: string;
  /** The sum row in the tooltip of a stacked chart. Defaults to "Total". */
  total?: string;
}

/** Props every TIBEB chart shares. */
export interface ChartFrameProps {
  /** What the chart shows. It names the figure, the chart and the table view. */
  title: string;
  /** One line on how to read the chart or what stands out. */
  description?: ReactNode;
  /** The element for the title, to fit the page's heading outline. Defaults to "h3". */
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Chart height in pixels, axis labels included. Defaults to 280. */
  height?: number;
  /** Show the legend. Defaults to true when there are two or more series. */
  legend?: boolean;
  /** Start in the table view. */
  defaultView?: ChartView;
  /** Extra header content, such as a period filter or export button. */
  actions?: ReactNode;
  /**
   * A line or two under the chart, in both views: the takeaway ("Up 12% on last quarter") or
   * the source and period of the data.
   */
  footer?: ReactNode;
  /** Locale for numbers and dates. */
  locale?: string;
  labels?: ChartLabels;
  className?: string;
}

export interface ChartTable {
  columns: Array<{ label: string; numeric?: boolean }>;
  rows: Array<{ key: string; cells: ReactNode[] }>;
  /** Lines under the table, such as reference lines. */
  notes?: string[];
}

interface FrameProps extends ChartFrameProps {
  series: ResolvedSeries[];
  /** How legend keys mirror the marks: a short line for lines, a square for fills. */
  legendShape: (series: ResolvedSeries) => SeriesShape;
  /** Legend text after each series name, such as a donut's share. */
  legendValue?: (series: ResolvedSeries) => ReactNode;
  table: ChartTable;
  children: ReactNode;
}

/** How a key draws its series: a short line, a dashed line, or a square for fills. */
export type SeriesShape = "line" | "dashed" | "square";

/** The key shape that mirrors how a series is drawn. */
export function seriesShape(series: Pick<ResolvedSeries, "type" | "dashed">): SeriesShape {
  if (series.type !== "line") return "square";
  return series.dashed ? "dashed" : "line";
}

/** A key that mirrors the series mark. Identity never rests on color alone: a label follows it. */
export function SeriesKey({ color, shape }: { color: string; shape: SeriesShape }) {
  return (
    <span
      aria-hidden="true"
      data-shape={shape}
      className={cn(
        "inline-block shrink-0",
        shape === "square" ? "size-2.5 rounded-xs" : "h-0.5 w-3.5",
        shape === "line" && "rounded-full",
      )}
      style={
        shape === "dashed"
          ? {
              backgroundImage: `linear-gradient(to right, ${color} 0 60%, transparent 60%)`,
              backgroundSize: "5px 100%",
            }
          : { backgroundColor: color }
      }
    />
  );
}

/** Figure, header, legend and the chart / table switch shared by every chart. */
export function ChartFrame({
  title,
  description,
  titleAs: Title = "h3",
  height = 280,
  legend,
  defaultView = "chart",
  actions,
  footer,
  labels,
  className,
  series,
  legendShape,
  legendValue,
  table,
  children,
}: FrameProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const [view, setView] = useState<ChartView>(defaultView);
  const showLegend = legend ?? series.length > 1;

  return (
    <figure
      data-slot="chart"
      data-view={view}
      aria-labelledby={titleId}
      className={cn(
        "m-0 grid min-w-0 gap-4 rounded-xl border bg-surface p-card text-surface-foreground",
        className,
      )}
    >
      <figcaption data-slot="chart-header" className="flex flex-wrap items-start gap-x-4 gap-y-2">
        {/* A long title wraps beside the actions; they move below it only on narrow screens. */}
        <div data-slot="chart-heading" className="grid min-w-0 flex-[1_1_14rem] gap-1">
          <Title id={titleId} className="text-base leading-snug font-semibold text-foreground">
            {title}
          </Title>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        <div
          data-slot="chart-actions"
          className="-my-1 ms-auto flex shrink-0 flex-wrap items-center justify-end gap-2"
        >
          {actions}
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={view === "table"}
            startIcon={view === "table" ? <BarChart3 /> : <Table2 />}
            onClick={() => setView(view === "table" ? "chart" : "table")}
            // The pressed state shows as a fill, and as an outline where colors are forced.
            className="text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground forced-colors:aria-pressed:outline-1 forced-colors:aria-pressed:outline-solid"
          >
            {labels?.tableView ?? "Table view"}
          </Button>
        </div>
      </figcaption>

      {showLegend && view === "chart" ? (
        <ul
          aria-label={labels?.legend ?? "Legend"}
          data-slot="chart-legend"
          className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground"
        >
          {series.map((item) => (
            <li key={item.key} className="flex items-center gap-1.5">
              <SeriesKey color={item.color} shape={legendShape(item)} />
              <span className="text-foreground">{item.label}</span>
              {legendValue ? <span className="tabular-nums">{legendValue(item)}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {view === "chart" ? (
        <div
          data-slot="chart-plot"
          // Axes and time read left to right on right-to-left pages too, and SVG text anchors
          // flip under direction: rtl, which would push axis labels into the bars. The title,
          // legend, tooltip and table view follow the page direction.
          dir="ltr"
          style={{ height }}
          className={cn(
            "min-w-0 text-xs",
            "[&_.recharts-cartesian-axis-tick-value]:tabular-nums",
            "[&_.recharts-surface]:overflow-visible [&_.recharts-surface:focus-visible]:rounded-sm",
            "[&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-offset-2 [&_.recharts-surface:focus-visible]:outline-ring",
            "[&_.recharts-wrapper]:outline-none",
          )}
        >
          {children}
        </div>
      ) : (
        <ChartDataTable titleId={titleId} table={table} />
      )}

      {footer ? (
        <div data-slot="chart-footer" className="grid gap-1 text-sm text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </figure>
  );
}

function ChartDataTable({ titleId, table }: { titleId: string; table: ChartTable }) {
  return (
    <div className="grid gap-2">
      <div
        role="region"
        aria-labelledby={titleId}
        // Focusable so keyboard users can scroll a wide or long table.
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        className="max-h-96 overflow-auto rounded-md border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <table aria-labelledby={titleId} className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-muted">
            <tr>
              {table.columns.map((column, index) => (
                <th
                  key={column.label}
                  scope="col"
                  className={cn(
                    "h-9 px-3 font-medium whitespace-nowrap text-muted-foreground",
                    column.numeric ? "text-end" : "text-start",
                    index === 0 && "sticky start-0 bg-muted",
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.key} className="border-t">
                {row.cells.map((cell, index) =>
                  index === 0 ? (
                    <th
                      key={index}
                      scope="row"
                      className="sticky start-0 h-9 bg-surface px-3 text-start font-medium whitespace-nowrap"
                    >
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={index}
                      className={cn(
                        "h-9 px-3 whitespace-nowrap tabular-nums",
                        table.columns[index]?.numeric ? "text-end" : "text-start",
                      )}
                    >
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.notes?.map((note) => (
        <p key={note} className="text-xs text-muted-foreground">
          {note}
        </p>
      ))}
    </div>
  );
}

export interface ChartTooltipItem {
  key: string;
  label: string;
  color: string;
  value: string;
  shape: SeriesShape;
}

/** The hover and keyboard readout: values lead, series names follow. */
export function ChartTooltipCard({
  heading,
  items,
  total,
}: {
  heading?: ReactNode;
  items: ChartTooltipItem[];
  /** A sum row under the items, for stacked series. */
  total?: { label: string; value: string };
}) {
  const direction = useDirection();
  if (items.length === 0) return null;
  return (
    <div
      data-slot="chart-tooltip"
      dir={direction}
      className="grid min-w-40 gap-1.5 rounded-lg border bg-surface px-3 py-2 text-xs text-surface-foreground shadow-lg"
    >
      {heading !== undefined ? <p className="font-medium text-foreground">{heading}</p> : null}
      <ul className="grid gap-1">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-2">
            <SeriesKey color={item.color} shape={item.shape} />
            <span className="text-muted-foreground">{item.label}</span>
            <span className="ms-auto ps-3 font-semibold text-foreground tabular-nums">
              {item.value}
            </span>
          </li>
        ))}
      </ul>
      {total ? (
        <p
          data-slot="chart-tooltip-total"
          className="flex items-center gap-2 border-t pt-1.5 font-medium text-foreground"
        >
          {total.label}
          <span className="ms-auto ps-3 font-semibold tabular-nums">{total.value}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Formats values for labels, tooltips and the table view. */
export type ChartValueFormatter = (value: number) => string;

export function defaultValueFormatter(locale?: string): ChartValueFormatter {
  return (value) => formatNumber(value, { locale });
}

/** Axis ticks: in full below 10,000; compact (10K, 2.5M) on an axis that reaches it. */
export function axisTickFormatter(max: number, locale?: string): ChartValueFormatter {
  return max >= 10_000
    ? (value) => formatNumber(value, { locale, notation: "compact", maximumFractionDigits: 1 })
    : (value) => formatNumber(value, { locale });
}

/** Recessive chart chrome: hairline grid and axis in the border color, ticks in muted text. */
export const CHART_INK = {
  grid: "var(--tb-border)",
  axis: "var(--tb-border)",
  tick: "var(--tb-muted-foreground)",
  label: "var(--tb-foreground)",
  surface: "var(--tb-surface)",
  reference: "var(--tb-muted-foreground)",
  cursorFill: "var(--tb-muted)",
} as const;
