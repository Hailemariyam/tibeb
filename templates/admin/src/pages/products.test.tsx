import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderAdmin } from "../test-utils.js";

const catalog = () => screen.getByRole("list", { name: /products?\b/ });
const cards = () => within(catalog()).getAllByRole("article");
const cardNames = () =>
  cards().map((card) => within(card).getByRole("heading", { level: 3 }).textContent);

describe("ProductsPage", () => {
  it("filters the grid by collection and sorts it", async () => {
    const { user } = renderAdmin("/products");
    expect(screen.getByRole("heading", { level: 1, name: "Products" })).toBeInTheDocument();
    const collections = screen.getByRole("radiogroup", { name: "Collection" });
    await user.click(within(collections).getByRole("radio", { name: /Jewelry/ }));
    expect(cards()).toHaveLength(5);
    for (const card of cards()) expect(card).toHaveTextContent("Jewelry");

    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    await user.click(await screen.findByRole("option", { name: "Price, high to low" }));
    expect(cardNames()[0]).toBe("Lalibela Cross Pendant, 18k");
    expect(cardNames().at(-1)).toBe("Amber Bead Necklace");
    expect(within(cards()[0]!).getByText(/Rated \d\.\d out of 5/)).toBeInTheDocument();
  });

  it("shows only products that need restocking from the alert", async () => {
    const { user } = renderAdmin("/products");
    const alert = screen.getByText(/needs? restocking/).closest("[data-slot=alert]")!;
    await user.click(within(alert as HTMLElement).getByRole("button", { name: "Show them" }));
    expect(screen.getByRole("combobox", { name: "Stock level" })).toHaveTextContent(
      "Needs restocking",
    );
    for (const card of cards()) expect(card).toHaveTextContent(/low stock|Out of stock/);
  });

  it("validates a new product and adds it to the catalog as a draft", async () => {
    const { user } = renderAdmin("/products");
    await user.click(screen.getByRole("button", { name: "Add product" }));
    const drawer = await screen.findByRole("dialog", { name: "Add a product" });
    await user.click(within(drawer).getByRole("button", { name: "Add product" }));

    const name = within(drawer).getByRole("textbox", { name: /^Name/ });
    const price = within(drawer).getByRole("textbox", { name: /Price/ });
    await waitFor(() => expect(price).toHaveAccessibleDescription(/Enter a price above zero/));
    expect(name).toHaveAttribute("aria-invalid", "true");

    await user.type(name, "Gondar Gold Bangle");
    await user.type(price, "24500");
    await user.click(within(drawer).getByRole("button", { name: "Add product" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Add a product" })).not.toBeInTheDocument(),
    );

    await user.type(screen.getByRole("searchbox", { name: "Search products" }), "bangle");
    expect(cardNames()).toEqual(["Gondar Gold Bangle"]);
    expect(cards()[0]).toHaveTextContent("draft");
    expect(cards()[0]).toHaveTextContent("ETB 24,500");
  });

  it("edits a product from its card and lists it in the table view", async () => {
    const { user } = renderAdmin("/products");
    await user.click(screen.getByRole("button", { name: "Menen Silk Scarf" }));
    const drawer = await screen.findByRole("dialog", { name: "Edit Menen Silk Scarf" });
    const price = within(drawer).getByRole("textbox", { name: /Price/ });
    expect(price).toHaveValue("3600");
    await user.clear(price);
    await user.type(price, "3900");
    await user.click(within(drawer).getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Menen Silk Scarf" })).toHaveFocus(),
    );

    // The table shows what the filter bar finds, ten rows to a page.
    await user.type(screen.getByRole("searchbox", { name: "Search products" }), "silk");
    await user.click(screen.getByRole("radio", { name: /Table/ }));
    const table = screen.getByRole("table", { name: "Products" });
    const row = within(table).getByRole("button", { name: "Menen Silk Scarf" }).closest("tr")!;
    expect(row).toHaveTextContent("ETB 3,900");
  });
});
