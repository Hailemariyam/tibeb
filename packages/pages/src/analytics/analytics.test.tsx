import { toast } from "@tibeb-ui/feedback";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnalyticsPage } from "./analytics-page.js";
import { BreakdownList, MetricGrid, type AnalyticsMetric } from "./analytics-sections.js";
import { PeriodFilter } from "./period-filter.js";
import {
  comparisonRange,
  createPeriod,
  daysInRange,
  isoDate,
  lastDays,
  lastMonths,
  type AnalyticsPeriod,
} from "./period.js";

const today = new Date(2026, 11, 16);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("analytics periods", () => {
  it("counts back from today and finds the comparison range", () => {
    const month = lastDays(today, 30);
    expect(isoDate(month.from)).toBe("2026-11-17");
    expect(isoDate(month.to)).toBe("2026-12-16");
    expect(daysInRange(month)).toBe(30);

    const previous = comparisonRange({ range: month, comparison: "previous" });
    expect(previous && [isoDate(previous.from), isoDate(previous.to)]).toEqual([
      "2026-10-18",
      "2026-11-16",
    ]);
    const lastYear = comparisonRange({ range: month, comparison: "year" });
    expect(lastYear && [isoDate(lastYear.from), isoDate(lastYear.to)]).toEqual([
      "2025-11-17",
      "2025-12-16",
    ]);
    expect(comparisonRange({ range: month, comparison: "none" })).toBeNull();

    const year = lastMonths(today, 12);
    expect(isoDate(year.from)).toBe("2025-12-17");
    expect(daysInRange(year)).toBe(365);
  });

  it("builds a period from a preset and falls back to the first one", () => {
    expect(createPeriod("90d", today).preset).toBe("90d");
    expect(daysInRange(createPeriod("90d", today).range)).toBe(90);
    expect(createPeriod("unknown", today).preset).toBe("7d");
    expect(createPeriod("30d", today, "year").comparison).toBe("year");
  });
});

describe("PeriodFilter", () => {
  it("reports a preset or a comparison change as a whole period", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(period: AnalyticsPeriod) => void>();
    render(<PeriodFilter today={today} onValueChange={onValueChange} />);

    expect(screen.getByRole("radio", { name: "Last 30 days" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Last 7 days" }));
    const week = onValueChange.mock.lastCall![0];
    expect(week.preset).toBe("7d");
    expect([isoDate(week.range.from), isoDate(week.range.to)]).toEqual([
      "2026-12-10",
      "2026-12-16",
    ]);
    expect(week.comparison).toBe("previous");

    await user.click(screen.getByRole("combobox", { name: "Compare with" }));
    await user.click(await screen.findByRole("option", { name: "Same period last year" }));
    expect(onValueChange.mock.lastCall![0]).toMatchObject({ preset: "7d", comparison: "year" });
  });
});

describe("PeriodFilter custom range", () => {
  it("picks any range in the calendar and checks no preset", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(period: AnalyticsPeriod) => void>();
    render(<PeriodFilter today={today} onValueChange={onValueChange} />);

    await user.click(screen.getByRole("combobox", { name: "Custom range" }));
    // Two months show, and a month's grid repeats the neighbors' days: take the last. The real
    // current date's label starts with "Today, ", so a test run on that date still finds it.
    const day = (date: string) =>
      screen.getAllByRole("button", { name: new RegExp(`^(?:Today, )?${date}`) }).at(-1)!;
    await user.click(day("Tuesday, December 1, 2026"));
    await user.click(day("Thursday, December 10, 2026"));
    const custom = onValueChange.mock.lastCall![0];
    expect(custom.preset).toBe("custom");
    expect([isoDate(custom.range.from), isoDate(custom.range.to)]).toEqual([
      "2026-12-01",
      "2026-12-10",
    ]);
    expect(screen.queryByRole("radio", { checked: true })).not.toBeInTheDocument();
    // Days after today can't be picked.
    await user.click(screen.getByRole("combobox", { name: "Custom range" }));
    expect(day("Friday, December 18, 2026")).toBeDisabled();
  });
});

const metrics: AnalyticsMetric[] = [
  { id: "signups", label: "Signups", value: 1_200, previous: 1_000 },
  {
    id: "churn",
    label: "Churn rate",
    value: 0.021,
    previous: 0.025,
    format: (value) => `${(value * 100).toFixed(1)}%`,
    change: "absolute",
    formatChange: (difference) =>
      `${difference > 0 ? "+" : "-"}${Math.abs(difference * 100).toFixed(1)} pts`,
    goodDirection: "down",
  },
  { id: "nps", label: "Satisfaction", value: null, previous: 40 },
];

describe("MetricGrid", () => {
  it("works out each change from the two figures", () => {
    render(
      <MetricGrid
        aria-label="Key figures"
        metrics={metrics}
        comparisonLabel="vs previous period"
        locale="en-US"
      />,
    );
    const signups = screen.getByRole("group", { name: "Signups" });
    expect(signups).toHaveTextContent("1,200");
    expect(signups).toHaveTextContent("+20%vs previous period");

    const churn = screen.getByRole("group", { name: "Churn rate" });
    expect(churn).toHaveTextContent("2.1%");
    expect(churn).toHaveTextContent("-0.4 pts");
    expect(churn.querySelector("[data-verdict]")).toHaveAttribute("data-verdict", "good");

    const satisfaction = screen.getByRole("group", { name: "Satisfaction" });
    expect(satisfaction).toHaveTextContent("No data");
    expect(satisfaction.querySelector("[data-verdict]")).toBeNull();
  });
});

function Analytics({ onExport }: { onExport: (period: AnalyticsPeriod) => Promise<string> }) {
  const [period, setPeriod] = useState(() => createPeriod("30d", today));
  const [updating, setUpdating] = useState(false);
  return (
    <AnalyticsPage
      title="Product analytics"
      today={today}
      period={period}
      onPeriodChange={(next) => {
        setPeriod(next);
        setUpdating(true);
      }}
      updating={updating}
      metrics={metrics}
      insights={[{ id: "a", title: "Signups rose 20%", tone: "positive" }]}
      exportActions={[
        { id: "csv", label: "Download CSV", onExport },
        {
          id: "pdf",
          label: "Email PDF report",
          onExport: () => Promise.reject(new Error("No mail server")),
        },
      ]}
      locale="en-US"
    >
      <p>Charts go here</p>
    </AnalyticsPage>
  );
}

describe("AnalyticsPage", () => {
  it("shows the period, the figures against the comparison, and what stands out", async () => {
    const user = userEvent.setup();
    render(<Analytics onExport={() => Promise.resolve("")} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Product analytics" }),
    ).toBeInTheDocument();
    const status = screen.getByText(/compared with/).closest("[role=status]");
    expect(status).toHaveTextContent("Nov 17 – Dec 16, 2026, compared with Oct 18 – Nov 16, 2026");
    const figures = screen.getByRole("region", { name: "Key figures" });
    expect(within(figures).getByRole("group", { name: "Signups" })).toHaveTextContent(
      "+20%vs previous period",
    );
    expect(screen.getByRole("region", { name: "Highlights" })).toHaveTextContent(
      "Signups rose 20%",
    );
    expect(screen.getByText("Charts go here")).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: "Compare with" }));
    await user.click(await screen.findByRole("option", { name: "No comparison" }));
    expect(status).toHaveTextContent(/^Nov 17 – Dec 16, 2026/);
    expect(status).toHaveTextContent("Updating…");
    expect(screen.getByRole("group", { name: "Signups" })).not.toHaveTextContent("+20%");
    expect(screen.getByText("Charts go here").parentElement).toHaveAttribute("aria-busy", "true");
  });

  it("runs an export for the period and reports the result", async () => {
    const user = userEvent.setup();
    const success = vi.spyOn(toast, "success");
    const failure = vi.spyOn(toast, "error");
    const onExport = vi.fn(() => Promise.resolve("The CSV is downloading."));
    render(<Analytics onExport={onExport} />);

    await user.click(screen.getByRole("button", { name: "Export" }));
    await user.click(await screen.findByRole("menuitem", { name: "Download CSV" }));
    await waitFor(() => expect(success).toHaveBeenCalledWith("The CSV is downloading."));
    expect(onExport).toHaveBeenCalledWith(expect.objectContaining({ preset: "30d" }));

    await user.click(screen.getByRole("button", { name: "Export" }));
    await user.click(await screen.findByRole("menuitem", { name: "Email PDF report" }));
    await waitFor(() => expect(failure).toHaveBeenCalledWith("No mail server"));
  });

  it("shows placeholders while loading and an error with a retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(
      <AnalyticsPage title="Sales" today={today} metrics={metrics} loading>
        <p>Charts go here</p>
      </AnalyticsPage>,
    );
    expect(screen.getByText("Loading figures…")).toBeInTheDocument();
    expect(screen.queryByText("Charts go here")).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Signups" })).toHaveAttribute("aria-busy", "true");

    rerender(
      <AnalyticsPage title="Sales" today={today} metrics={metrics} error onRetry={onRetry}>
        <p>Charts go here</p>
      </AnalyticsPage>,
    );
    expect(screen.getByText("The figures couldn't be loaded.")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Key figures" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
    // The period stays available, so another period can be tried.
    expect(screen.getByRole("radiogroup", { name: "Period" })).toBeInTheDocument();
  });
});

describe("BreakdownList", () => {
  it("lists values with their share and change, and shows the rest on request", async () => {
    const user = userEvent.setup();
    render(
      <BreakdownList
        title="Signups by city"
        items={[
          { label: "Addis Ababa", value: 500, previous: 400, href: "/cities/addis-ababa" },
          { label: "Hawassa", value: 300, previous: 300 },
          { label: "Bahir Dar", value: 150 },
          { label: "Adama", value: 50 },
        ]}
        limit={3}
        locale="en-US"
      />,
    );
    const region = screen.getByRole("region", { name: "Signups by city" });
    const rows = within(region).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent("Addis Ababa");
    expect(rows[0]).toHaveTextContent("50% of the total");
    expect(rows[0]).toHaveTextContent("+25%");
    expect(within(rows[0]!).getByRole("link", { name: "Addis Ababa" })).toHaveAttribute(
      "href",
      "/cities/addis-ababa",
    );

    const more = within(region).getByRole("button", { name: "Show all 4" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);
    expect(within(region).getAllByRole("listitem")).toHaveLength(4);
    expect(more).toHaveAccessibleName("Show fewer");
  });

  it("says when the period has nothing to list", () => {
    render(<BreakdownList title="Signups by city" items={[]} />);
    expect(screen.getByText("Nothing in this period.")).toBeInTheDocument();
  });
});
