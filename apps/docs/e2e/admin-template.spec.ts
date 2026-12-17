import { expect, test, type Page } from "@playwright/test";
import { applyTheme, openRoute, scan, type Dir, type Mode } from "./helpers.js";

/** Opens the embedded Aksum Atelier admin and waits for its overview. */
async function openAdmin(page: Page, mode: Mode, dir: Dir = "ltr") {
  await applyTheme(page, mode, "modern-saas", dir);
  await openRoute(page, "#/templates/admin");
  const app = page.locator("[data-slot=dashboard]");
  await expect(app.getByRole("heading", { level: 1, name: "Overview" })).toBeAttached();
  return app;
}

for (const mode of ["light", "dark"] as const) {
  test(`admin orders: the table loads and an order opens (${mode})`, async ({ page }) => {
    const app = await openAdmin(page, mode);
    const nav = app.getByRole("navigation", { name: "Main" });

    await nav.getByRole("link", { name: /^Orders/ }).click();
    await expect(app.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
    const firstOrder = app
      .getByRole("table")
      .getByRole("link", { name: /^AA-\d+$/ })
      .first();
    await expect(firstOrder).toBeVisible();
    const id = (await firstOrder.textContent())?.trim() ?? "";
    // Pages change inside the embed without touching the docs URL.
    const url = page.url();
    await firstOrder.click();
    await expect(app.getByRole("heading", { level: 1, name: `Order ${id}` })).toBeVisible();
    expect(page.url()).toBe(url);
    await expect(
      app.getByRole("navigation", { name: "Fulfillment of " + id }).getByRole("listitem"),
    ).toHaveCount(5);
    expect(await scan(page, { include: "[data-slot=dashboard]" })).toEqual([]);

    await app
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Orders" })
      .click();
    await expect(app.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
  });

  test(`admin side panel opens as a drawer and returns focus (${mode})`, async ({ page }) => {
    const app = await openAdmin(page, mode);
    // The embed is narrower than 80rem, so the panel lives in a drawer.
    const toggle = app.getByRole("button", { name: "Atelier pulse" });
    await expect(toggle).toHaveAttribute("aria-haspopup", "dialog");
    await toggle.click();
    const drawer = page.getByRole("dialog", { name: "Atelier pulse" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("heading", { name: "Today's goal" })).toBeVisible();
    expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(toggle).toBeFocused();
  });
}

test("admin customizer switches the layout and color theme", async ({ page }) => {
  const app = await openAdmin(page, "light");
  await app.getByRole("button", { name: "Customize" }).click();
  const drawer = page.getByRole("dialog", { name: "Customize" });
  await expect(drawer).toBeVisible();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  // Each choice is a card around a visually hidden radio: click the card, as people do.
  await drawer.getByText("Horizontal", { exact: true }).click();
  await expect(drawer.getByRole("radio", { name: /^Horizontal/ })).toBeChecked();
  await expect(app).toHaveAttribute("data-layout", "horizontal");
  // Navigation now runs across the header, so the sidebar's collapse control is gone.
  await expect(app.getByRole("button", { name: "Collapse sidebar" })).toHaveCount(0);

  const primary = () =>
    app.evaluate((element) => getComputedStyle(element).getPropertyValue("--tb-primary").trim());
  const before = await primary();
  await drawer.getByText("Enterprise", { exact: true }).click();
  await expect(drawer.getByRole("radio", { name: "Enterprise" })).toBeChecked();
  await expect.poll(primary).not.toBe(before);

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(app.getByRole("button", { name: "Customize" })).toBeFocused();
});

test("admin in right-to-left: tables hint at hidden columns on the correct side", async ({
  page,
}) => {
  const app = await openAdmin(page, "light", "rtl");
  await expect(app).toHaveCSS("direction", "rtl");
  await app
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Customers" })
    .click();
  await expect(app.getByRole("heading", { level: 1, name: "Customers" })).toBeVisible();

  // The page never scrolls sideways; the wide table scrolls inside its own region.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  const viewport = app.locator("[data-slot=data-table-viewport]").first();
  const region = viewport.getByRole("region");
  await expect(region.getByRole("row").nth(1)).toBeVisible();
  const startEdge = viewport.locator("[data-edge=start]");
  const endEdge = viewport.locator("[data-edge=end]");
  // At the start (the right in RTL), more columns hide past the end edge only.
  await expect(endEdge).toHaveCSS("opacity", "1");
  await expect(startEdge).toHaveCSS("opacity", "0");

  // RTL scrollLeft runs from 0 down to minus the hidden width.
  await region.evaluate((element) => {
    element.scrollLeft = -(element.scrollWidth - element.clientWidth);
  });
  await expect(startEdge).toHaveCSS("opacity", "1");
  await expect(endEdge).toHaveCSS("opacity", "0");
  expect(await scan(page, { include: "[data-slot=dashboard]" })).toEqual([]);
});
