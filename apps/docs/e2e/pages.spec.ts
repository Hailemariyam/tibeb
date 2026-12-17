import { expect, test } from "@playwright/test";
import { applyTheme, example, openRoute, scan, type Dir } from "./helpers.js";

test("sign in: errors, success and router links that stay in the app", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/pages/authentication");
  const login = example(page, 0);
  const url = page.url();

  await login.getByLabel("Password", { exact: true }).fill("wrong-password");
  await login.getByRole("button", { name: "Sign in" }).click();
  await expect(login.getByRole("alert")).toContainText("don't match");
  expect(await scan(page, { include: "[data-slot=auth-layout]" })).toEqual([]);

  await login.getByLabel("Password", { exact: true }).fill("tibeb-demo");
  await login.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByText("Welcome back, selam.bekele@example.com.", { exact: true }),
  ).toBeVisible();

  // Links render the router link from LinkProvider, so nothing reloads.
  await login.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page.getByText("Opens /forgot-password", { exact: true })).toBeVisible();
  expect(page.url()).toBe(url);
});

test("account recovery: every step moves focus to its heading", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/authentication");
  const recovery = example(page, 9);
  await recovery.scrollIntoViewIfNeeded();

  await recovery.getByLabel("Email, phone or username").fill("selam.bekele@example.com");
  await recovery.getByRole("button", { name: "Continue" }).click();
  await expect(
    recovery.getByRole("heading", { name: "How should we confirm it's you?" }),
  ).toBeFocused();

  await recovery.getByText(/^Text \+251/).click();
  await recovery.getByRole("button", { name: "Send code" }).click();
  await expect(recovery.getByRole("heading", { name: "Enter your code" })).toBeFocused();

  await recovery.getByRole("textbox", { name: "Verification code" }).pressSequentially("246810");
  await expect(recovery.getByRole("heading", { name: "It's you" })).toBeFocused();
  await expect(recovery.getByRole("link", { name: "Choose a new password" })).toBeVisible();
  expect(await scan(page, { include: "[data-slot=account-recovery-page]" })).toEqual([]);
});

for (const dir of ["ltr", "rtl"] as Dir[]) {
  test(`auth layout puts the brand panel at the end of the line (${dir})`, async ({ page }) => {
    await applyTheme(page, "light", "modern-saas", dir);
    await openRoute(page, "#/pages/layouts");
    const layout = example(page, 1).locator("[data-slot=auth-layout]");
    const main = await layout.locator("[data-slot=auth-layout-main]").boundingBox();
    const aside = await layout.locator("[data-slot=auth-layout-aside]").boundingBox();
    expect(main && aside).toBeTruthy();
    if (!main || !aside) return;
    expect(dir === "ltr" ? aside.x > main.x : aside.x < main.x).toBe(true);
    expect(await scan(page, { include: "[data-slot=auth-layout]" })).toEqual([]);
  });
}

test("error states stay accessible after interaction", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/authentication");

  const otp = example(page, 4);
  await otp.getByRole("textbox", { name: "Verification code" }).pressSequentially("111111");
  await expect(otp.getByRole("alert")).toContainText("isn't right");
  // The field was disabled while checking; focus comes back, so the next code can be typed.
  await page.keyboard.type("246810");
  await expect(otp.getByRole("button", { name: "Verified" })).toBeVisible();

  const authError = example(page, 8);
  await authError.getByRole("combobox", { name: "Error" }).click();
  await page.getByRole("option", { name: "Provider failed" }).click();
  await authError.getByText("Technical details").click();
  await expect(authError.getByText("oauth_state_mismatch")).toBeVisible();
  expect(await scan(page)).toEqual([]);

  await openRoute(page, "#/pages/errors");
  const offline = example(page, 4);
  await expect(offline.getByRole("heading", { name: "You're offline" })).toBeVisible();
  await offline.getByRole("switch", { name: "Connected" }).click();
  await expect(offline.getByRole("status")).toHaveText("You're back online");
  const forbidden = example(page, 1);
  await forbidden.getByRole("button", { name: "Request access" }).click();
  await expect(forbidden.getByRole("status")).toContainText("Request sent");
  expect(await scan(page)).toEqual([]);
});
