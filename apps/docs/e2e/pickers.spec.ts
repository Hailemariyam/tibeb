import { expect, test } from "@playwright/test";
import { applyTheme, openRoute, scan } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await applyTheme(page, "light");
});

test("date picker opens on the picked day, moves by keyboard and returns focus", async ({
  page,
}) => {
  await openRoute(page, "#/components/date-picker");
  const trigger = page.getByRole("combobox", { name: "Payment due" });
  const before = await trigger.textContent();
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Payment due" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: /, selected$/ })).toBeFocused();
  expect(await scan(page, { include: "[data-slot=date-picker-content]" })).toEqual([]);

  // Weekends are disabled, so the arrow key skips to the next working day.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).not.toHaveText(before ?? "");
});

test("date range presets apply in one click and report the length", async ({ page }) => {
  await openRoute(page, "#/components/date-picker");
  const trigger = page.getByRole("combobox", { name: "Settlement report period" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Settlement report period" });
  await expect(dialog.getByRole("group", { name: "Presets" })).toBeVisible();
  expect(await scan(page, { include: "[data-slot=date-range-picker-content]" })).toEqual([]);

  await dialog.getByRole("button", { name: "Today", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByText("1 day of mobile money and card settlements.")).toBeVisible();
});

test("leave form validates pickers, then submits", async ({ page }) => {
  await openRoute(page, "#/components/date-picker");
  const form = page.getByRole("form", { name: "Request leave" });
  await form.getByRole("button", { name: "Send request" }).click();

  const type = form.getByRole("combobox", { name: "Leave type" });
  await expect(type).toBeFocused();
  await expect(type).toHaveAccessibleDescription("Choose the type of leave");
  const dates = form.getByRole("combobox", { name: "Dates" });
  await expect(dates).toHaveAccessibleDescription(
    "Both days are included. Choose the first and last day of your leave",
  );

  await type.click();
  await page.getByRole("combobox", { name: "Search leave types" }).fill("sick");
  await page.keyboard.press("Enter");
  await expect(type).toHaveText("Sick leave");

  await dates.click();
  const calendar = page.getByRole("dialog", { name: "Dates" });
  const days = calendar.locator("[data-slot=calendar-day]:not([disabled])");
  await days.nth(3).click();
  await expect(calendar.getByText("Choose the end date")).toBeVisible();
  await days.nth(1).click();
  await expect(calendar).toBeHidden();
  await expect(dates).not.toHaveText("Pick a date range");

  await form
    .getByRole("textbox", { name: "Handover notes" })
    .fill("Dawit covers supplier payments; Meron answers customer calls.");
  await form.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("Leave request sent", { exact: true })).toBeVisible();
});

test("combobox finds a branch by its Amharic name", async ({ page }) => {
  await openRoute(page, "#/components/combobox");
  const trigger = page.getByRole("combobox", { name: "Home branch" });
  await expect(trigger).toHaveText("Piassa");
  await trigger.click();

  const search = page.getByRole("combobox", { name: "Search branches" });
  await expect(search).toBeFocused();
  expect(await scan(page, { include: "[data-slot=combobox-content]" })).toEqual([]);
  await search.fill("ሀዋሳ");
  await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");

  await expect(trigger).toHaveText("Hawassa Piassa");
  await expect(trigger).toBeFocused();
});

test("combobox loads customers from the server as you type", async ({ page }) => {
  await openRoute(page, "#/components/combobox");
  const trigger = page.getByRole("combobox", { name: "Bill to" });
  await trigger.click();
  await page.getByRole("combobox", { name: "Search customers" }).fill("hawassa");
  await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(1);
  await page.getByRole("option", { name: /Hawassa Fresh Dairy/ }).click();
  await expect(trigger).toHaveText("Hawassa Fresh Dairy");
});

test("multi-select keeps the list open and reads the choices as a sentence", async ({ page }) => {
  await openRoute(page, "#/components/multi-select");
  const trigger = page.getByRole("combobox", { name: "Delivery regions" });
  await trigger.click();
  expect(await scan(page, { include: "[data-slot=multi-select-content]" })).toEqual([]);

  await page.getByRole("option", { name: "Sidama" }).click();
  await expect(page.getByRole("option", { name: "Sidama" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await page.getByRole("option", { name: /Addis Ababa/ }).click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger.locator(".sr-only")).toHaveText("Oromia and Sidama");
});

test("OTP input reports a wrong code, then confirms the payment", async ({ page }) => {
  await openRoute(page, "#/components/otp-input");
  const input = page.getByRole("textbox", { name: "Payment confirmation code" });
  await input.click();
  await page.keyboard.type("111111");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/That code is not right/);

  // Clear the code as a person would. `fill("")` races input-otp, which moves the selection to
  // the last box when the field regains focus, and then deletes only one digit.
  await input.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await expect(input).toHaveValue("");
  await page.keyboard.type("246810");
  await expect(page.getByText("ETB 2,450.00 paid to Selam Coffee")).toBeVisible();
  await expect(input).toBeDisabled();
});

test("file uploader lists files, explains rejections and moves focus on remove", async ({
  page,
}) => {
  await openRoute(page, "#/components/file-uploader");
  const field = page.locator("[data-slot=file-uploader]").first();
  const input = field.locator("input[type=file]");
  await input.setInputFiles([
    { name: "taxi-receipt.png", mimeType: "image/png", buffer: Buffer.alloc(180 * 1024) },
    { name: "setup.exe", mimeType: "application/x-msdownload", buffer: Buffer.alloc(10) },
  ]);

  await expect(field.getByRole("alert")).toHaveText("setup.exe is not an accepted file type.");
  const list = field.getByRole("list", { name: "Selected files" });
  await expect(list).toContainText("taxi-receipt.png");
  await expect(list.getByText("Uploaded")).toBeVisible({ timeout: 10_000 });
  expect(await scan(page, { include: "[data-slot=file-uploader]" })).toEqual([]);

  await field.getByRole("button", { name: "Remove taxi-receipt.png" }).click();
  await expect(list).toBeHidden();
  await expect(field.getByRole("button", { name: "Expense receipts Browse files" })).toBeFocused();
});

test("file uploader in a form focuses the field on error, then submits", async ({ page }) => {
  await openRoute(page, "#/components/file-uploader");
  const form = page.getByRole("form", { name: "Verify your business" });
  await form.getByRole("button", { name: "Submit for review" }).click();
  const browse = form.getByRole("button", { name: "Trade license Choose file" });
  await expect(browse).toBeFocused();
  await expect(browse).toHaveAccessibleDescription(
    "A photo or PDF of the current license, up to 10 MB. Attach your trade license to continue",
  );

  await form.locator("input[type=file]").setInputFiles({
    name: "trade-license.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\n% Trade license, Addis Ababa City Administration\n"),
  });
  await expect(form.getByRole("list", { name: "Selected files" })).toContainText(
    "trade-license.pdf",
  );
  await form.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("License sent for review", { exact: true })).toBeVisible();
});
