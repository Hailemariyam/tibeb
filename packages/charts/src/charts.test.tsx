import { formatCurrency } from "@tibeb-ui/utils";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AreaChart,
  BarChart,
  ComposedChart,
  DonutChart,
  LineChart,
  type ChartConfig,
} from "./index.js";

// jsdom has no layout. Give elements a size so the responsive container can measure one.
beforeEach(() => {
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(640);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(280);
});

const months = [
  { month: "Jul", revenue: 182_000, expenses: 141_500 },
  { month: "Aug", revenue: 196_400, expenses: 150_200 },
  { month: "Sep", revenue: 214_900, expenses: 149_800 },
  { month: "Oct", revenue: 238_250, expenses: 162_300 },
];

const config = {
  revenue: { label: "Revenue" },
  expenses: { label: "Expenses" },
} satisfies ChartConfig;

const birr = (value: number) =>
  formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 });

describe("LineChart", () => {
  it("renders a titled figure with a legend, lines in config colors and compact ticks", () => {
    const { container } = render(
      <LineChart
        title="Monthly revenue"
        description="Revenue grew every month this quarter."
        data={months}
        index="month"
        config={config}
        animate={false}
      />,
    );
    const figure = screen.getByRole("figure", { name: "Monthly revenue" });
    expect(
      within(figure).getByRole("heading", { level: 3, name: "Monthly revenue" }),
    ).toBeInTheDocument();
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(
      within(legend)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Revenue", "Expenses"]);
    expect(legend.querySelector("[data-shape]")).toHaveAttribute("data-shape", "line");

    const curves = container.querySelectorAll(".recharts-line-curve");
    expect([...curves].map((curve) => curve.getAttribute("stroke"))).toEqual([
      "var(--tb-chart-1)",
      "var(--tb-chart-2)",
    ]);
    expect(curves[0]).toHaveAttribute("stroke-width", "2");
    expect(screen.getByRole("application")).toHaveTextContent("Monthly revenue");
    // Axis reaching 10,000 or more uses compact ticks.
    expect(container.querySelector(".recharts-yAxis-tick-labels")).toHaveTextContent(/K/);
  });

  it("switches to a table view with formatted values and reference lines", async () => {
    const user = userEvent.setup();
    render(
      <LineChart
        title="Monthly revenue"
        data={months}
        index="month"
        indexLabel="Month"
        config={config}
        valueFormatter={birr}
        referenceLines={[{ value: 200_000, label: "Target" }]}
        animate={false}
      />,
    );
    const toggle = screen.getByRole("button", { name: "Table view" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    const table = screen.getByRole("table", { name: "Monthly revenue" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((th) => th.textContent),
    ).toEqual(["Month", "Revenue", "Expenses"]);
    const rows = within(table).getAllByRole("row");
    expect(within(rows[4]!).getByRole("rowheader")).toHaveTextContent("Oct");
    expect(rows[4]).toHaveTextContent("ETB 238,250");
    expect(screen.getByText("Target: ETB 200,000")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Legend" })).not.toBeInTheDocument();

    await user.click(toggle);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("shows a tooltip from the keyboard with every series at that point", async () => {
    const user = userEvent.setup();
    render(
      <LineChart
        title="Monthly revenue"
        data={months}
        index="month"
        config={config}
        valueFormatter={birr}
        animate={false}
      />,
    );
    await user.tab();
    await user.tab();
    expect(screen.getByRole("application")).toHaveFocus();
    const card = () => document.querySelector("[data-slot=chart-tooltip]");
    // Arrow keys move the active point along the category axis.
    await user.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(card()).toHaveTextContent(/^AugRevenueETB\s196,400ExpensesETB\s150,200$/),
    );
    await user.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(card()).toHaveTextContent(/^JulRevenueETB\s182,000ExpensesETB\s141,500$/),
    );
  });

  it("keeps actions beside the title and shows the footer in both views", async () => {
    const user = userEvent.setup();
    render(
      <LineChart
        title="Monthly revenue"
        data={months}
        index="month"
        config={config}
        actions={<button type="button">Export</button>}
        footer="Up 31% since July."
        animate={false}
      />,
    );
    const figure = screen.getByRole("figure", { name: "Monthly revenue" });
    const actions = figure.querySelector("[data-slot=chart-actions]");
    expect(actions?.parentElement).toHaveAttribute("data-slot", "chart-header");
    expect(within(actions as HTMLElement).getByRole("button", { name: "Export" })).toBeVisible();
    expect(figure.querySelector("[data-slot=chart-footer]")).toHaveTextContent(
      "Up 31% since July.",
    );

    await user.click(screen.getByRole("button", { name: "Table view" }));
    expect(screen.getByRole("button", { name: "Table view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(figure.querySelector("[data-slot=chart-footer]")).toHaveTextContent(
      "Up 31% since July.",
    );
  });

  it("adds a total to the tooltip of a stacked chart", async () => {
    const user = userEvent.setup();
    render(
      <AreaChart
        title="Monthly revenue"
        data={months}
        index="month"
        config={config}
        stacked
        valueFormatter={birr}
        animate={false}
      />,
    );
    await user.tab();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    const total = () => document.querySelector("[data-slot=chart-tooltip-total]");
    await waitFor(() => expect(total()).toHaveTextContent(/^TotalETB\s346,600$/));
  });

  it("names a single series in the title and draws no legend", () => {
    render(
      <AreaChart
        title="Active customers"
        data={months}
        index="month"
        config={{ revenue: { label: "Customers" } }}
        animate={false}
      />,
    );
    expect(screen.queryByRole("list", { name: "Legend" })).not.toBeInTheDocument();
  });
});

describe("BarChart", () => {
  const branches = [
    { branch: "Bole", deposits: 4_820 },
    { branch: "Piassa", deposits: 3_150 },
    { branch: "Merkato", deposits: 5_960 },
  ];

  it("draws thin bars with value labels at their ends", () => {
    const { container } = render(
      <BarChart
        title="New deposit accounts by branch"
        data={branches}
        index="branch"
        config={{ deposits: { label: "Accounts" } }}
        orientation="horizontal"
        valueLabels
        animate={false}
      />,
    );
    const bars = container.querySelectorAll(".recharts-bar-rectangle path");
    expect(bars).toHaveLength(3);
    expect(bars[0]).toHaveAttribute("fill", "var(--tb-chart-1)");
    expect(container.querySelector(".recharts-label-list")).toHaveTextContent("5,960");
    expect(container.querySelector(".recharts-yAxis-tick-labels")).toHaveTextContent("Merkato");
  });

  it("keeps each series' color when another is removed", () => {
    const regions = {
      addis: { label: "Addis Ababa" },
      oromia: { label: "Oromia" },
      amhara: { label: "Amhara" },
    } satisfies ChartConfig;
    const data = [{ quarter: "Q1", addis: 12, oromia: 9, amhara: 7 }];
    const { container, rerender } = render(
      <BarChart title="Orders" data={data} index="quarter" config={regions} animate={false} />,
    );
    const fills = () =>
      [...container.querySelectorAll(".recharts-bar-rectangle path")].map((bar) =>
        bar.getAttribute("fill"),
      );
    expect(fills()).toEqual(["var(--tb-chart-1)", "var(--tb-chart-2)", "var(--tb-chart-3)"]);

    const { oromia: _oromia, ...withoutOromia } = regions;
    rerender(
      <BarChart
        title="Orders"
        data={data}
        index="quarter"
        config={{ ...withoutOromia, amhara: { ...regions.amhara, color: 3 } }}
        animate={false}
      />,
    );
    expect(fills()).toEqual(["var(--tb-chart-1)", "var(--tb-chart-3)"]);
  });

  it("separates stacked segments with a surface gap", () => {
    const { container } = render(
      <BarChart
        title="Payments"
        data={months}
        index="month"
        config={config}
        stacked
        animate={false}
      />,
    );
    const segment = container.querySelector(".recharts-bar-rectangle path");
    expect(segment).toHaveAttribute("stroke", "var(--tb-surface)");
    expect(segment).toHaveAttribute("stroke-width", "2");
  });
});

describe("ComposedChart", () => {
  it("draws bars and lines on one value axis", () => {
    const { container } = render(
      <ComposedChart
        title="Revenue against expenses"
        data={months}
        index="month"
        config={{
          revenue: { label: "Revenue", type: "bar" },
          expenses: { label: "Expenses", type: "line" },
        }}
        animate={false}
      />,
    );
    expect(container.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(4);
    expect(container.querySelectorAll(".recharts-line-curve")).toHaveLength(1);
    expect(container.querySelectorAll(".recharts-yAxis")).toHaveLength(1);
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(
      [...legend.querySelectorAll("[data-shape]")].map((key) => key.getAttribute("data-shape")),
    ).toEqual(["square", "line"]);
  });

  it("dashes a comparison line and its legend key", () => {
    const { container } = render(
      <ComposedChart
        title="Revenue against last year"
        data={months}
        index="month"
        config={{
          revenue: { label: "This year", type: "area" },
          expenses: { label: "Last year", type: "line", dashed: true },
        }}
        animate={false}
      />,
    );
    expect(container.querySelector(".recharts-line-curve")).toHaveAttribute(
      "stroke-dasharray",
      "6 4",
    );
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(
      [...legend.querySelectorAll("[data-shape]")].map((key) => key.getAttribute("data-shape")),
    ).toEqual(["square", "dashed"]);
  });
});

describe("DonutChart", () => {
  const channels = [
    { channel: "card", amount: 12_500 },
    { channel: "telebirr", amount: 30_000 },
    { channel: "cbe", amount: 7_500 },
  ];
  const channelConfig = {
    telebirr: { label: "telebirr" },
    cbe: { label: "CBE Birr" },
    card: { label: "Card" },
    cash: { label: "Cash" },
  } satisfies ChartConfig;

  it("lists shares in config order and prints the total", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DonutChart
        title="Payments by channel"
        data={channels}
        category="channel"
        value="amount"
        config={channelConfig}
        valueFormatter={birr}
        animate={false}
      />,
    );
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(
      within(legend)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["telebirr60%", "CBE Birr15%", "Card25%", "Cash0%"]);
    const sectors = container.querySelectorAll(".recharts-pie-sector path");
    expect([...sectors].map((sector) => sector.getAttribute("fill"))).toEqual([
      "var(--tb-chart-1)",
      "var(--tb-chart-2)",
      "var(--tb-chart-3)",
    ]);
    expect(container.querySelector(".recharts-pie")).toHaveTextContent("ETB 50,000Total");

    await user.click(screen.getByRole("button", { name: "Table view" }));
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows.map((row) => row.textContent?.replaceAll("\u00a0", " "))).toEqual([
      "CategoryValueShare",
      "telebirrETB 30,00060%",
      "CBE BirrETB 7,50015%",
      "CardETB 12,50025%",
      "CashETB 00%",
      "TotalETB 50,000100%",
    ]);
  });
});
