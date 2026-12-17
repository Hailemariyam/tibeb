import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderAdmin } from "../test-utils.js";

const latestOrders = () =>
  screen.getByRole("heading", { name: "Latest orders" }).closest<HTMLElement>("[data-slot=card]")!;

describe("OverviewPage", () => {
  it("greets the owner and shows the period's key figures", () => {
    renderAdmin("/");
    expect(
      screen.getByRole("heading", { level: 2, name: "Welcome back, Selamawit" }),
    ).toBeInTheDocument();
    const figures = screen.getByRole("region", { name: "Key figures" });
    for (const label of ["Revenue", "Orders", "Average order", "Customers"]) {
      expect(within(figures).getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { name: "Best sellers" })).toBeInTheDocument();
    expect(within(latestOrders()).getAllByRole("link", { name: /^AA-\d+$/ })).toHaveLength(6);
  });

  it("changes the period", async () => {
    const { user } = renderAdmin("/");
    expect(
      screen.getByText(/in the last 30 days, compared with the 30 days before/),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Last 90 days" }));
    expect(
      screen.getByText(/in the last 90 days, compared with the 90 days before/),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Last 90 days" })).toBeChecked();
  });

  it("opens the order behind a latest-order link", async () => {
    const { user } = renderAdmin("/");
    const [first] = within(latestOrders()).getAllByRole("link", { name: /^AA-\d+$/ });
    const id = first!.textContent;
    await user.click(first!);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(`Order ${id}`);
  });
});
