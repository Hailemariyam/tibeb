import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createDataset } from "../data/dataset.js";
import { NOW, renderAdmin } from "../test-utils.js";

const table = () => screen.getByRole("table", { name: "Customers" });
const bodyRows = () => within(table()).getAllByRole("row").slice(1);

describe("CustomersPage", () => {
  it("filters by segment card and searches the table", async () => {
    const { user } = renderAdmin("/customers");
    expect(screen.getByRole("heading", { level: 1, name: "Customers" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "All customers" })).toBeInTheDocument();

    const vip = screen.getByRole("button", { name: /^VIP/ });
    expect(vip).toHaveAttribute("aria-pressed", "false");
    await user.click(vip);
    expect(vip).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { level: 2, name: "VIP customers" })).toBeInTheDocument();
    for (const row of bodyRows()) expect(row).toHaveTextContent("VIP");

    await user.click(screen.getByRole("button", { name: "Show everyone" }));
    const first = bodyRows()[0]!;
    const name = within(first).getAllByRole("button")[0]!.textContent!;
    await user.type(screen.getByRole("searchbox", { name: "Search" }), name);
    await waitFor(() => expect(bodyRows()[0]).toHaveTextContent(name));
    for (const row of bodyRows()) expect(row).toHaveTextContent(name);
  });

  it("validates and adds a customer from the drawer", async () => {
    const { user } = renderAdmin("/customers");
    const add = screen.getByRole("button", { name: "Add customer" });
    await user.click(add);
    const drawer = await screen.findByRole("dialog", { name: "Add a customer" });

    await user.click(within(drawer).getByRole("button", { name: "Add customer" }));
    // Errors show in a summary and under each field, read with the field.
    expect(await within(drawer).findByRole("alert")).toHaveTextContent("There is a problem");
    expect(within(drawer).getByRole("textbox", { name: /Full name/ })).toHaveAccessibleDescription(
      /Enter the customer's full name/,
    );
    const email = within(drawer).getByRole("textbox", { name: /Email/ });
    expect(email).toHaveAttribute("aria-invalid", "true");

    await user.type(within(drawer).getByRole("textbox", { name: /Full name/ }), "Saba Wolde");
    await user.type(email, "saba.wolde@example.com");
    await user.click(within(drawer).getByRole("button", { name: "Add customer" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Add a customer" })).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(add).toHaveFocus());
    await user.type(screen.getByRole("searchbox", { name: "Search" }), "Saba Wolde");
    await waitFor(() => expect(bodyRows()).toHaveLength(1));
    expect(bodyRows()[0]).toHaveTextContent("saba.wolde@example.com");
  });

  it("refuses an email that another customer already uses", async () => {
    const { user } = renderAdmin("/customers?new");
    const drawer = await screen.findByRole("dialog", { name: "Add a customer" });
    const address = createDataset(NOW).customers[0]!.email.toUpperCase();

    await user.type(within(drawer).getByRole("textbox", { name: /Full name/ }), "Copy Cat");
    await user.type(within(drawer).getByRole("textbox", { name: /Email/ }), address);
    await user.click(within(drawer).getByRole("button", { name: "Add customer" }));
    await waitFor(() =>
      expect(within(drawer).getByRole("textbox", { name: /Email/ })).toHaveAccessibleDescription(
        /Another customer already uses this email/,
      ),
    );
  });

  it("deletes a customer after confirmation", async () => {
    const { user } = renderAdmin("/customers");
    const row = bodyRows()[0]!;
    const name = within(row).getAllByRole("button")[0]!.textContent!;
    await user.click(within(row).getByRole("button", { name: `Actions for ${name}` }));
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }));

    const dialog = await screen.findByRole("alertdialog", { name: `Delete ${name}?` });
    await user.click(within(dialog).getByRole("button", { name: "Delete customer" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(within(table()).queryByRole("button", { name })).not.toBeInTheDocument();
  });

  it("shows customers as cards", async () => {
    const { user } = renderAdmin("/customers");
    await user.click(screen.getByRole("radio", { name: /Cards/ }));
    expect(screen.queryByRole("table", { name: "Customers" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("group", { name: /./ }).length).toBeGreaterThan(0);
    expect(screen.getByText("Showing 12 of 240")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show 12 more" }));
    expect(screen.getByText("Showing 24 of 240")).toBeInTheDocument();
  });
});
