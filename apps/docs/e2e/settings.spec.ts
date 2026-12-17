import { expect, test } from "@playwright/test";
import { applyTheme, example, openRoute, scan } from "./helpers.js";

// A 1×1 PNG, for the photo upload.
const pixel = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

test("settings page: sections, unsaved changes, saving and the danger zone", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/settings");
  const settings = example(page, 0);
  const nav = settings.getByRole("navigation", { name: "Settings sections" });

  await expect(nav.getByRole("button", { name: /^General/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const general = settings.getByRole("region", { name: "General" });
  const name = general.getByRole("textbox", { name: "Business name" });

  // Discard puts the saved value back and moves focus to Save.
  await name.fill("Abol Coffee");
  await expect(general.getByText("Unsaved changes")).toBeVisible();
  await general.getByRole("button", { name: "Discard" }).click();
  await expect(name).toHaveValue("Abol Coffee Roasters");
  await expect(general.getByRole("button", { name: "Save changes" })).toBeFocused();

  // Errors are listed and the save waits for valid values.
  await general.getByRole("textbox", { name: "Tax ID (TIN)" }).fill("12345");
  await general.getByRole("button", { name: "Save changes" }).click();
  await expect(general.getByText("A TIN has 10 digits").first()).toBeVisible();
  await general.getByRole("textbox", { name: "Tax ID (TIN)" }).fill("0045217790");
  await general.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved").first()).toBeVisible();
  await expect(general.getByText("Unsaved changes")).toHaveCount(0);

  // Deleting asks for the workspace name; Enter confirms once it matches.
  await general.getByRole("button", { name: "Delete workspace" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete Abol Coffee Roasters?" });
  const confirmName = dialog.getByRole("textbox", { name: "Type Abol Coffee Roasters to confirm" });
  await expect(confirmName).toBeFocused();
  await dialog.getByRole("button", { name: "Delete workspace" }).click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Type Abol Coffee Roasters exactly to confirm.",
  );
  await expect(confirmName).toBeFocused();
  await confirmName.fill("Abol Coffee Roasters");
  await confirmName.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.getByText(/workspace would now be deleted/).first()).toBeVisible();
  await expect(general.getByRole("button", { name: "Delete workspace" })).toBeFocused();

  // Switching sections keeps what was saved.
  await nav.getByRole("button", { name: /^Preferences/ }).click();
  await expect(settings.getByRole("region", { name: "Preferences" })).toBeVisible();
  await expect(general).toBeHidden();
  await nav.getByRole("button", { name: /^General/ }).click();
  await expect(general.getByRole("textbox", { name: "Tax ID (TIN)" })).toHaveValue("0045217790");

  expect(await scan(page)).toEqual([]);
});

test("settings page: password, two-step verification and signed-in devices", async ({ page }) => {
  await applyTheme(page, "dark");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/settings");
  const security = example(page, 3);

  // A wrong current password comes back from the pretend API.
  await security.getByLabel("Current password", { exact: true }).fill("not-it");
  await security.getByLabel("New password", { exact: true }).fill("Coffee at Tomoca 42!");
  await security.getByLabel("Confirm new password").fill("Coffee at Tomoca 42!");
  await security.getByRole("button", { name: "Change password" }).click();
  await expect(security.getByText("That's not your current password.").first()).toBeVisible();

  await security.getByLabel("Current password", { exact: true }).fill("abol-roast");
  await security.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Password changed").first()).toBeVisible();
  await expect(security.getByLabel("Current password", { exact: true })).toHaveValue("");

  // Turning two-step verification off asks first.
  const twoFactor = security.getByRole("region", { name: "Two-step verification" });
  await twoFactor.getByRole("button", { name: "Turn off" }).click();
  await page
    .getByRole("alertdialog", { name: "Turn off two-step verification?" })
    .getByRole("button", { name: "Turn off" })
    .click();
  await expect(twoFactor.getByText("Off", { exact: true })).toBeVisible();
  await expect(twoFactor.getByRole("button", { name: "Turn on" })).toBeFocused();

  // Signing out one device keeps focus in the list.
  const devices = security.getByRole("list", { name: "Signed-in devices" });
  await expect(devices.getByRole("listitem")).toHaveCount(4);
  await devices.getByRole("button", { name: "Sign out Safari on iPad" }).click();
  await expect(devices.getByRole("listitem")).toHaveCount(3);
  await expect(devices).toBeFocused();

  await security.getByRole("button", { name: "Sign out of all other devices" }).click();
  await page
    .getByRole("alertdialog", { name: "Sign out of all other devices?" })
    .getByRole("button", { name: "Sign out of all other devices" })
    .click();
  await expect(devices.getByRole("listitem")).toHaveCount(1);
  await expect(devices).toContainText("This device");

  expect(await scan(page)).toEqual([]);
});

test("settings page: notifications roll back a failed change; integrations connect", async ({
  page,
}) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/settings");

  const notifications = example(page, 4);
  const sms = notifications.getByRole("checkbox", { name: "SMS: Invoice paid" });
  await sms.click();
  await expect(sms).toBeChecked();
  await expect(notifications.getByRole("status")).toHaveText("SMS on for Invoice paid");

  // The pretend API refuses this one: the box changes back and the reason shows.
  const refused = notifications.getByRole("checkbox", { name: "SMS: New customer added" });
  await refused.click();
  await expect(
    page.getByText("SMS isn't available for this notification yet.").first(),
  ).toBeVisible();
  await expect(refused).not.toBeChecked();
  await expect(notifications.getByRole("checkbox", { name: "App: Weekly summary" })).toHaveCount(0);

  const integrations = example(page, 6);
  await integrations.getByRole("button", { name: "Connect Abay Bank" }).click();
  await expect(integrations.getByRole("button", { name: "Disconnect Abay Bank" })).toBeVisible();
  await expect(page.getByText("Abay Bank connected").first()).toBeVisible();

  await integrations.getByRole("button", { name: "Disconnect Ledgerline" }).click();
  await page
    .getByRole("alertdialog", { name: "Disconnect Ledgerline?" })
    .getByRole("button", { name: "Disconnect" })
    .click();
  await expect(integrations.getByRole("button", { name: "Connect Ledgerline" })).toBeFocused();

  await integrations.getByRole("searchbox", { name: "Search integrations" }).fill("sms");
  await expect(integrations.getByRole("heading", { level: 3 })).toHaveText(["Meseret SMS"]);
  await integrations.getByRole("searchbox", { name: "Search integrations" }).fill("");
  await integrations
    .getByRole("radiogroup", { name: "Category" })
    .getByText("Accounting", { exact: true })
    .click();
  await expect(integrations.getByRole("heading", { level: 3 })).toHaveText(["Ledgerline", "Hisab"]);

  expect(await scan(page)).toEqual([]);
});

test("settings page: profile photo, plan and usage on a phone", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await openRoute(page, "#/pages/settings");

  const profile = example(page, 2);
  const input = profile.locator("input[type=file]");
  await input.setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("x"),
  });
  await expect(profile.getByRole("alert")).toHaveText("Choose a PNG, JPG or WebP image.");

  await input.setInputFiles({ name: "selam.png", mimeType: "image/png", buffer: pixel });
  await expect(profile.getByRole("alert")).toHaveCount(0);
  await expect(page.getByText("Photo updated").first()).toBeVisible();
  await expect(profile.getByRole("img", { name: "Your profile photo" })).toBeVisible();
  await profile.getByRole("button", { name: "Remove" }).click();
  await expect(profile.getByRole("button", { name: "Upload photo" })).toBeFocused();
  await expect(profile.getByRole("img", { name: "Your profile photo" })).toHaveCount(0);

  const billing = example(page, 7);
  await expect(billing.getByRole("progressbar", { name: "Invoices sent" })).toHaveAttribute(
    "aria-valuenow",
    /^82\.4/,
  );
  await expect(billing.getByText("Limit reached")).toBeVisible();
  await expect(billing.getByRole("link", { name: "PDF of KZ-2026-0112" })).toBeVisible();

  // Canceling keeps focus on the same button, which now offers to keep the plan.
  const cancel = billing.getByRole("button", { name: "Cancel plan" });
  await cancel.click();
  await page
    .getByRole("alertdialog", { name: "Cancel the Growth plan?" })
    .getByRole("button", { name: "Cancel plan" })
    .click();
  await expect(billing.getByText("Canceled", { exact: true })).toBeVisible();
  await expect(billing.getByText(/^Access ends on/)).toBeVisible();
  await expect(billing.getByRole("button", { name: "Keep my plan" })).toBeFocused();

  // Nothing on the page scrolls sideways at phone width.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  expect(await scan(page)).toEqual([]);
});

test("confirm dialog: type to confirm", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/components/confirm-dialog");
  const demo = page
    .locator("figure:has(> figcaption)")
    .filter({ has: page.getByRole("button", { name: "Delete workspace" }) })
    .first();
  await demo.getByRole("button", { name: "Delete workspace" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete Abol Coffee Roasters?" });
  const field = dialog.getByRole("textbox", { name: "Type Abol Coffee Roasters to confirm" });
  await expect(field).toBeFocused();
  expect(await scan(page)).toEqual([]);
  await field.fill("Abol Coffee Roasters");
  await dialog.getByRole("button", { name: "Delete workspace" }).click();
  await expect(dialog.getByRole("button", { name: "Delete workspace" })).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(dialog).toBeHidden();
  await expect(demo.getByRole("button", { name: "Delete workspace" })).toBeFocused();
});
