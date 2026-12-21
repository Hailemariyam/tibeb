import { DateRangePicker, type DateRangeValue } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import {
  differenceInCalendarDays,
  endOfMonth,
  startOfMonth,
  startOfToday,
  subDays,
  subMonths,
} from "date-fns";
import { useState } from "react";

function describe(period: DateRangeValue) {
  const days = differenceInCalendarDays(period.to, period.from) + 1;
  return `${days} ${days === 1 ? "day" : "days"} of mobile money and card settlements.`;
}

export default function DateRangePresets() {
  const today = startOfToday();
  const lastMonth = subMonths(today, 1);
  const presets = [
    { label: "Today", value: { from: today, to: today } },
    { label: "Last 7 days", value: { from: subDays(today, 6), to: today } },
    { label: "Last 30 days", value: { from: subDays(today, 29), to: today } },
    { label: "This month", value: { from: startOfMonth(today), to: today } },
    { label: "Last month", value: { from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) } },
  ];
  const [period, setPeriod] = useState<DateRangeValue | null>(presets[1]?.value ?? null);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Settlement report period</FieldLabel>
      <DateRangePicker value={period} onValueChange={setPeriod} maxDate={today} presets={presets} />
      <FieldDescription>
        {period ? describe(period) : "Choose the days to include."}
      </FieldDescription>
    </Field>
  );
}
