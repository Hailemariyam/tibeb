import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createDataset } from "../data/dataset.js";
import { kpis, lastDays } from "../data/metrics.js";
import { count, money } from "../lib/format.js";
import { NOW, renderAdmin } from "../test-utils.js";

const data = createDataset(NOW);
// Currency formats with a no-break space; the matcher collapses whitespace to plain spaces.
const plain = (text: string) => text.replace(/\s/g, " ");

function headline(label: string) {
  const figures = screen.getByRole("region", { name: "Headline figures" });
  return within(figures).getByText(label).closest("[data-slot=stat-card]") ?? figures;
}

describe("AnalyticsPage", () => {
  it("shows the period's figures and recomputes them for another period", async () => {
    const { user } = renderAdmin("/analytics");
    expect(screen.getByRole("heading", { level: 1, name: "Analytics" })).toBeInTheDocument();
    expect(screen.getByText("Last 30 days")).toBeInTheDocument();
    const month = kpis(data.orders, lastDays(NOW, 30));
    expect(headline("Orders")).toHaveTextContent(count(month.orders));
    expect(headline("Revenue")).toHaveTextContent(plain(money(month.revenue)));

    await user.click(screen.getByRole("radio", { name: "Last 7 days" }));
    expect(screen.getByText("Last 7 days")).toBeInTheDocument();
    const week = kpis(data.orders, lastDays(NOW, 7));
    expect(headline("Orders")).toHaveTextContent(count(week.orders));
    expect(screen.getByText(/compared with/)).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Custom range" })).toHaveTextContent(/Dec 8/);
  });

  it("turns the comparison off, and explains when there is no earlier data", async () => {
    const { user } = renderAdmin("/analytics");
    const compare = screen.getByRole("switch", { name: /Compare/ });
    await user.click(compare);
    expect(screen.queryByText(/compared with/)).not.toBeInTheDocument();
    await user.click(compare);

    await user.click(screen.getByRole("radio", { name: "Last 180 days" }));
    expect(screen.getByText(/nothing earlier to compare with/)).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: /Compare/ })).toBeDisabled();
  });

  it("lists products in an exportable, searchable sales report", async () => {
    const { user } = renderAdmin("/analytics");
    const report = screen.getByRole("table", { name: /Sales by product/ });
    expect(within(report).getAllByRole("row").length).toBeGreaterThan(5);
    expect(within(report).getByRole("columnheader", { name: /Revenue/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    await user.click(screen.getByRole("button", { name: "Export" }));
    expect(screen.getByRole("group", { name: "CSV" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("group", { name: "CSV" })).getByRole("menuitem", {
        name: /All matching rows/,
      }),
    ).toBeInTheDocument();
  });
});
