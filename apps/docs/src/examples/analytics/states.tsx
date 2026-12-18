import { toast } from "@tibeb-ui/feedback";
import { AnalyticsPage, createPeriod } from "@tibeb-ui/pages";
import { Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";
import { useId, useState } from "react";
import { TODAY } from "./kuraz-collections.js";

type State = "loading" | "error";

const metricLabels = ["Collected", "Invoices paid", "Days to get paid", "Overdue invoices"];

export default function AnalyticsStatesExample() {
  const [state, setState] = useState<State>("loading");
  const [period, setPeriod] = useState(() => createPeriod("30d", TODAY));
  const id = useId();

  return (
    <div className="grid w-full gap-6">
      <RadioGroup
        aria-label="State to show"
        value={state}
        onValueChange={(value) => setState(value as State)}
        className="flex flex-wrap gap-x-6 gap-y-2"
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-loading`} value="loading" />
          <Label htmlFor={`${id}-loading`}>Loading</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-error`} value="error" />
          <Label htmlFor={`${id}-error`}>Load error</Label>
        </div>
      </RadioGroup>
      <AnalyticsPage
        title="Collections"
        today={TODAY}
        period={period}
        onPeriodChange={setPeriod}
        // While loading, the figures keep their labels and show placeholders.
        metrics={metricLabels.map((label) => ({ id: label, label, value: null }))}
        loading={state === "loading"}
        error={
          state === "error"
            ? "The report service didn't respond. Your data is safe; try again in a moment."
            : undefined
        }
        onRetry={() => toast("Trying again…")}
        locale="en-US"
      />
    </div>
  );
}
