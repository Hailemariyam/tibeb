import { expect, test } from "@playwright/test";
import { openRoute, scan, applyTheme } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await applyTheme(page, "light");
});

test("dialog traps focus, passes checks, and returns focus on Escape", async ({ page }) => {
  await openRoute(page, "#/components/dialog");
  const trigger = page.getByRole("button", { name: "Archive project" });
  await trigger.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Archive “Website redesign”?" });
  await expect(dialog).toBeVisible();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  for (let index = 0; index < 4; index += 1) {
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("dialog form submits with Enter", async ({ page }) => {
  await openRoute(page, "#/components/dialog");
  await page.getByRole("button", { name: /^Edit / }).click();
  const name = page.getByRole("textbox", { name: "Business name" });
  await name.fill("Tomoca Coffee");
  await name.press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Edit Tomoca Coffee" })).toBeVisible();
});

test("dropdown menu works from the keyboard, including submenus", async ({ page }) => {
  await openRoute(page, "#/components/dropdown-menu");
  await page.getByRole("button", { name: "Actions for invoice INV-1042" }).focus();
  await page.keyboard.press("Enter");

  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  expect(await scan(page, { include: "[role=menu]" })).toEqual([]);

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Download" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "PDF" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByText("Last action: Download PDF")).toBeVisible();
});

test("select opens, filters by typing, and chooses an option", async ({ page }) => {
  await openRoute(page, "#/components/select");
  const trigger = page.getByRole("combobox", { name: "Ship from" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  expect(await scan(page, { include: "[role=listbox]" })).toEqual([]);

  await page.keyboard.type("Haw");
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveText("Hawassa");
  await expect(trigger).toBeFocused();
});

test("tooltip appears on keyboard focus and closes with Escape", async ({ page }) => {
  await openRoute(page, "#/components/tooltip");
  const trigger = page.getByRole("button", { name: "Export" });
  await trigger.focus();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toHaveText("Download the current view as CSV");
  await page.keyboard.press("Escape");
  await expect(tooltip).toHaveCount(0);
});

test("toasts appear, can be reached with F8, and close", async ({ page }) => {
  await openRoute(page, "#/components/toast");
  await page.getByRole("button", { name: "Success", exact: true }).click();
  const toast = page.locator("[data-slot=toast]").filter({ hasText: "Invoice INV-1042 sent" });
  await expect(toast).toBeVisible();
  expect(await scan(page, { include: "[data-slot=toast-viewport]" })).toEqual([]);

  await expect(page.getByRole("region", { name: "Notifications (F8)" })).toBeAttached();
  await page.keyboard.press("F8");
  await expect(page.locator("[data-slot=toast-viewport]")).toBeFocused();
  await toast.getByRole("button", { name: "Close" }).click();
  await expect(toast).toHaveCount(0);
});

test("tabs move with arrow keys", async ({ page }) => {
  await openRoute(page, "#/components/tabs");
  const list = page.getByRole("tablist", { name: "Customer details" });
  await list.getByRole("tab", { name: "Overview" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(list.getByRole("tab", { name: /Orders/ })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(list.getByRole("tab", { name: "Invoices" })).toBeFocused();
});

test("pagination links keep the docs route", async ({ page }) => {
  await openRoute(page, "#/components/pagination");
  // Starts on page 6 with no siblings: 1 … 6 … 12.
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/#\/components\/pagination\?page=7$/);
  await expect(page.locator("#page-title")).toHaveText("Pagination");
  await expect(page.getByRole("link", { name: "Page 7" })).toHaveAttribute("aria-current", "page");
});

test("navigation moves focus to the new page heading, but the first load does not", async ({
  page,
}) => {
  await openRoute(page, "#/components/button");
  const heading = page.locator("#page-title");
  await expect(heading).not.toBeFocused();

  // Tabs is a lazily loaded page that has not been visited yet.
  await page
    .getByRole("navigation", { name: "Documentation" })
    .getByRole("link", { name: "Tabs" })
    .click();
  await expect(heading).toHaveText("Tabs");
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle("Tabs — TIBEB");
});
