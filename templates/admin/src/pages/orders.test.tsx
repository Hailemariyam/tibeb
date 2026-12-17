import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderAdmin } from "../test-utils.js";

const table = () => screen.getByRole("table");
const bodyRows = () => within(table()).getAllByRole("row").slice(1);
const firstId = () => within(bodyRows()[0]!).getAllByRole("link")[0]!.textContent;

async function loaded() {
  await waitFor(() => expect(table()).not.toHaveAttribute("aria-busy"));
  return bodyRows();
}

describe("OrdersPage", () => {
  it("loads orders from the server a page at a time", async () => {
    const { user } = renderAdmin("/orders");
    expect(screen.getByRole("heading", { level: 1, name: "Orders" })).toBeInTheDocument();
    expect(await loaded()).toHaveLength(10);
    expect(screen.getByText(/^Page 1 of \d+$/)).toBeInTheDocument();
    const first = firstId();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(firstId()).not.toBe(first));
    expect(screen.getByText(/^Page 2 of \d+$/)).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
    await user.click(screen.getByRole("option", { name: "25" }));
    await waitFor(() => expect(bodyRows()).toHaveLength(25));
    expect(screen.getByText(/^Page 1 of \d+$/)).toBeInTheDocument();
  });

  it("filters by status cards and channel facets through the query", async () => {
    const { user } = renderAdmin("/orders");
    await loaded();
    const filters = screen.getByRole("radiogroup", { name: "Order status" });
    await user.click(within(filters).getByRole("radio", { name: /^Shipped, [\d,]+ orders$/ }));
    expect(await screen.findByRole("table", { name: "Shipped orders" })).toBeInTheDocument();
    for (const row of await loaded()) expect(row).toHaveTextContent("Shipped");

    await user.click(screen.getByRole("radio", { name: /^All orders, [\d,]+$/ }));
    await screen.findByRole("table", { name: "All orders" });
    await loaded();
    // The column header's sort button shares the name; the filter opens a menu.
    await user.click(screen.getByRole("button", { name: "Channel", expanded: false }));
    await user.click(screen.getByRole("menuitemcheckbox", { name: /Wholesale/ }));
    await user.keyboard("{Escape}");
    await waitFor(() => {
      for (const row of bodyRows()) expect(row).toHaveTextContent("Wholesale");
    });
  });

  it("changes the status of chosen orders, asking first before cancelling", async () => {
    const { user } = renderAdmin("/orders");
    const rows = await loaded();
    const [a, b] = [rows[0]!, rows[1]!].map(
      (row) => within(row).getAllByRole("link")[0]!.textContent!,
    );
    await user.click(screen.getByRole("checkbox", { name: `Select ${a!}` }));
    await user.click(screen.getByRole("checkbox", { name: `Select ${b!}` }));
    await user.click(screen.getByRole("button", { name: "Mark as shipped" }));
    await waitFor(() => {
      expect(bodyRows()[0]).toHaveTextContent("Shipped");
      expect(bodyRows()[1]).toHaveTextContent("Shipped");
    });
    expect(screen.getByText("0 of", { exact: false })).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: `Select ${a!}` }));
    await user.click(screen.getByRole("button", { name: "Cancel…" }));
    const dialog = await screen.findByRole("alertdialog", { name: `Cancel ${a!}?` });
    await user.click(within(dialog).getByRole("button", { name: "Cancel order" }));
    await waitFor(() => expect(bodyRows()[0]).toHaveTextContent("Cancelled"));
  });

  it("offers exports, row actions and recovers from an outage", async () => {
    const { user } = renderAdmin("/orders");
    const rows = await loaded();
    const id = within(rows[0]!).getAllByRole("link")[0]!.textContent!;

    await user.click(screen.getByRole("button", { name: "Export" }));
    expect(
      within(screen.getByRole("group", { name: "CSV" })).getByRole("menuitem", {
        name: /^All matching rows \(/,
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem", { name: "This page (10)" })).toHaveLength(2);
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: `Actions for ${id}` }));
    expect(screen.getByRole("menuitem", { name: "View order" })).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "More order actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Simulate an outage" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("didn't respond");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await loaded()).toHaveLength(10);
  });

  it("opens an order from its link", async () => {
    const { user } = renderAdmin("/orders");
    const rows = await loaded();
    const link = within(rows[0]!).getAllByRole("link")[0]!;
    const id = link.textContent!;
    await user.click(link);
    expect(
      await screen.findByRole("heading", { level: 1, name: `Order ${id}` }),
    ).toBeInTheDocument();
  });
});
