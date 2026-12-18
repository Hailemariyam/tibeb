"use client";

import { DateRangePicker, type DateRangePickerProps, type DateRangeValue } from "@tibeb-ui/forms";
import { useControllableState } from "@tibeb-ui/hooks";
import {
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useState, type ComponentProps } from "react";
import {
  createPeriod,
  defaultPeriodPresets,
  startOfDay,
  type AnalyticsPeriod,
  type ComparisonMode,
  type PeriodPreset,
} from "./period.js";

export interface PeriodFilterLabels {
  /** Names the preset buttons. */
  period: string;
  customRange: string;
  compareWith: string;
  comparisons: Record<ComparisonMode, string>;
}

export const defaultPeriodFilterLabels: PeriodFilterLabels = {
  period: "Period",
  customRange: "Custom range",
  compareWith: "Compare with",
  comparisons: {
    previous: "Previous period",
    year: "Same period last year",
    none: "No comparison",
  },
};

export interface PeriodFilterProps extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> {
  value?: AnalyticsPeriod;
  /** The first period when uncontrolled. Defaults to the second preset (30 days). */
  defaultValue?: AnalyticsPeriod;
  onValueChange?: (period: AnalyticsPeriod) => void;
  presets?: readonly PeriodPreset[];
  /** The last day presets reach, and the latest day that can be picked. Defaults to today. */
  today?: Date;
  /** The earliest day that can be picked, such as when your data starts. */
  minDate?: Date;
  /** What the period can be compared with, in order. An empty list hides the choice. */
  comparisons?: readonly ComparisonMode[];
  /** Options for the calendar, such as a `locale` from `react-day-picker/locale`. */
  datePickerProps?: Omit<
    DateRangePickerProps,
    "value" | "defaultValue" | "onValueChange" | "minDate" | "maxDate"
  >;
  labels?: Partial<PeriodFilterLabels>;
}

/**
 * Picks the period for analytics: preset buttons ("7D", "30D"), a calendar for any range, and
 * what to compare the figures with. Each change gives the whole period, ready to send to your
 * data source.
 */
export function PeriodFilter({
  value: valueProp,
  defaultValue,
  onValueChange,
  presets = defaultPeriodPresets,
  today: todayProp,
  minDate,
  comparisons = ["previous", "year", "none"],
  datePickerProps,
  labels: labelsProp,
  className,
  ...props
}: PeriodFilterProps) {
  const labels = { ...defaultPeriodFilterLabels, ...labelsProp };
  const [fallbackToday] = useState(() => startOfDay(new Date()));
  const today = todayProp ? startOfDay(todayProp) : fallbackToday;
  const [period, setPeriod] = useControllableState<AnalyticsPeriod>({
    value: valueProp,
    defaultValue:
      defaultValue ??
      createPeriod(presets[1]?.value ?? presets[0]?.value ?? "", today, undefined, presets),
    onChange: onValueChange,
  });

  return (
    <div
      data-slot="period-filter"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {presets.length > 0 ? (
        <SegmentedControl
          aria-label={labels.period}
          // A custom range checks none of the presets.
          value={period.preset}
          onValueChange={(preset) =>
            setPeriod(createPeriod(preset, today, period.comparison, presets))
          }
          options={presets.map((preset) => ({
            value: preset.value,
            label: preset.label,
            ...(preset.ariaLabel ? { ariaLabel: preset.ariaLabel } : {}),
          }))}
        />
      ) : null}
      <DateRangePicker
        aria-label={labels.customRange}
        className="w-auto min-w-56"
        {...datePickerProps}
        value={period.range}
        onValueChange={(range: DateRangeValue | null) => {
          if (!range) return;
          setPeriod({
            preset: "custom",
            range: { from: startOfDay(range.from), to: startOfDay(range.to) },
            comparison: period.comparison,
          });
        }}
        {...(minDate ? { minDate: startOfDay(minDate) } : {})}
        maxDate={today}
      />
      {comparisons.length > 0 ? (
        <Select
          value={period.comparison}
          onValueChange={(comparison) =>
            setPeriod({ ...period, comparison: comparison as ComparisonMode })
          }
        >
          <SelectTrigger aria-label={labels.compareWith} className="w-auto min-w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {comparisons.map((mode) => (
              <SelectItem key={mode} value={mode}>
                {labels.comparisons[mode]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
    </div>
  );
}
