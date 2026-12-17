import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderAdmin } from "../test-utils.js";

const column = (name: string) => screen.getByRole("list", { name: new RegExp(`^${name},`) });

describe("FulfillmentPage", () => {
  it("shows paid orders by stage with a summary", async () => {
    renderAdmin("/fulfillment");
    expect(await screen.findByRole("list", { name: /^To pick,/ })).toBeInTheDocument();
    for (const name of ["Packing", "Shipped", "Delivered"]) {
      expect(column(name)).toBeInTheDocument();
    }
    const summary = screen.getByRole("region", { name: "Fulfillment summary" });
    expect(within(summary).getByText("Time to ship")).toBeInTheDocument();
  });

  it("moves a card to the next stage from its menu and updates the order", async () => {
    const { user } = renderAdmin("/fulfillment");
    const toPick = await screen.findByRole("list", { name: /^To pick,/ });
    const card = within(toPick).getAllByRole("listitem")[0]!;
    const id = within(card).getAllByRole("link")[0]!.textContent!;

    await user.click(within(card).getByRole("button", { name: `Move ${id}` }));
    await user.click(screen.getByRole("menuitem", { name: "Packing" }));
    await waitFor(() => expect(column("Packing")).toHaveTextContent(id));
    expect(column("To pick")).not.toHaveTextContent(id);

    // The order itself changed: its page shows the new status.
    await user.click(within(column("Packing")).getByRole("link", { name: id }));
    expect(await screen.findByRole("button", { name: "Mark as shipped" })).toBeInTheDocument();
  });
});
