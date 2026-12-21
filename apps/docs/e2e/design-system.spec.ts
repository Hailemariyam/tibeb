import { expect, test, type Page } from "@playwright/test";
import { applyTheme, openRoute, readRoutes, ROUTE_PARTS, routePart, scan } from "./helpers.js";

// The right-to-left tests visit several pages each; the budget leaves room for a busy machine.
test.describe.configure({ timeout: 300_000 });

const rootVariable = (page: Page, name: string) =>
  page.evaluate(
    (variable) => getComputedStyle(document.documentElement).getPropertyValue(variable).trim(),
    name,
  );

for (let part = 0; part < ROUTE_PARTS; part++) {
  test(`every page works right to left: WCAG 2.2 AA and no sideways overflow (part ${part + 1} of ${ROUTE_PARTS})`, async ({
    page,
  }) => {
    await applyTheme(page, "light", "modern-saas", "rtl");
    const routes = routePart(await readRoutes(page), part);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    for (const route of routes) {
      await test.step(route, async () => {
        await openRoute(page, route);
        expect.soft(await scan(page), `${route} (rtl)`).toEqual([]);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect.soft(overflow, `${route} scrolls sideways`).toBeLessThanOrEqual(1);
      });
    }
  });
}

test("arrow keys follow the reading direction", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/foundations/direction");
  const example = page.locator("figure").first();
  const scope = example.locator("[data-slot=direction-scope]");
  await expect(scope).toHaveAttribute("dir", "rtl");
  await expect(scope).toHaveAttribute("lang", "ar");

  // The radio group: in Arabic, the left arrow moves to the next option.
  const standard = example.getByRole("radio", { name: "عادي، من ٣ إلى ٥ أيام" });
  await standard.focus();
  // Radix checks the radio that receives focus while the arrow key is still down, so hold it
  // for a moment as a person would.
  await page.keyboard.press("ArrowLeft", { delay: 100 });
  await expect(example.getByRole("radio", { name: "سريع، في اليوم التالي" })).toBeChecked();

  // The slider starts on the right, so the left arrow increases it.
  const tip = example.getByRole("slider", { name: "إكرامية المندوب" });
  await tip.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(tip).toHaveAttribute("aria-valuenow", "15");

  // In English the same keys go the other way.
  await example.getByRole("button", { name: "English (left to right)" }).click();
  await expect(scope).toHaveAttribute("dir", "ltr");
  const englishTip = example.getByRole("slider", { name: "Courier tip" });
  await englishTip.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(englishTip).toHaveAttribute("aria-valuenow", "10");
});

test("the whole site switches direction from the Customize menu", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/components/tabs");
  await page.getByText("Customize", { exact: true }).click();
  await page.getByLabel("Direction").selectOption("rtl");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

  // Radix-based tabs get the direction too: the left arrow moves to the next tab.
  const tabs = page.locator("figure").first().getByRole("tab");
  await tabs.first().click();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.nth(1)).toBeFocused();

  // The choice is stored with the other theme settings.
  const stored = await page.evaluate(() => localStorage.getItem("tibeb-docs-theme"));
  expect(JSON.parse(stored ?? "{}")).toMatchObject({ dir: "rtl" });
});

test("the theme builder previews, audits, exports and applies a brand", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/getting-started/theme-builder");
  const preview = page.locator("[data-theme=brand]");
  const sendInvoice = preview.getByRole("button", { name: "Send invoice" });
  await expect(page.getByRole("status").filter({ hasText: "contrast checks" })).toContainText(
    "All 92 contrast checks pass",
  );

  // A brand color from the swatches updates the preview and the exported code, not the site.
  await page.getByRole("combobox", { name: "Primary" }).click();
  await page
    .getByRole("dialog", { name: "Primary" })
    .getByRole("button", { name: /^Enset green/ })
    .click();
  await page.keyboard.press("Escape");
  await expect(sendInvoice).toHaveCSS("background-color", "rgb(10, 125, 79)");
  await expect(page.getByRole("region", { name: "Theme configuration" })).toContainText(
    'primary: "#0A7D4F"',
  );
  expect(await rootVariable(page, "--tb-primary")).toBe("#171717");

  // Type and border tokens.
  await page.getByRole("combobox", { name: "Base text size" }).click();
  await page.getByRole("option", { name: "17 px" }).click();
  await page.getByRole("combobox", { name: "Border width" }).click();
  await page.getByRole("option", { name: "2 px" }).click();
  await expect(sendInvoice).toHaveCSS("font-size", `${17 * 0.875}px`);

  await page.getByRole("button", { name: "Apply to this site" }).click();
  await expect(page.getByText("Theme applied to the documentation site").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Applied to this site" })).toBeDisabled();

  // Every page now uses the brand, and it survives a reload: no component was edited.
  await openRoute(page, "#/components/button");
  expect(await rootVariable(page, "--tb-primary")).toBe("#0A7D4F");
  expect(await rootVariable(page, "--tb-font-size")).toBe("1.0625rem");
  await expect(page.locator("body")).toHaveCSS("font-size", "17px");
  await expect(page.locator("figure").first()).toHaveCSS("border-top-width", "2px");
  expect(await scan(page)).toEqual([]);

  await page.getByText("Customize", { exact: true }).click();
  await expect(
    page.getByText("Brand colors and type from the theme builder are applied."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset to defaults" }).click();
  expect(await rootVariable(page, "--tb-primary")).toBe("#171717");
});

test("the theme builder warns before applying colors that fail contrast", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/getting-started/theme-builder");
  await page.getByRole("combobox", { name: "Warning" }).click();
  const hex = page.getByRole("dialog", { name: "Warning" }).getByRole("textbox", { name: "Hex" });
  // Amber-300: a pleasant fill, but far too light for warning text on white.
  await hex.fill("#FCD34D");
  await hex.press("Enter");
  await page.keyboard.press("Escape");
  const status = page.getByRole("status").filter({ hasText: "contrast checks" });
  await expect(status).toContainText("fail WCAG 2.2 AA");
  await expect(page.getByRole("region", { name: "Failing contrast checks" })).toContainText(
    "warningEmphasis",
  );

  await page.getByRole("button", { name: "Apply to this site" }).click();
  const dialog = page.getByRole("alertdialog", {
    name: "Apply a theme that fails contrast checks?",
  });
  await expect(dialog).toBeVisible();
  expect(await scan(page, { include: "[role=alertdialog]" })).toEqual([]);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  expect(await rootVariable(page, "--tb-warning")).not.toBe("#FCD34D");
});

test("custom modes recolor a scope and pass WCAG 2.2 AA", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/getting-started/theming");
  const example = page
    .locator("figure")
    .filter({ has: page.getByRole("group", { name: "Reading mode" }) });
  const scope = example.locator("[data-mode]").first();

  for (const [mode, background, scheme] of [
    ["Sepia", "rgb(245, 238, 220)", "light"],
    ["Midnight", "rgb(0, 0, 0)", "dark"],
    ["Dark", null, "dark"],
    ["Light", null, "light"],
  ] as const) {
    await test.step(mode, async () => {
      await example.getByRole("button", { name: mode, exact: true }).click();
      await expect(scope).toHaveAttribute("data-mode", mode.toLowerCase());
      await expect(scope).toHaveClass(new RegExp(`\\b${scheme}\\b`));
      if (background) await expect(scope).toHaveCSS("background-color", background);
      expect(await scan(page, { include: "figure [data-mode]" }), mode).toEqual([]);
    });
  }
});

test("keyboard focus draws a visible outline on buttons, links and triggers", async ({ page }) => {
  await applyTheme(page, "light");
  // Tailwind v4's outline-none sets --tw-outline-style: none, which outline-2 then reads. Each
  // focus ring therefore also needs outline-solid, or it silently draws nothing.
  for (const [route, role, name] of [
    ["#/components/button", "button", "Primary"],
    ["#/components/link", "link", /./],
    ["#/components/dropdown-menu", "button", /./],
    ["#/components/accordion", "button", "What does delivery cost?"],
    ["#/components/menubar", "menuitem", "File"],
  ] as const) {
    await test.step(route, async () => {
      await openRoute(page, route);
      const target = page.locator("#main figure").getByRole(role, { name }).first();
      await target.focus();
      // Focus from the keyboard, so :focus-visible applies as it would for a person.
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(target).toBeFocused();
      const outline = await target.evaluate((element) => {
        const style = getComputedStyle(element);
        return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth) };
      });
      expect(outline.style, `${route} outline style`).not.toBe("none");
      expect(outline.width, `${route} outline width`).toBeGreaterThanOrEqual(2);
    });
  }
});
