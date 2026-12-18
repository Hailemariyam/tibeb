import { SegmentedControl } from "@tibeb-ui/ui";
import { LayoutGrid, List, Map as MapIcon } from "lucide-react";
import { useState } from "react";

const periods = [
  { value: "7d", label: "7D", ariaLabel: "Last 7 days" },
  { value: "30d", label: "30D", ariaLabel: "Last 30 days" },
  { value: "90d", label: "90D", ariaLabel: "Last 90 days" },
  { value: "12m", label: "12M", ariaLabel: "Last 12 months" },
];

export default function SegmentedControlBasic() {
  const [period, setPeriod] = useState("30d");
  const [view, setView] = useState("list");

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          aria-label="Period"
          value={period}
          onValueChange={setPeriod}
          options={periods}
        />
        <p className="text-sm text-muted-foreground">
          Showing {periods.find((option) => option.value === period)?.ariaLabel.toLowerCase()}
        </p>
      </div>
      <SegmentedControl
        aria-label="View"
        value={view}
        onValueChange={setView}
        options={[
          {
            value: "list",
            label: (
              <>
                <List aria-hidden="true" />
                List
              </>
            ),
          },
          {
            value: "grid",
            label: (
              <>
                <LayoutGrid aria-hidden="true" />
                Grid
              </>
            ),
          },
          {
            value: "map",
            label: (
              <>
                <MapIcon aria-hidden="true" />
                Map
              </>
            ),
          },
        ]}
      />
    </div>
  );
}
