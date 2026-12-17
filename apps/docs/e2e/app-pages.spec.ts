import { expect, test } from "@playwright/test";
import { applyTheme, example, openRoute, scan } from "./helpers.js";

test("CRUD page: create with validation, a refused delete, and delete", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/crud");
  const crud = example(page, 0);
  const create = crud.getByRole("button", { name: "New customer" });

  await create.click();
  const drawer = page.getByRole("dialog", { name: "New customer" });
  const submit = drawer.getByRole("button", { name: "Create customer" });
  await submit.click();
  await expect(drawer.getByRole("link", { name: "Enter the business name" })).toBeVisible();

  // A refusal from the API shows in the form.
  await drawer.getByRole("textbox", { name: /Business name/ }).fill("Selam Coffee Export");
  await drawer.getByRole("textbox", { name: /Contact person/ }).fill("Abel Kassa");
  await drawer.getByRole("textbox", { name: /Email/ }).fill("abel@hawassabakery.example");
  await drawer.getByRole("combobox", { name: /City/ }).click();
  await page.getByRole("option", { name: "Hawassa" }).click();
  await submit.click();
  await expect(
    drawer.getByText("Selam Coffee Export is already a customer.").first(),
  ).toBeVisible();

  await drawer.getByRole("textbox", { name: /Business name/ }).fill("Hawassa Bakery");
  await submit.click();
  await expect(drawer).toBeHidden();
  await expect(crud.getByRole("link", { name: "Hawassa Bakery" })).toBeVisible();
  await expect(page.getByText("Hawassa Bakery created").first()).toBeVisible();
  // Focus returns to the button that opened the drawer.
  await expect(create).toBeFocused();

  // Deleting a customer who owes money is refused; the dialog stays open with the reason.
  const abay = crud.getByRole("button", { name: "Actions for Abay Textiles" });
  await abay.click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete Abay Textiles?" });
  await dialog.getByRole("button", { name: "Delete customer" }).click();
  await expect(dialog.getByRole("alert")).toContainText("has an unpaid balance");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(abay).toBeFocused();

  // A successful delete removes the row and keeps focus in the list.
  await crud.getByRole("button", { name: "Actions for Tana Freight" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await page
    .getByRole("alertdialog", { name: "Delete Tana Freight?" })
    .getByRole("button", { name: "Delete customer" })
    .click();
  await expect(crud.getByRole("link", { name: "Tana Freight" })).toHaveCount(0);
  await expect(crud.getByRole("region", { name: "Customers" })).toBeFocused();

  expect(await scan(page)).toEqual([]);
});

test("CRUD page: grid view, sorting, row menu and bulk actions", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/crud");
  const crud = example(page, 0);

  await crud.getByRole("button", { name: "Grid" }).click();
  await expect(crud.getByRole("button", { name: "Grid" })).toHaveAttribute("aria-pressed", "true");
  const cards = crud.getByRole("list", { name: "Customers" }).getByRole("article");
  await expect(cards).toHaveCount(8);

  await crud.getByRole("button", { name: "Sort" }).click();
  await page.getByRole("menuitemradio", { name: "Balance, descending" }).click();
  await expect(cards.first()).toHaveAccessibleName("Adama Agro Supplies");
  await expect(crud.getByRole("button", { name: "Sort: Balance, descending" })).toBeVisible();

  // Each card carries the row's menu and checkbox.
  await crud.getByRole("button", { name: "Actions for Adama Agro Supplies" }).click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  const drawer = page.getByRole("dialog", { name: "Edit Adama Agro Supplies" });
  await expect(drawer.getByRole("textbox", { name: /Contact person/ })).toHaveValue("Mahlet Girma");
  await page.keyboard.press("Escape");
  await expect(crud.getByRole("button", { name: "Actions for Adama Agro Supplies" })).toBeFocused();

  await crud.getByRole("checkbox", { name: "Select Selam Coffee Export" }).check();
  await crud.getByRole("checkbox", { name: "Select Abay Textiles" }).check();
  await crud.getByRole("button", { name: "Archive" }).click();
  await expect(page.getByText("2 customers archived").first()).toBeVisible();
  await expect(cards.filter({ hasText: "Selam Coffee Export" })).toContainText("Archived");

  expect(await scan(page)).toEqual([]);
});

test("CRUD page states: loading, error and empty", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/pages/crud");
  const states = example(page, 1);
  await states.scrollIntoViewIfNeeded();
  await expect(states.getByText("Loading…")).toBeVisible();

  await states.getByText("Load error", { exact: true }).click();
  await expect(states.getByRole("alert")).toContainText("Customers couldn't be loaded.");
  await expect(states.getByRole("button", { name: "Try again" })).toBeVisible();

  await states.getByText("No customers yet", { exact: true }).click();
  await expect(states.getByRole("heading", { name: "No customers yet" })).toBeVisible();
  await expect(states.getByRole("button", { name: "New customer" })).toHaveCount(1);
  await expect(states.getByRole("button", { name: "Import from CSV" })).toBeVisible();

  expect(await scan(page)).toEqual([]);
});

test("detail page: copy, activity, files and a refused delete", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/detail");
  const detail = example(page, 0);

  await detail.getByRole("button", { name: "Copy Email" }).click();
  await expect(detail.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "selam@selamcoffeeexport.example",
  );

  // Loading the last of the activity keeps focus in the feed.
  await detail.getByRole("tab", { name: /Activity/ }).click();
  await detail.getByRole("button", { name: "Show earlier activity" }).click();
  const feed = detail.getByRole("list", { name: "Activity" });
  await expect(feed).toContainText("changed the payment terms");
  await expect(detail.getByRole("button", { name: "Show earlier activity" })).toHaveCount(0);
  await expect(feed).toBeFocused();

  // Upload a file, then remove one.
  await detail.getByRole("tab", { name: /Files/ }).click();
  await detail.locator("input[type=file]").setInputFiles({
    name: "Purchase order 118.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\n% Purchase order 118\n"),
  });
  await detail.getByRole("button", { name: "Upload file" }).click();
  await expect(detail.getByRole("status").filter({ hasText: "1 file uploaded." })).toHaveCount(1);
  const files = detail.getByRole("list", { name: "Files" });
  await expect(files).toContainText("Purchase order 118.pdf");
  await expect(detail.getByRole("button", { name: "Browse files" })).toBeFocused();
  await expect(detail.getByRole("tab", { name: /Files/ })).toContainText("3");

  await detail.getByRole("button", { name: "Remove Export licence.jpg" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Remove file" }).click();
  await expect(files).not.toContainText("Export licence.jpg");
  await expect(files).toBeFocused();

  // The API refuses: the dialog explains, and Cancel returns to the menu button.
  const more = detail.getByRole("button", { name: "More actions" });
  await more.click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete Selam Coffee Export?" });
  await dialog.getByRole("button", { name: "Delete customer" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Archive the customer instead");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(more).toBeFocused();

  expect(await scan(page)).toEqual([]);
});

test("detail page: tabs by keyboard, and loading and error states", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/detail");
  const detail = example(page, 0);
  const overview = detail.getByRole("tab", { name: "Overview" });
  await overview.focus();
  await page.keyboard.press("ArrowRight");
  await expect(detail.getByRole("tab", { name: /Invoices/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(detail.getByRole("link", { name: "INV-1088" })).toBeVisible();

  const states = example(page, 1);
  await states.scrollIntoViewIfNeeded();
  await expect(states.getByRole("status")).toHaveText("Loading…");
  await states.getByText("Load error", { exact: true }).click();
  await expect(
    states.getByText("This customer couldn't be loaded.", { exact: false }),
  ).toBeVisible();
  await expect(states.getByRole("button", { name: "Try again" })).toBeVisible();

  expect(await scan(page)).toEqual([]);
});

test("data table grid view: select-all, sort and switching back", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/components/data-table");
  const books = example(page, 2);
  await books.scrollIntoViewIfNeeded();
  const list = books.getByRole("list", { name: "Shewa Books catalog" });
  await expect(list.getByRole("article")).toHaveCount(6);

  await books.getByRole("checkbox", { name: "Select all on this page" }).check();
  await expect(books.getByText("6 of 12 selected").first()).toBeVisible();
  await books.getByRole("button", { name: "Add to order" }).click();
  await expect(page.getByText("6 books added to the order").first()).toBeVisible();

  await books.getByRole("button", { name: "Sort" }).click();
  await page.getByRole("menuitemradio", { name: "Price, ascending" }).click();
  await expect(list.getByRole("article").first()).toContainText("ETB 280.00");

  await books.getByRole("button", { name: "Table" }).click();
  const table = books.getByRole("table", { name: "Shewa Books catalog" });
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader", { name: /Price/ })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );

  expect(await scan(page)).toEqual([]);
});
