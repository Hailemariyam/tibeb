import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createDataset } from "../data/dataset.js";
import { money } from "../lib/format.js";
import { NOW, renderAdmin } from "../test-utils.js";

const data = createDataset(NOW);
const paid = data.orders.find((order) => order.status === "paid" && order.lines.length > 1)!;
const delivered = data.orders.find((order) => order.status === "delivered")!;

describe("OrderDetailPage", () => {
  it("shows the items, totals, customer and history", async () => {
    renderAdmin(`/orders/${paid.id}`);
    // The loading state shows the same title; wait for the loaded content.
    const heading = await screen.findByRole("heading", { name: "Items" });
    expect(screen.getByRole("heading", { level: 1, name: `Order ${paid.id}` })).toBeInTheDocument();
    const items = heading.closest("[data-slot=card]")!;
    for (const line of paid.lines) expect(items).toHaveTextContent(line.name);
    // Raw text: currency formatting uses a no-break space.
    expect(items.textContent).toContain(money(paid.total));
    expect(screen.getByRole("link", { name: paid.customerEmail })).toHaveAttribute(
      "href",
      `mailto:${paid.customerEmail}`,
    );
    expect(screen.getByRole("list", { name: `History of ${paid.id}` })).toHaveTextContent(
      `Placed through ${paid.channel}`,
    );
    expect(
      screen.getByRole("navigation", { name: `Fulfillment of ${paid.id}` }),
    ).toBeInTheDocument();
  });

  it("moves the order to its next step", async () => {
    const { user } = renderAdmin(`/orders/${paid.id}`);
    await user.click(await screen.findByRole("button", { name: "Start packing" }));
    expect(await screen.findByRole("button", { name: "Mark as shipped" })).toBeInTheDocument();
    expect(screen.getAllByText("Packing").length).toBeGreaterThan(0);
  });

  it("refunds with a checked amount and a reason", async () => {
    const { user } = renderAdmin(`/orders/${delivered.id}`);
    await user.click(await screen.findByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: "Refund…" }));
    const dialog = await screen.findByRole("dialog", { name: `Refund ${delivered.id}` });
    const amount = within(dialog).getByRole("spinbutton", { name: /Amount/ });
    expect(amount).toHaveValue(delivered.total);

    await user.clear(amount);
    await user.type(amount, String(delivered.total + 500));
    await user.click(within(dialog).getByRole("button", { name: "Refund" }));
    expect(within(dialog).getByText(/can't be more than the order total/)).toBeInTheDocument();
    expect(amount).toHaveAttribute("aria-invalid", "true");

    await user.clear(amount);
    await user.type(amount, "1000");
    await user.click(within(dialog).getByRole("button", { name: "Refund" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole("button", { name: "More" })).toHaveFocus());
    expect(await screen.findByText("This order was refunded")).toBeInTheDocument();
    expect(
      screen.getAllByText(/Refunded ETB.+1,000: The customer changed their mind/).length,
    ).toBeGreaterThan(0);
  });

  it("says so when the order does not exist", async () => {
    renderAdmin("/orders/AA-1");
    expect(await screen.findByText("There is no order AA-1")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to orders" })).toBeInTheDocument();
  });
});
