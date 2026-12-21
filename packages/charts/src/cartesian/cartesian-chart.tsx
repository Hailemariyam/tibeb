"use client";

import { usePrefersReducedMotion } from "@tibeb-ui/hooks";
import type { ReactElement, ReactNode } from "react";
import {
  Area,
  AreaChart as RechartsAreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ComposedChart as RechartsComposedChart,
  LabelList,
  Line,
  LineChart as RechartsLineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type LabelProps,
  type TooltipContentProps,
} from "recharts";
import {
  ChartFrame,
  ChartTooltipCard,
  CHART_INK,
  axisTickFormatter,
  defaultValueFormatter,
  seriesShape,
  type ChartFrameProps,
  type ChartReferenceLine,
  type ChartTable,
  type ChartValueFormatter,
} from "../chart/chart-frame.js";
import {
  field,
  hasNegative,
  maxValue,
  niceTicks,
  resolveSeries,
  type ChartConfig,
  type ResolvedSeries,
} from "../chart/config.js";

type Domain = [number | "auto" | "dataMin", number | "auto" | "dataMax"];

export interface CartesianChartProps<TDatum extends object> extends ChartFrameProps {
  data: TDatum[];
  /** The field holding each row's category or date, plotted along the category axis. */
  index: Extract<keyof TDatum, string>;
  /** The series to plot, keyed by the field holding their values. */
  config: ChartConfig;
  /** Header of the category column in the table view. Defaults to the index field name. */
  indexLabel?: string;
  /** Formats values in labels, the tooltip and the table view. */
  valueFormatter?: ChartValueFormatter;
  /** Formats categories on the axis, in the tooltip and in the table view. */
  indexFormatter?: (value: unknown) => string;
  /** Dashed lines for a target, limit or average. Their name and value show in the table view too. */
  referenceLines?: ChartReferenceLine[];
  /** The value axis range. Defaults to starting at zero. */
  valueDomain?: Domain;
  /** Animate marks on first render. Always off when the user prefers reduced motion. */
  animate?: boolean;
}

export interface LineChartProps<TDatum extends object> extends CartesianChartProps<TDatum> {
  /** How points are joined. Defaults to "monotone". */
  curve?: "linear" | "monotone" | "step";
  /** Draw a marker on every point. Off by default: the tooltip marks the active point. */
  dots?: boolean;
  /** Name each line at its last point. Use when the line ends sit well apart. */
  endLabels?: boolean;
}

export interface AreaChartProps<TDatum extends object> extends CartesianChartProps<TDatum> {
  curve?: "linear" | "monotone" | "step";
  /** Stack the series so the top line is the total. */
  stacked?: boolean;
}

export interface BarChartProps<TDatum extends object> extends CartesianChartProps<TDatum> {
  /** "vertical" draws columns; "horizontal" draws bars, better for long category names. */
  orientation?: "vertical" | "horizontal";
  /** Stack the series so each bar is the total. */
  stacked?: boolean;
  /** Print each bar's value at its end. Only for one series that is not stacked. */
  valueLabels?: boolean;
}

export type ComposedChartProps<TDatum extends object> = CartesianChartProps<TDatum> & {
  curve?: "linear" | "monotone" | "step";
};

type Kind = "line" | "area" | "bar" | "composed";

interface InternalProps<TDatum extends object> extends CartesianChartProps<TDatum> {
  kind: Kind;
  curve?: "linear" | "monotone" | "step";
  dots?: boolean;
  endLabels?: boolean;
  stacked?: boolean;
  orientation?: "vertical" | "horizontal";
  valueLabels?: boolean;
}

const BAR_SIZE = 24;
const RADIUS = 4;
const STACK_ID = "stack";

function buildTable<TDatum extends object>(
  data: TDatum[],
  index: string,
  indexLabel: string,
  series: ResolvedSeries[],
  formatIndex: (value: unknown) => string,
  formatValue: ChartValueFormatter,
  referenceLines: ChartReferenceLine[],
): ChartTable {
  return {
    columns: [
      { label: indexLabel },
      ...series.map((item) => ({ label: item.label, numeric: true })),
    ],
    rows: data.map((datum, row) => ({
      key: `${row}`,
      cells: [
        formatIndex(field(datum, index)),
        ...series.map((item) => {
          const value = field(datum, item.key);
          return typeof value === "number" ? formatValue(value) : "—";
        }),
      ],
    })),
    notes: referenceLines.map((line) => `${line.label}: ${formatValue(line.value)}`),
  };
}

function TooltipContent({
  active,
  payload,
  label,
  series,
  formatIndex,
  formatValue,
  totalLabel,
}: Partial<TooltipContentProps<number, string>> & {
  series: ResolvedSeries[];
  formatIndex: (value: unknown) => string;
  formatValue: ChartValueFormatter;
  /** Set for stacked charts: the tooltip adds a row with the sum. */
  totalLabel?: string;
}) {
  if (!active || !payload?.length) return null;
  const byKey = new Map(payload.map((item) => [String(item.dataKey), item.value]));
  const items = series.flatMap((item) => {
    const value = byKey.get(item.key);
    if (typeof value !== "number") return [];
    return [
      {
        key: item.key,
        label: item.label,
        color: item.color,
        value: formatValue(value),
        shape: seriesShape(item),
      },
    ];
  });
  const sum = series.reduce((total, item) => {
    const value = byKey.get(item.key);
    return typeof value === "number" ? total + value : total;
  }, 0);
  return (
    <ChartTooltipCard
      heading={formatIndex(label)}
      items={items}
      total={
        totalLabel && items.length > 1 ? { label: totalLabel, value: formatValue(sum) } : undefined
      }
    />
  );
}

function CartesianChart<TDatum extends object>({
  kind,
  data,
  index,
  config,
  indexLabel,
  valueFormatter,
  indexFormatter,
  referenceLines = [],
  valueDomain,
  animate = true,
  curve = "monotone",
  dots = false,
  endLabels = false,
  stacked = false,
  orientation = "vertical",
  valueLabels = false,
  height = 280,
  locale,
  ...frame
}: InternalProps<TDatum>) {
  const reducedMotion = usePrefersReducedMotion();
  const animated = animate && !reducedMotion;
  const series = resolveSeries(config).map((item) =>
    kind === "composed"
      ? item
      : ({
          ...item,
          type: kind === "line" ? "line" : kind === "area" ? "area" : "bar",
        } as ResolvedSeries),
  );
  const formatValue = valueFormatter ?? defaultValueFormatter(locale);
  const formatIndex = indexFormatter ?? ((value: unknown) => String(value ?? ""));
  const keys = series.map((item) => item.key);
  const max = Math.max(
    maxValue(data, keys, stacked),
    ...referenceLines.map((line) => Math.abs(line.value)),
  );
  // Round ticks unless the caller set the range or values go below zero.
  const ticks = valueDomain || hasNegative(data, keys) ? undefined : niceTicks(max);
  const domain: Domain = valueDomain ?? (ticks ? [0, ticks[ticks.length - 1]!] : [0, "auto"]);
  const formatTick = axisTickFormatter(ticks ? ticks[ticks.length - 1]! : max, locale);
  const horizontal = kind === "bar" && orientation === "horizontal";
  const longestLabel = Math.max(0, ...series.map((item) => item.label.length));
  const margin = {
    top: 8,
    right: endLabels ? Math.min(160, 16 + longestLabel * 7) : 12,
    bottom: 0,
    left: 0,
  };

  const categoryAxisProps = {
    dataKey: index,
    tickLine: false,
    axisLine: { stroke: CHART_INK.axis },
    tick: { fill: CHART_INK.tick, fontSize: 12 },
    tickFormatter: (value: unknown) => formatIndex(value),
    tickMargin: 8,
    minTickGap: 16,
  };
  const valueAxisProps = {
    tickLine: false,
    axisLine: false,
    tick: { fill: CHART_INK.tick, fontSize: 12 },
    tickFormatter: (value: number) => formatTick(value),
    domain,
    ticks,
    allowDecimals: max >= 10,
  };

  const chrome: ReactNode[] = [
    <CartesianGrid
      key="grid"
      stroke={CHART_INK.grid}
      strokeWidth={1}
      horizontal={!horizontal}
      vertical={horizontal}
    />,
    horizontal ? (
      <XAxis key="value-axis" type="number" {...valueAxisProps} />
    ) : (
      <XAxis key="category-axis" {...categoryAxisProps} />
    ),
    horizontal ? (
      <YAxis
        key="category-axis"
        type="category"
        width="auto"
        {...categoryAxisProps}
        axisLine={false}
        minTickGap={0}
      />
    ) : (
      <YAxis key="value-axis" width="auto" {...valueAxisProps} />
    ),
    <Tooltip
      key="tooltip"
      isAnimationActive={false}
      cursor={
        kind === "bar" || kind === "composed"
          ? { fill: CHART_INK.cursorFill, fillOpacity: 0.6 }
          : { stroke: CHART_INK.axis, strokeWidth: 1 }
      }
      content={(props) => (
        <TooltipContent
          {...(props as TooltipContentProps<number, string>)}
          series={series}
          formatIndex={formatIndex}
          formatValue={formatValue}
          totalLabel={stacked ? (frame.labels?.total ?? "Total") : undefined}
        />
      )}
    />,
    ...referenceLines.map((line) => (
      <ReferenceLine
        key={`reference-${line.label}`}
        {...(horizontal ? { x: line.value } : { y: line.value })}
        stroke={CHART_INK.reference}
        strokeWidth={1.5}
        strokeDasharray="6 4"
        ifOverflow="extendDomain"
        label={{
          value: `${line.label} ${formatValue(line.value)}`,
          position: horizontal
            ? line.labelPosition === "start"
              ? "insideBottomRight"
              : "insideTopRight"
            : line.labelPosition === "start"
              ? "insideBottomLeft"
              : "insideBottomRight",
          fill: CHART_INK.tick,
          fontSize: 12,
          // A halo in the surface color keeps the label legible over bars and lines.
          stroke: CHART_INK.surface,
          strokeWidth: 4,
          strokeLinejoin: "round",
          paintOrder: "stroke",
        }}
      />
    )),
  ];

  const lastIndex = data.length - 1;
  const endLabel = (label: string) =>
    function EndLabel(props: LabelProps) {
      const { index: point, x, y } = props as LabelProps & { index?: number };
      if (point !== lastIndex || typeof x !== "number" || typeof y !== "number") return null;
      return (
        <text x={x + 8} y={y} dy={4} fill={CHART_INK.label} fontSize={12}>
          {label}
        </text>
      );
    };

  const drawLine = (item: ResolvedSeries) => (
    <Line
      key={item.key}
      dataKey={item.key}
      name={item.label}
      type={curve}
      stroke={item.color}
      strokeWidth={2}
      {...(item.dashed ? { strokeDasharray: "6 4" } : {})}
      strokeLinecap="round"
      strokeLinejoin="round"
      dot={dots ? { r: 4, fill: item.color, stroke: CHART_INK.surface, strokeWidth: 2 } : false}
      activeDot={{ r: 4, fill: item.color, stroke: CHART_INK.surface, strokeWidth: 2 }}
      isAnimationActive={animated}
      connectNulls
    >
      {endLabels ? <LabelList dataKey={item.key} content={endLabel(item.label)} /> : null}
    </Line>
  );

  const drawArea = (item: ResolvedSeries) => (
    <Area
      key={item.key}
      dataKey={item.key}
      name={item.label}
      type={curve}
      stroke={item.color}
      strokeWidth={2}
      fill={item.color}
      fillOpacity={0.1}
      stackId={stacked ? STACK_ID : undefined}
      activeDot={{ r: 4, fill: item.color, stroke: CHART_INK.surface, strokeWidth: 2 }}
      isAnimationActive={animated}
      connectNulls
    />
  );

  const barSeries = series.filter((item) => item.type === "bar");
  const drawBar = (item: ResolvedSeries) => {
    const rounded = !stacked || item === barSeries[barSeries.length - 1];
    const radius: [number, number, number, number] = !rounded
      ? [0, 0, 0, 0]
      : horizontal
        ? [0, RADIUS, RADIUS, 0]
        : [RADIUS, RADIUS, 0, 0];
    return (
      <Bar
        key={item.key}
        dataKey={item.key}
        name={item.label}
        fill={item.color}
        radius={radius}
        maxBarSize={BAR_SIZE}
        stackId={stacked ? STACK_ID : undefined}
        // The 2px surface gap between stacked segments.
        stroke={stacked ? CHART_INK.surface : undefined}
        strokeWidth={stacked ? 2 : undefined}
        isAnimationActive={animated}
      >
        {valueLabels && !stacked && barSeries.length === 1 ? (
          <LabelList
            dataKey={item.key}
            position={horizontal ? "right" : "top"}
            offset={6}
            fill={CHART_INK.label}
            fontSize={12}
            formatter={(value: unknown) => (typeof value === "number" ? formatValue(value) : "")}
          />
        ) : null}
      </Bar>
    );
  };

  let chart: ReactElement;
  const shared = {
    data,
    margin,
    title: frame.title,
    accessibilityLayer: true,
  };
  if (kind === "line") {
    chart = (
      <RechartsLineChart {...shared}>
        {chrome}
        {series.map(drawLine)}
      </RechartsLineChart>
    );
  } else if (kind === "area") {
    chart = (
      <RechartsAreaChart {...shared}>
        {chrome}
        {series.map(drawArea)}
      </RechartsAreaChart>
    );
  } else if (kind === "bar") {
    chart = (
      <RechartsBarChart
        {...shared}
        layout={horizontal ? "vertical" : "horizontal"}
        barGap={2}
        barCategoryGap="24%"
      >
        {chrome}
        {series.map(drawBar)}
      </RechartsBarChart>
    );
  } else {
    // Fills first, lines on top. One value axis: never a second scale.
    chart = (
      <RechartsComposedChart {...shared} barGap={2} barCategoryGap="24%">
        {chrome}
        {series.filter((item) => item.type === "area").map(drawArea)}
        {barSeries.map(drawBar)}
        {series.filter((item) => item.type === "line").map(drawLine)}
      </RechartsComposedChart>
    );
  }

  return (
    <ChartFrame
      {...frame}
      height={height}
      locale={locale}
      series={series}
      legendShape={seriesShape}
      table={buildTable(
        data,
        index,
        indexLabel ?? index,
        series,
        formatIndex,
        formatValue,
        referenceLines,
      )}
    >
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height }}>
        {chart}
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/**
 * A line chart for trends over time. One value axis; for two measures on different scales,
 * use two charts.
 *
 * @example
 * <LineChart
 *   title="Monthly revenue"
 *   data={months}
 *   index="month"
 *   config={{ revenue: { label: "Revenue" }, expenses: { label: "Expenses" } }}
 *   valueFormatter={(value) => formatCurrency(value, "ETB")}
 * />
 */
export function LineChart<TDatum extends object>(props: LineChartProps<TDatum>) {
  return <CartesianChart {...props} kind="line" />;
}

/** An area chart: a single trend, or stacked series whose top edge is the total. */
export function AreaChart<TDatum extends object>(props: AreaChartProps<TDatum>) {
  return <CartesianChart {...props} kind="area" />;
}

/** A bar or column chart for comparing amounts across categories. */
export function BarChart<TDatum extends object>(props: BarChartProps<TDatum>) {
  return <CartesianChart {...props} kind="bar" />;
}

/**
 * Bars, areas and lines on one shared value axis, such as monthly sales with a running target.
 * Set each series' `type` in the config.
 */
export function ComposedChart<TDatum extends object>(props: ComposedChartProps<TDatum>) {
  return <CartesianChart {...props} kind="composed" />;
}
