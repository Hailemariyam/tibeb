import { expect, test } from "@playwright/test";
import { applyTheme, openRoute, scan } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await applyTheme(page, "light");
});

test("Ethiopian calendar shows Ethiopian months and picks plain dates", async ({ page }) => {
  await openRoute(page, "#/components/date-picker");
  const trigger = page.getByRole("combobox", { name: "Contract start date" });
  // Ethiopic month names are in the Ethiopic script.
  await expect(trigger).toHaveText(/[ሀ-፿]+ \d{4}/);
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Contract start date" });
  await expect(dialog.getByRole("grid")).toHaveAccessibleName(/[ሀ-፿]/);
  expect(await scan(page, { include: "[data-slot=date-picker-content]" })).toEqual([]);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.getByText(/^Gregorian: /)).toBeVisible();
});

test("time picker reads typed times and lists business hours", async ({ page }) => {
  await openRoute(page, "#/components/time-picker");
  const trigger = page.getByRole("combobox", { name: "Branch appointment" });
  await expect(trigger).toHaveText("10:30 AM");
  await trigger.click();
  await expect(page.getByRole("option", { name: "8:30 AM" })).toBeVisible();
  expect(await scan(page, { include: "[data-slot=combobox-content]" })).toEqual([]);
  await page.getByRole("combobox", { name: "Search or type a time" }).fill("1415");
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveText("2:15 PM");
  await expect(trigger).toBeFocused();
  await expect(page.getByText("Saved as 14:15.", { exact: false })).toBeVisible();
});

test("context menu opens on right-click and from the keyboard", async ({ page }) => {
  await openRoute(page, "#/components/context-menu");
  const row = page.getByRole("listitem").filter({ hasText: "INV-1041" });
  await row.click({ button: "right" });
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  expect(await scan(page, { include: "[role=menu]" })).toEqual([]);
  await menu.getByRole("menuitem", { name: "Mark as" }).hover();
  await page.keyboard.press("ArrowRight");
  await page.getByRole("menuitem", { name: "Disputed" }).click();
  await expect(page.getByText("Marked INV-1041 as disputed.")).toBeVisible();

  // The same actions are reachable without a right-click.
  await page.getByRole("button", { name: "Actions for INV-1040" }).click();
  await page.getByRole("menuitem", { name: "Copy payment link" }).click();
  await expect(page.getByText("Copied the payment link for INV-1040.")).toBeVisible();
});

test("data table sorts, filters, selects and acts in bulk", async ({ page }) => {
  await openRoute(page, "#/components/data-table");
  const table = page.getByRole("table", { name: "Invoices issued this quarter" });
  const amount = table.getByRole("columnheader", { name: "Amount" });
  await amount.getByRole("button").click();
  await expect(amount).toHaveAttribute("aria-sort", "descending");
  await expect(page.getByRole("status").filter({ hasText: "Sorted by" })).toHaveText(
    "Sorted by Amount, descending",
  );

  await page.getByRole("button", { name: "Status", exact: true }).first().click();
  await expect(page.getByRole("menu")).toBeVisible();
  expect(await scan(page, { include: "[role=menu]" })).toEqual([]);
  await page.getByRole("menuitemcheckbox", { name: /Overdue/ }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Status, 1 chosen" })).toBeVisible();
  const rows = table.getByRole("row");
  await expect(rows).toHaveCount(7);
  await expect(table.getByText("Pending")).toHaveCount(0);

  // A checkbox keeps focus when toggled from the keyboard.
  const first = table.getByRole("checkbox").nth(1);
  await first.focus();
  await page.keyboard.press("Space");
  await expect(first).toBeFocused();
  await expect(first).toBeChecked();
  await table.getByRole("checkbox", { name: "Select all rows on this page" }).click();
  await expect(page.getByText("6 of 42 selected").first()).toBeVisible();
  await page.getByRole("button", { name: "Mark as paid" }).click();
  // Paid invoices no longer match the Overdue filter.
  await expect(table.getByText("No rows match.")).toBeVisible();
  await table.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByText("0 of 42 selected")).toBeVisible();
});

test("kanban cards move by keyboard drag and from the move menu", async ({ page }) => {
  await openRoute(page, "#/components/kanban-board");
  const submitted = page.getByRole("list", { name: /^Submitted, / });
  const review = page.getByRole("list", { name: /^Credit review, / });
  await expect(submitted).toHaveAccessibleName("Submitted, 3 cards");

  // Keyboard drag within a column: pick up, move down, drop.
  const handle = page.getByRole("button", { name: "Drag LA-2047" });
  await handle.focus();
  await page.keyboard.press("Space");
  await expect(page.getByText(/^Picked up LA-2047\./)).toBeAttached();
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(150);
  await page.keyboard.press("Space");
  await expect(page.getByText(/^Dropped LA-2047 in Submitted, position 2 of 3\./)).toBeAttached();
  await expect(submitted.getByRole("listitem").nth(1)).toContainText("LA-2047");

  // The menu moves cards for people who cannot drag, and keeps focus on the card.
  await page.getByRole("button", { name: "Move LA-2048" }).click();
  expect(await scan(page, { include: "[role=menu]" })).toEqual([]);
  await page.getByRole("menuitem", { name: "Credit review" }).click();
  await expect(review).toHaveAccessibleName("Credit review, 4 cards, limit 3");
  await expect(
    page.getByRole("region", { name: "Credit review" }).getByText("Over limit"),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Move LA-2048" })).toBeFocused();
});

test("charts show a keyboard tooltip and a table view", async ({ page }) => {
  await openRoute(page, "#/charts/line");
  const figure = page.getByRole("figure", { name: "Revenue and expenses, fiscal year 2018 E.C." });
  const plot = figure.getByRole("application");
  await plot.focus();
  await page.keyboard.press("ArrowRight");
  const tooltip = figure.locator("[data-slot=chart-tooltip]");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("Revenue");
  await expect(tooltip).toContainText("Expenses");

  await figure.getByRole("button", { name: "Table view" }).click();
  const table = figure.getByRole("table");
  await expect(table.getByRole("row")).toHaveCount(13);
  await expect(figure.getByText("Target: ETB 3,000,000")).toBeVisible();
  expect(await scan(page, { include: "[data-slot=chart]" })).toEqual([]);
});
