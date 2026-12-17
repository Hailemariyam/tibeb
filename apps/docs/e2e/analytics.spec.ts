import { expect, test } from "@playwright/test";
import { applyTheme, example, openRoute, scan } from "./helpers.js";

// Intl puts thin spaces around the range dash, so ranges are matched with \s.
const range = (text: string) => text.replaceAll(" – ", String.raw`\s–\s`);

test("analytics page: presets, comparison and a custom range reload the figures", async ({
  page,
}) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/analytics");
  const report = example(page, 0);
  const status = report.locator("[data-slot=analytics-period]");
  const collected = report.getByRole("group", { name: "Collected", exact: true });

  await expect(status).toHaveText(
    new RegExp(range("^Nov 17 – Dec 16, 2026, compared with Oct 18 – Nov 16, 2026$")),
  );
  await expect(collected).toContainText("vs previous period");
  const month = await collected.textContent();

  // The presets are radio buttons: arrow keys change the period.
  await report.getByRole("radio", { name: "Last 30 days" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(report.getByRole("radio", { name: "Last 7 days" })).toBeChecked();
  await expect(status).toContainText("Updating…");
  await expect(status).toHaveText(
    new RegExp(range("^Dec 10 – 16, 2026, compared with Dec 3 – 9, 2026$")),
  );
  await expect(collected).not.toHaveText(month!);

  await report.getByRole("combobox", { name: "Compare with" }).click();
  await page.getByRole("option", { name: "Same period last year" }).click();
  await expect(status).toHaveText(
    new RegExp(range("^Dec 10 – 16, 2026, compared with Dec 10 – 16, 2025$")),
  );
  await expect(collected).toContainText("vs same period last year");
  await expect(report.getByRole("figure", { name: "Collected so far" })).toContainText(
    "Same period last year",
  );

  await report.getByRole("combobox", { name: "Compare with" }).click();
  await page.getByRole("option", { name: "No comparison" }).click();
  await expect(status).toHaveText(new RegExp(range("^Dec 10 – 16, 2026$")));
  await expect(collected).not.toContainText("vs ");

  // A custom range checks no preset.
  await report.getByRole("combobox", { name: "Custom range" }).click();
  await page
    .getByRole("button", { name: /^Tuesday, December 1, 2026/ })
    .last()
    .click();
  await page
    .getByRole("button", { name: /^Thursday, December 10, 2026/ })
    .last()
    .click();
  await expect(status).toHaveText(new RegExp(range("^Dec 1 – 10, 2026$")));
  await expect(report.getByRole("radio", { checked: true })).toHaveCount(0);

  expect(await scan(page)).toEqual([]);
});

test("analytics page: export, refresh and the city breakdown", async ({ page }) => {
  await applyTheme(page, "dark");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/analytics");
  const report = example(page, 0);

  const exportButton = report.getByRole("button", { name: "Export" });
  await exportButton.click();
  const download = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toBe("collections-2026-11-17-to-2026-12-16.csv");
  await expect(page.getByText(/^Downloaded the report for Nov 17/).first()).toBeVisible();

  await exportButton.click();
  await page.getByRole("menuitem", { name: "Email PDF report" }).click();
  await expect(report.getByRole("button", { name: "Exporting…" })).toBeDisabled();
  await expect(page.getByText("The PDF report is on its way to your inbox.").first()).toBeVisible();
  await expect(exportButton).toBeEnabled();

  const refresh = report.getByRole("button", { name: "Refresh" });
  await refresh.click();
  await expect(report.getByRole("button", { name: "Refreshing…" })).toBeVisible();
  await expect(report.getByText("Updated just now")).toBeVisible();

  const cities = report.getByRole("region", { name: "Collected by city" });
  await expect(cities.getByRole("listitem")).toHaveCount(5);
  await expect(cities.getByRole("listitem").first()).toContainText(/Addis Ababa.*of the total/);
  const more = cities.getByRole("button", { name: "Show all 8" });
  await more.click();
  await expect(cities.getByRole("listitem")).toHaveCount(8);
  await expect(cities.getByRole("button", { name: "Show fewer" })).toBeFocused();

  const customers = report.getByRole("region", { name: "Top customers" });
  await expect(customers.getByRole("row")).toHaveCount(9);
  await expect(customers.getByRole("button", { name: "Next page" })).toHaveCount(0);

  expect(await scan(page)).toEqual([]);
});

test("analytics page states: loading and a load error", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/pages/analytics");
  const states = example(page, 1);

  await expect(states.getByText("Loading figures…")).toBeAttached();
  await expect(states.getByRole("group", { name: "Collected", exact: true })).toHaveAttribute(
    "aria-busy",
    "true",
  );
  expect(await scan(page)).toEqual([]);

  await states.getByRole("radio", { name: "Load error" }).click();
  await expect(states.getByRole("alert")).toContainText("The report service didn't respond.");
  await states.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Trying again…").first()).toBeVisible();
  // The period stays, so another one can be tried.
  await expect(states.getByRole("radiogroup", { name: "Period" })).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test("segmented control: arrow keys, disabled options and a field label", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/components/segmented-control");
  const basic = example(page, 0);
  await basic.getByRole("radio", { name: "Last 30 days" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(basic.getByRole("radio", { name: "Last 90 days" })).toBeChecked();
  await expect(basic.getByText("Showing last 90 days")).toBeVisible();

  const field = example(page, 1);
  await expect(field.getByRole("radiogroup", { name: "Theme" })).toHaveAccessibleDescription(
    "System follows your device's setting.",
  );
  const layout = field.getByRole("radiogroup", { name: "Invoice layout" });
  await layout.getByText("Compact").click();
  await page.keyboard.press("ArrowRight");
  // Branded is disabled, so the arrow wraps to the first option.
  await expect(layout.getByRole("radio", { name: "Classic" })).toBeChecked();
  expect(await scan(page)).toEqual([]);
});
