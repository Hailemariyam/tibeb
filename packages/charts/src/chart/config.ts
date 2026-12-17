/** One of the eight categorical chart colors, `--tb-chart-1` … `--tb-chart-8`. */
export type ChartColorSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** A chart color slot, or any CSS color for a series that must match something else. */
export type ChartColor = ChartColorSlot | (string & {});

export interface ChartSeriesConfig {
  /** The series name shown in the legend, tooltip and table view. */
  label: string;
  /**
   * The series color. Defaults to the slot matching the series' position in the config, so a
   * series keeps its color when others are filtered out.
   */
  color?: ChartColor;
  /** ComposedChart only: how to draw the series. Defaults to "bar". */
  type?: "bar" | "line" | "area";
  /**
   * Line series only: a dashed stroke, for a comparison such as the previous period or a target.
   * The legend and tooltip keys are dashed too, so the series isn't told apart by color alone.
   */
  dashed?: boolean;
}

/**
 * Series to plot, keyed by the data field that holds their values. Order matters: it sets the
 * default colors and the order of the legend, tooltip and table columns.
 *
 * @example
 * const config = {
 *   revenue: { label: "Revenue" },
 *   expenses: { label: "Expenses" },
 * } satisfies ChartConfig;
 */
export type ChartConfig = Record<string, ChartSeriesConfig>;

export interface ResolvedSeries {
  key: string;
  label: string;
  color: string;
  type: "bar" | "line" | "area";
  dashed?: boolean;
}

/** The number of categorical colors. Fold further series into "Other" or use small multiples. */
export const CHART_COLOR_COUNT = 8;

/** The CSS value for a chart color: `chartColor(2)` → `"var(--tb-chart-2)"`. */
export function chartColor(color: ChartColor): string {
  return typeof color === "number" ? `var(--tb-chart-${color})` : color;
}

/**
 * Series in config order with their colors. Colors come from the position in the config, never
 * from the data, so they stay put when the data changes.
 */
export function resolveSeries(config: ChartConfig): ResolvedSeries[] {
  return Object.entries(config).map(([key, series], index) => {
    if (series.color === undefined && index >= CHART_COLOR_COUNT) {
      throw new Error(
        `Chart series "${key}" has no color: charts have ${CHART_COLOR_COUNT} distinguishable colors. ` +
          "Fold the smallest series into an “Other” series, or split the chart into small multiples.",
      );
    }
    return {
      key,
      label: series.label,
      color: chartColor(series.color ?? ((index + 1) as ChartColorSlot)),
      type: series.type ?? "bar",
      ...(series.dashed ? { dashed: true } : {}),
    };
  });
}

/** Reads a field from a data row. */
export function field(datum: object, key: string): unknown {
  return (datum as Record<string, unknown>)[key];
}

/** The largest absolute value across the series, used to pick compact axis ticks. */
export function maxValue(data: object[], keys: string[], stacked = false): number {
  let max = 0;
  for (const datum of data) {
    let total = 0;
    for (const key of keys) {
      const value = field(datum, key);
      if (typeof value !== "number" || !Number.isFinite(value)) continue;
      if (stacked) total += Math.abs(value);
      else max = Math.max(max, Math.abs(value));
    }
    max = Math.max(max, total);
  }
  return max;
}

/**
 * Round axis ticks from zero: steps of 1, 2, 2.5 or 5 × 10ⁿ, three to six intervals, with the
 * least headroom above the data. The axis reads 0 / 500 / 1,000 / 1,500, never 0 / 350 / 700.
 */
export function niceTicks(max: number): number[] {
  if (!(max > 0) || !Number.isFinite(max)) return [0, 1];
  const exponent = Math.floor(Math.log10(max));
  let best: { step: number; count: number } | null = null;
  for (let power = exponent - 2; power <= exponent + 1; power++) {
    for (const factor of [1, 2, 2.5, 5]) {
      const step = factor * 10 ** power;
      const count = Math.ceil(max / step - 1e-9);
      if (count < 3 || count > 6) continue;
      const top = count * step;
      const bestTop = best ? best.count * best.step : Infinity;
      if (top < bestTop - 1e-9 || (Math.abs(top - bestTop) < 1e-9 && count < best!.count)) {
        best = { step, count };
      }
    }
  }
  const { step, count } = best ?? { step: max, count: 1 };
  return Array.from({ length: count + 1 }, (_, index) => Number((index * step).toPrecision(12)));
}

/** Whether any plotted value is below zero. */
export function hasNegative(data: object[], keys: string[]): boolean {
  return data.some((datum) =>
    keys.some((key) => {
      const value = field(datum, key);
      return typeof value === "number" && value < 0;
    }),
  );
}
