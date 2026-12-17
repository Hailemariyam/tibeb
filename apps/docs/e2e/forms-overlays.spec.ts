import { expect, test } from "@playwright/test";
import { applyTheme, openRoute, scan } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await applyTheme(page, "light");
});

test("docs search opens with Ctrl+K and moves focus to the chosen page", async ({ page }) => {
  await openRoute(page, "#/components/button");
  await page.keyboard.press("Control+k");

  const palette = page.getByRole("dialog", { name: "Search documentation" });
  await expect(palette).toBeVisible();
  const input = page.getByRole("combobox", { name: "Search documentation" });
  await expect(input).toBeFocused();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  await input.fill("drawer");
  await expect(page.getByRole("option").first()).toHaveText("Drawer");
  await page.keyboard.press("Enter");

  await expect(palette).toBeHidden();
  await expect(page).toHaveURL(/#\/components\/drawer$/);
  await expect(page.getByRole("heading", { level: 1, name: "Drawer" })).toBeFocused();
});

test("docs search items can be chosen with the mouse", async ({ page }) => {
  await openRoute(page, "#/components/button");
  await page.getByRole("button", { name: "Search docs" }).click();
  await page.getByRole("combobox", { name: "Search documentation" }).fill("stepper");
  await page.getByRole("option", { name: "Stepper" }).click();
  await expect(page).toHaveURL(/#\/components\/stepper$/);
  await expect(page.getByRole("heading", { level: 1, name: "Stepper" })).toBeFocused();
});

test("docs search returns focus to the opener when dismissed", async ({ page }) => {
  await openRoute(page, "#/components/button");
  const opener = page.getByRole("button", { name: "Search docs" });
  await opener.click();
  await expect(page.getByRole("dialog", { name: "Search documentation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("drawer opens from the end, passes checks, and applies filters", async ({ page }) => {
  await openRoute(page, "#/components/drawer");
  const trigger = page.getByRole("button", { name: /^Filters/ });
  await trigger.click();

  const drawer = page.getByRole("dialog", { name: "Filter shipments" });
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute("data-side", "end");
  await page.waitForTimeout(300);
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  await drawer.getByRole("checkbox", { name: "Delivered" }).check();
  await drawer.getByRole("button", { name: "Show results" }).click();
  await expect(drawer).toBeHidden();
  await expect(page.getByText("Pending, In transit, Delivered")).toBeVisible();
  await expect(trigger).toBeFocused();
});

test("popover holds focus inside and returns it on Escape", async ({ page }) => {
  await openRoute(page, "#/components/popover");
  const trigger = page.getByRole("button", { name: "Share invoice" });
  await trigger.click();
  const popover = page.getByRole("dialog", { name: "Share INV-1042" });
  await expect(popover).toBeVisible();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);
  await expect(popover.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("confirm dialog keeps focus on Cancel, reports a failure, then succeeds", async ({ page }) => {
  await openRoute(page, "#/components/confirm-dialog");
  await page.getByRole("button", { name: "Delete invoice" }).click();

  const dialog = page.getByRole("alertdialog", { name: "Delete invoice INV-1042?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  expect(await scan(page, { include: "[role=alertdialog]" })).toEqual([]);

  const confirm = dialog.getByRole("button", { name: "Delete invoice" });
  await confirm.click();
  await expect(confirm).toHaveAttribute("aria-busy", "true");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();

  await expect(dialog.getByRole("alert")).toHaveText(/payment in progress/);
  await confirm.click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Invoice INV-1042 deleted", { exact: true })).toBeVisible();
});

test("useConfirm resolves from the provider and restores focus", async ({ page }) => {
  await openRoute(page, "#/components/confirm-dialog");
  const remove = page.getByRole("button", { name: "Remove Dawit Haile" });
  await remove.click();
  const dialog = page.getByRole("alertdialog", { name: "Remove Dawit Haile from Finance?" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(remove).toBeFocused();

  await remove.click();
  await page.getByRole("button", { name: "Remove member" }).click();
  await expect(
    page.getByRole("list", { name: "Finance team" }).getByText("Dawit Haile"),
  ).toHaveCount(0);
});

test("command palette example filters by keyword and runs a command", async ({ page }) => {
  await openRoute(page, "#/components/command");
  await page.getByRole("button", { name: "Open command palette" }).click();
  const input = page.getByRole("dialog", { name: "Command palette" }).getByRole("combobox");
  await input.fill("ደንበኞች");
  await expect(page.getByRole("option")).toHaveText(["Customers"]);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Command palette" })).toBeHidden();
  await expect(page.getByText("Opening customers", { exact: true })).toBeVisible();
});

test("form validates on submit, focuses the first error, then submits", async ({ page }) => {
  await openRoute(page, "#/components/form");
  const form = page.getByRole("form", { name: "Register a merchant" });
  await form.getByRole("button", { name: "Register merchant" }).click();

  const business = form.getByRole("textbox", { name: "Business name" });
  await expect(business).toBeFocused();
  await expect(business).toHaveAttribute("aria-invalid", "true");
  await expect(business).toHaveAccessibleDescription("Enter the business name as registered");
  expect(await scan(page, { include: "[aria-label='Register a merchant']" })).toEqual([]);

  await business.fill("Tomoca Coffee");
  await form.getByRole("textbox", { name: "TIN" }).fill("0012345678");
  await form.getByRole("textbox", { name: "Finance email" }).fill("finance@tomoca.et");
  await form.getByRole("textbox", { name: "Mobile number" }).fill("0911 234 567");
  await form.getByRole("combobox", { name: "Region" }).click();
  await page.getByRole("option", { name: "Addis Ababa" }).click();
  await form.getByRole("checkbox", { name: /merchant terms/ }).check();
  await form.getByRole("button", { name: "Register merchant" }).click();

  await expect(form.getByRole("button", { name: /Registering/ })).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(page.getByText("Tomoca Coffee registered", { exact: true })).toBeVisible();
});

test("error summary takes focus, links to fields, and shows server errors", async ({ page }) => {
  await openRoute(page, "#/components/form");
  const form = page.getByRole("form", { name: "Payout account" });
  await form.getByRole("button", { name: "Save payout account" }).click();

  const summary = form.locator("[data-slot=form-error-summary]");
  await expect(summary).toBeFocused();
  await summary.getByRole("link", { name: "Enter the 13-digit account number" }).click();
  await expect(form.getByRole("textbox", { name: "Account number" })).toBeFocused();

  await form.getByRole("textbox", { name: "Account holder" }).fill("Tigist Bekele");
  await form.getByRole("radio", { name: "Awash Bank" }).check();
  await form.getByRole("textbox", { name: "Account number" }).fill("1000123450000");
  await form.getByRole("button", { name: "Save payout account" }).click();

  await expect(summary).toContainText("The bank could not verify this account");
  await expect(summary).toBeFocused();
});

test("multi-step form validates each step and moves focus to each heading", async ({ page }) => {
  await openRoute(page, "#/components/multi-step-form");
  const form = page.getByRole("form", { name: "Merchant onboarding" });
  const next = form.getByRole("button", { name: "Continue" });

  await next.click();
  await expect(form.getByRole("textbox", { name: "Business name" })).toBeFocused();
  await expect(form.getByRole("textbox", { name: "Business name" })).toHaveAttribute(
    "aria-invalid",
    "true",
  );

  await form.getByRole("textbox", { name: "Business name" }).fill("Tomoca Coffee");
  await form.getByRole("textbox", { name: "TIN" }).fill("0012345678");
  await form.getByRole("textbox", { name: "TIN" }).press("Enter");
  await expect(form.getByRole("heading", { name: "Contact person" })).toBeFocused();
  await expect(form.getByText("Step 2 of 4")).toBeVisible();

  await form.getByRole("textbox", { name: "Full name" }).fill("Hana Girma");
  await form.getByRole("textbox", { name: "Mobile number" }).fill("0911234567");
  await next.click();
  await expect(form.getByRole("heading", { name: "Payouts" })).toBeFocused();

  await form.getByRole("combobox", { name: "Bank or wallet" }).click();
  await page.getByRole("option", { name: "Telebirr" }).click();
  await form.getByRole("textbox", { name: "Account or wallet number" }).fill("1000123456789");
  await next.click();
  await expect(
    form.getByRole("textbox", { name: "Account or wallet number" }),
  ).toHaveAccessibleDescription(/wallet's mobile number/);
  await form.getByRole("textbox", { name: "Account or wallet number" }).fill("0911234567");
  await next.click();

  await expect(form.getByRole("heading", { name: "Review" })).toBeFocused();
  await expect(form.getByText("Telebirr · 0911234567")).toBeVisible();
  expect(await scan(page, { include: "[aria-label='Merchant onboarding']" })).toEqual([]);

  await form.getByRole("button", { name: /Business details/ }).click();
  await expect(form.getByRole("textbox", { name: "Business name" })).toHaveValue("Tomoca Coffee");
  await next.click();
  await next.click();
  await next.click();
  await form.getByRole("button", { name: "Create merchant account" }).click();
  await expect(page.getByText("Tomoca Coffee is ready to accept payments.")).toBeVisible();
});

test("sound toggle mutes interface sounds and remembers the choice", async ({ page }) => {
  await openRoute(page, "#/foundations/sound");
  const toggle = page.getByRole("banner").getByRole("button", { name: "Sound effects" });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  // Scoped to paragraphs: the example's source code below contains the same words.
  await expect(page.locator("p").filter({ hasText: "Sound effects are off" })).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("banner").getByRole("button", { name: "Sound effects" }),
  ).toHaveAttribute("aria-pressed", "false");

  // Playing every sound must not throw, muted or not.
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const name of ["tap", "success", "error", "notification"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  expect(errors).toEqual([]);
});
