"use client";

import { usePrefersReducedMotion } from "@tibeb-ui/hooks";
import { formatPercent } from "@tibeb-ui/utils";
import {
  Cell,
  Label,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
} from "recharts";
import {
  ChartFrame,
  ChartTooltipCard,
  CHART_INK,
  defaultValueFormatter,
  type ChartFrameProps,
  type ChartValueFormatter,
} from "../chart/chart-frame.js";
import { field, resolveSeries, type ChartConfig, type ResolvedSeries } from "../chart/config.js";

export interface DonutChartProps<TDatum extends object> extends ChartFrameProps {
  data: TDatum[];
  /** The field naming each part. Its values are the keys of `config`. */
  category: Extract<keyof TDatum, string>;
  /** The field holding each part's amount. */
  value: Extract<keyof TDatum, string>;
  /** The parts, keyed by category value, in the order to draw them. Six at most reads well. */
  config: ChartConfig;
  /** Header of the category column in the table view. Defaults to "Category". */
  categoryLabel?: string;
  /** Header of the amount column in the table view. Defaults to "Value". */
  valueLabel?: string;
  /** Header of the share column in the table view. Defaults to "Share". */
  shareLabel?: string;
  valueFormatter?: ChartValueFormatter;
  /** "pie" fills the middle; "donut" prints the total there. Defaults to "donut". */
  variant?: "donut" | "pie";
  /** Words under the total in a donut. Defaults to "Total". */
  totalLabel?: string;
  animate?: boolean;
}

interface Part {
  series: ResolvedSeries;
  value: number;
  share: number;
}

function PartTooltip({
  active,
  payload,
  parts,
  formatValue,
  locale,
}: Partial<TooltipContentProps<number, string>> & {
  parts: Part[];
  formatValue: ChartValueFormatter;
  locale?: string;
}) {
  const key = payload?.[0]?.name;
  const part = parts.find((item) => item.series.key === key);
  if (!active || !part) return null;
  return (
    <ChartTooltipCard
      heading={part.series.label}
      items={[
        {
          key: "value",
          label: formatPercent(part.share, { locale }),
          color: part.series.color,
          value: formatValue(part.value),
          shape: "square",
        },
      ]}
    />
  );
}

/**
 * A donut or pie for one whole split into a few parts, read at a glance. The legend lists each
 * part's share. To compare parts with each other, prefer a horizontal BarChart.
 *
 * @example
 * <DonutChart
 *   title="Payments by channel"
 *   data={channels}
 *   category="channel"
 *   value="amount"
 *   config={{ telebirr: { label: "telebirr" }, cbe: { label: "CBE Birr" }, card: { label: "Card" } }}
 * />
 */
export function DonutChart<TDatum extends object>({
  data,
  category,
  value,
  config,
  categoryLabel = "Category",
  valueLabel = "Value",
  shareLabel = "Share",
  valueFormatter,
  variant = "donut",
  totalLabel = "Total",
  animate = true,
  height = 240,
  locale,
  ...frame
}: DonutChartProps<TDatum>) {
  const reducedMotion = usePrefersReducedMotion();
  const formatValue = valueFormatter ?? defaultValueFormatter(locale);
  const series = resolveSeries(config).map((item) => ({ ...item, type: "bar" as const }));
  const amounts = new Map<string, number>();
  for (const datum of data) {
    const amount = field(datum, value);
    if (typeof amount === "number" && amount > 0) {
      const key = String(field(datum, category));
      amounts.set(key, (amounts.get(key) ?? 0) + amount);
    }
  }
  const total = [...amounts.values()].reduce((sum, amount) => sum + amount, 0);
  // Config order, so each part keeps its color and place whatever the data order.
  const parts: Part[] = series.map((item) => {
    const amount = amounts.get(item.key) ?? 0;
    return { series: item, value: amount, share: total > 0 ? amount / total : 0 };
  });
  const drawn = parts.filter((part) => part.value > 0);

  return (
    <ChartFrame
      {...frame}
      height={height}
      locale={locale}
      series={series}
      legend={frame.legend ?? true}
      legendShape={() => "square"}
      legendValue={(item) => {
        const part = parts.find((entry) => entry.series.key === item.key);
        return part ? formatPercent(part.share, { locale }) : null;
      }}
      table={{
        columns: [
          { label: categoryLabel },
          { label: valueLabel, numeric: true },
          { label: shareLabel, numeric: true },
        ],
        rows: [
          ...parts.map((part) => ({
            key: part.series.key,
            cells: [
              part.series.label,
              formatValue(part.value),
              formatPercent(part.share, { locale }),
            ],
          })),
          {
            key: "__total",
            cells: [totalLabel, formatValue(total), formatPercent(total > 0 ? 1 : 0, { locale })],
          },
        ],
      }}
    >
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height }}>
        <RechartsPieChart title={frame.title} accessibilityLayer>
          <Tooltip
            isAnimationActive={false}
            content={(props) => (
              <PartTooltip
                {...(props as TooltipContentProps<number, string>)}
                parts={parts}
                formatValue={formatValue}
                locale={locale}
              />
            )}
          />
          <Pie
            data={drawn.map((part) => ({ key: part.series.key, value: part.value }))}
            dataKey="value"
            nameKey="key"
            innerRadius={variant === "donut" ? "64%" : 0}
            outerRadius="92%"
            startAngle={90}
            endAngle={-270}
            // The 2px surface gap between parts.
            stroke={CHART_INK.surface}
            strokeWidth={2}
            isAnimationActive={animate && !reducedMotion}
          >
            {drawn.map((part) => (
              <Cell key={part.series.key} fill={part.series.color} />
            ))}
            {variant === "donut" ? (
              <Label
                position="center"
                content={({ viewBox }) => {
                  const box = viewBox as { cx?: number; cy?: number } | undefined;
                  if (typeof box?.cx !== "number" || typeof box.cy !== "number") return null;
                  return (
                    <text x={box.cx} y={box.cy} textAnchor="middle">
                      <tspan
                        x={box.cx}
                        dy="-0.2em"
                        fill={CHART_INK.label}
                        fontSize={20}
                        fontWeight={600}
                      >
                        {formatValue(total)}
                      </tspan>
                      <tspan x={box.cx} dy="1.5em" fill={CHART_INK.tick} fontSize={12}>
                        {totalLabel}
                      </tspan>
                    </text>
                  );
                }}
              />
            ) : null}
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/** A pie: a DonutChart with the middle filled. */
export function PieChart<TDatum extends object>(props: Omit<DonutChartProps<TDatum>, "variant">) {
  return <DonutChart {...props} variant="pie" />;
}
