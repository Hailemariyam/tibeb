import { expect, test } from "@playwright/test";
import { applyTheme, openRoute, scan } from "./helpers.js";

for (const mode of ["light", "dark"] as const) {
  test(`rich text editor loads TinyMCE, formats text and submits (${mode})`, async ({ page }) => {
    await applyTheme(page, mode);
    await openRoute(page, "#/components/rich-text-editor");
    const editor = page.locator("[data-slot=rich-text-editor]").first();
    await expect(editor.locator(".tox-tinymce")).toBeVisible({ timeout: 20_000 });
    const frame = editor.locator("iframe");
    await expect(frame).toHaveAttribute("title", "Credit memo");
    await expect(frame).toHaveAttribute("aria-describedby", /.+/);
    const body = page.frameLocator("[data-slot=rich-text-editor] iframe").first().locator("body");
    await expect(body.locator("h2")).toHaveText("Recommendation");

    // The text area and the toolbar take the theme's surface in each mode.
    const brightness = (color: string) => {
      const [r = 0, g = 0, b = 0] = (color.match(/\d+(\.\d+)?/g) ?? []).map(Number);
      return (r + g + b) / 3;
    };
    const bodyColor = await body.evaluate((element) => getComputedStyle(element).backgroundColor);
    const toolbarColor = await editor
      .locator(".tox-toolbar__primary")
      .first()
      .evaluate((element) => getComputedStyle(element).backgroundColor);
    for (const color of [bodyColor, toolbarColor]) {
      if (mode === "dark") expect(brightness(color)).toBeLessThan(80);
      else expect(brightness(color)).toBeGreaterThan(200);
    }

    await body.click();
    await page.keyboard.press("Control+End");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Control+b");
    await page.keyboard.type("Decision due Friday.");
    await expect(body.locator("strong", { hasText: "Decision due Friday." })).toBeVisible();
    await expect(editor.getByText(/\d+ \/ 1,200 characters/)).toBeVisible();

    // The toolbar is reached with Alt+F10 and returns with Escape.
    await page.keyboard.press("Alt+F10");
    await expect(
      editor
        .locator(".tox-toolbar__primary button:focus, .tox-toolbar__primary [tabindex='0']:focus")
        .first(),
    ).toBeFocused();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Save memo" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: /characters of HTML submitted/ }),
    ).toBeVisible();
    expect(await scan(page, { include: "[data-slot=rich-text-editor]" })).toEqual([]);
  });
}

test("color picker moves with the keyboard and picks a named swatch", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/components/color-picker");
  const trigger = page.getByRole("combobox", { name: "Branch accent color" });
  await expect(trigger).toContainText("#0a7d4f");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Branch accent color" });
  const saturation = dialog.getByRole("slider", { name: "Saturation" });
  await expect(saturation).toBeFocused();
  expect(await scan(page, { include: "[data-slot=color-picker-content]" })).toEqual([]);

  await page.keyboard.press("Shift+ArrowLeft");
  await page.keyboard.press("ArrowDown");
  await expect(trigger).not.toContainText("#0a7d4f");
  await expect(saturation).toHaveAttribute("aria-valuetext", /%, .*green/);

  await dialog.getByRole("button", { name: "Abay blue, #1D5FD1" }).click();
  await expect(dialog.getByRole("button", { name: "Abay blue, #1D5FD1" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(dialog.getByRole("textbox", { name: "Hex" })).toHaveValue("#1D5FD1");
  await page.keyboard.press("Escape");
  await expect(trigger).toContainText("#1d5fd1");
  await expect(trigger).toBeFocused();
});

test("cascading select drills through levels and searches every level", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/components/cascading-select");
  const trigger = page.getByRole("combobox", { name: "Business location" });
  await expect(trigger).toHaveText("Amhara / Bahir Dar Special Zone / Tana");
  await trigger.click();
  await expect(page.getByRole("option", { name: "Tana" })).toHaveAttribute("aria-selected", "true");
  expect(await scan(page, { include: "[data-slot=cascading-select-content]" })).toEqual([]);

  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("status").filter({ hasText: "First level" })).toBeAttached();
  await page.getByRole("option", { name: /^Oromia/ }).click();
  await page.getByRole("option", { name: /^East Shewa/ }).click();
  await page.getByRole("option", { name: "Adama" }).click();
  await expect(trigger).toHaveText("Oromia / East Shewa / Adama");

  await trigger.click();
  await page.getByRole("combobox", { name: "Search locations" }).fill("ባሕር ዳር");
  await expect(page.getByRole("listbox").getByRole("option").first()).toContainText(
    "Bahir Dar Special Zone /",
  );
  await page.getByRole("option", { name: /Gish Abay$/ }).click();
  await expect(trigger).toHaveText("Amhara / Bahir Dar Special Zone / Gish Abay");
});

test("rating is a radio group that validates and clears", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/components/rating");
  const service = page.getByRole("radiogroup", { name: /How was the service/ });
  await page.getByRole("button", { name: "Send feedback" }).click();
  await expect(page.getByText("Choose from 1 to 5 stars.", { exact: true })).toBeVisible();
  await expect(service).toHaveAttribute("aria-invalid", "true");

  await service.getByRole("radio", { name: "1 star, Poor" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(service.getByRole("radio", { name: "4 stars, Very good" })).toBeChecked();
  await expect(service.getByText("Very good")).toBeVisible();
  await expect(page.getByText("Choose from 1 to 5 stars.", { exact: true })).toBeHidden();

  const wait = page.getByRole("radiogroup", { name: "How was the waiting time?" });
  const thirdStar = wait.locator("label").nth(2);
  const box = await thirdStar.boundingBox();
  if (!box) throw new Error("No star");
  expect(box.width).toBeGreaterThanOrEqual(24);
  await page.mouse.click(box.x + box.width * 0.25, box.y + box.height / 2);
  await expect(wait.getByRole("radio", { name: "2.5 stars" })).toBeChecked();
  await page.keyboard.press("Delete");
  await expect(wait.getByRole("radio", { name: "2.5 stars" })).not.toBeChecked();

  await page.getByRole("button", { name: "Send feedback" }).click();
  await expect(
    page.getByText("Thank you. Service 4, wait not rated.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: "4.7 out of 5 stars" })).toBeVisible();
  expect(await scan(page, { include: "form" })).toEqual([]);
});

test("navigation menu opens panels under the triggers from the keyboard", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/components/navigation-menu");
  const nav = page.getByRole("navigation", { name: "Bank sections" });
  const loans = nav.getByRole("button", { name: "Loans" });
  await loans.focus();
  await page.keyboard.press("Enter");
  await expect(loans).toHaveAttribute("aria-expanded", "true");
  const calculator = nav.getByRole("link", { name: /Loan calculator/ });
  await expect(calculator).toBeVisible();

  // The shared panel opens right under the row of triggers.
  const trigger = await loans.boundingBox();
  const panel = await page.locator("[data-slot=navigation-menu-viewport]").first().boundingBox();
  if (!trigger || !panel) throw new Error("No layout");
  expect(panel.y - (trigger.y + trigger.height)).toBeLessThan(16);
  expect(panel.y).toBeGreaterThan(trigger.y);
  // Radix adds an aria-hidden focus proxy after an open trigger. It never keeps focus: Tab onto
  // it moves focus into the panel at once (checked below), so it is left out of the scan.
  expect(
    await scan(page, {
      include: "nav[aria-label='Bank sections']",
      exclude: "[data-slot=navigation-menu-item] > span[aria-hidden='true'][tabindex='0']",
    }),
  ).toEqual([]);

  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: /SME loans/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(loans).toHaveAttribute("aria-expanded", "false");
  await expect(loans).toBeFocused();
  await expect(nav.getByRole("link", { name: "Branches" })).toHaveAttribute("aria-current", "page");
});

test("tree view follows the tree pattern and loads children", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/components/tree-view");
  const tree = page.getByRole("tree", { name: "Branch documents" });
  const selected = tree.getByRole("treeitem", { name: "Application.pdf" }).first();
  await expect(selected).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Tab");
  await selected.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(tree.getByRole("treeitem", { name: "LA-2047 Abebe Kebede Trading" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(
    tree.getByRole("treeitem", { name: "LA-2047 Abebe Kebede Trading" }),
  ).toHaveAttribute("aria-expanded", "false");

  await page.keyboard.press("a");
  const archive = tree.getByRole("treeitem", { name: "Archive (2010–2015 E.C.)" });
  await expect(archive).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tree.getByRole("treeitem", { name: "2015 E.C." })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(tree.getByRole("treeitem", { name: "2015 E.C." })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("2015 E.C.", { exact: true }).last()).toBeVisible();

  const permissions = page.getByRole("tree", { name: "Permissions for the Loan officer role" });
  const decide = permissions.getByRole("treeitem", { name: "Decide" });
  await expect(decide).toHaveAttribute("aria-checked", "mixed");
  await decide.click({ position: { x: 120, y: 12 } });
  await expect(decide).toHaveAttribute("aria-checked", "true");
  expect(await scan(page, { include: "[data-slot=tree-view]" })).toEqual([]);
});

test("virtualized list renders a window of rows, jumps and loads pages", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/components/virtualized-list");
  const region = page.getByRole("region", { name: "Account transactions" });
  const rows = region.getByRole("listitem");
  expect(await rows.count()).toBeLessThan(40);
  await expect(rows.first()).toHaveAttribute("aria-setsize", "10000");

  await page.getByRole("textbox", { name: "Go to transaction number" }).fill("4210");
  await page.getByRole("button", { name: "Go" }).click();
  await expect(region.getByText("TX-04210", { exact: false })).toBeVisible();

  await region.focus();
  await expect(region).toBeFocused();

  const customers = page.getByRole("region", { name: "Customers" });
  await customers.hover();
  await page.mouse.wheel(0, 4000);
  await expect(page.getByText("60 of 240 customers loaded.", { exact: false })).toBeVisible({
    timeout: 5000,
  });
  await expect(
    page.getByRole("status").filter({ hasText: "30 more loaded, 60 of 240 shown" }),
  ).toBeAttached();
  expect(await scan(page, { include: "[data-slot=virtualized-list]" })).toEqual([]);
});

test("image gallery lightbox moves with keys and returns focus", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/components/image-gallery");
  const gallery = page.getByRole("list", { name: "Shiro Meda market products" });
  await gallery.getByRole("button", { name: /^Woven mesob basket/ }).click();
  const dialog = page.getByRole("dialog", { name: "Shiro Meda market products" });
  await expect(dialog.getByText("4 of 8", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Next image" })).toBeFocused();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("5 of 8", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("status")).toHaveText(/^Image 5 of 8: Black clay jebena/);
  await page.keyboard.press("End");
  await expect(dialog.getByText("8 of 8", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(gallery.getByRole("button", { name: /^Three bowls seen from above/ })).toBeFocused();
});
