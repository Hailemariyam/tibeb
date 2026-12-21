import { expect, test } from "@playwright/test";
import { applyTheme, openRoute } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await applyTheme(page, "light");
});

test("the components overview filters by name and description", async ({ page }) => {
  await openRoute(page, "#/components");
  const main = page.locator("#main");
  const filter = main.getByRole("searchbox", { name: "Filter components" });
  await filter.fill("calendar");
  await expect(main.getByRole("link", { name: /^Date picker/ })).toBeVisible();
  await expect(main.getByRole("link", { name: /^Button\b/ })).toHaveCount(0);
  await expect(main.getByText(/^\d+ of \d+ components$/)).toBeVisible();

  await filter.fill("zzzz");
  await expect(main.getByRole("heading", { name: "No components match" })).toBeVisible();

  await filter.fill("");
  await main.getByRole("link", { name: /^Date picker/ }).click();
  await expect(page.locator("#page-title")).toHaveText("Date picker");
});

test("Copy page puts the page's Markdown on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openRoute(page, "#/components/button");
  await page.getByRole("button", { name: "Copy page" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(markdown).toMatch(/^# Button\n/);
  expect(markdown).toContain('import { Button } from "@tibeb-ui/ui";');
  expect(markdown).toContain("## Accessibility");

  await page.getByRole("button", { name: "More page actions" }).click();
  await expect(page.getByRole("menuitem", { name: "Open in Claude" })).toHaveAttribute(
    "href",
    /^https:\/\/claude\.ai\/new\?q=.*md%2Fcomponents%2Fbutton\.md/,
  );
});

test("llms.txt lists every page as Markdown", async ({ request }) => {
  const index = await request.get("./llms.txt");
  expect(index.ok()).toBe(true);
  const text = await index.text();
  expect(text).toMatch(/^# TIBEB\n/);
  expect(text).toContain("md/components/date-picker.md");

  const page = await request.get("./md/components/date-picker.md");
  expect(page.ok()).toBe(true);
  expect(await page.text()).toContain("| `calendar` |");
});
