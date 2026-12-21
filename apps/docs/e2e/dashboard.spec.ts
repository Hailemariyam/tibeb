import { expect, test, type Locator, type Page } from "@playwright/test";
import { applyTheme, openRoute, scan } from "./helpers.js";

/** The nth dashboard example on the page. */
function dashboardAt(page: Page, index = 0): Locator {
  return page.locator("[data-slot=dashboard]").nth(index);
}

for (const mode of ["light", "dark"] as const) {
  test(`lending dashboard navigates, opens sections and collapses the sidebar (${mode})`, async ({
    page,
  }) => {
    await applyTheme(page, mode);
    await openRoute(page, "#/dashboard");
    const app = dashboardAt(page);
    const nav = app.getByRole("navigation", { name: "Main" });

    await expect(nav.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    // Access rules: a branch manager manages the team but is not an auditor.
    await expect(nav.getByRole("link", { name: "Team" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Audit log" })).toHaveCount(0);
    await expect(nav.getByRole("link", { name: /NBE directives.*new tab/ })).toHaveAttribute(
      "target",
      "_blank",
    );

    await nav.getByRole("link", { name: /^Applications/ }).click();
    await expect(app.getByRole("heading", { level: 1, name: "Applications" })).toBeVisible();
    await expect(app.locator("[data-slot=dashboard-main]")).toBeFocused();

    const loans = nav.getByRole("button", { name: "Loans" });
    await expect(loans).toHaveAttribute("aria-expanded", "false");
    await loans.click();
    await expect(loans).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link", { name: "Written off" })).toHaveCount(0);
    await nav.getByRole("link", { name: /^Overdue/ }).click();
    const crumbs = app.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link", { name: "Loans" })).toBeVisible();
    await expect(crumbs.getByText("Overdue")).toHaveAttribute("aria-current", "page");

    const collapse = app.getByRole("button", { name: "Collapse sidebar" });
    await collapse.click();
    const expand = app.getByRole("button", { name: "Expand sidebar" });
    await expect(expand).toBeFocused();
    // Icons only, with full names kept for assistive technology.
    await expect(nav.getByRole("link", { name: /^Applications/ })).toBeVisible();
    await nav.getByRole("link", { name: "Customers" }).hover();
    await expect(page.getByRole("tooltip", { name: "Customers" })).toBeVisible();
    expect(await scan(page, { include: "[data-slot=dashboard]" })).toEqual([]);
    await expand.click();
    await expect(app.getByRole("button", { name: "Collapse sidebar" })).toBeVisible();
  });
}

test("search finds pages by section and runs actions", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard");
  const app = dashboardAt(page);

  await app.getByRole("button", { name: "Search", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("combobox").fill("overdue");
  await expect(dialog.getByRole("option", { name: /Loans \/ Overdue/ })).toBeVisible();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(app.getByRole("heading", { level: 1, name: "Overdue" })).toBeVisible();
  await expect(app.locator("[data-slot=dashboard-main]")).toBeFocused();

  await app.getByRole("button", { name: "Search", exact: true }).click();
  await dialog.getByRole("combobox").fill("invite");
  await dialog.getByRole("option", { name: "Invite a loan officer" }).click();
  await expect(app.getByRole("heading", { level: 1, name: "Team" })).toBeVisible();
});

test("notifications count unread, mark them read and navigate", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard");
  const app = dashboardAt(page);

  await app.getByRole("button", { name: "Notifications, 2 unread" }).click();
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await expect(panel).toBeVisible();
  await expect(panel.getByText("2 unread")).toBeVisible();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  await panel.getByRole("link", { name: /3 repayments failed on telebirr/ }).click();
  await expect(panel).toBeHidden();
  await expect(app.getByRole("heading", { level: 1, name: "Overdue" })).toBeVisible();

  const trigger = app.getByRole("button", { name: "Notifications, 1 unread" });
  await trigger.click();
  await panel.getByRole("button", { name: "Mark all as read" }).click();
  await expect(app.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
});

test("new notifications are announced", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard/header");
  await page.getByRole("button", { name: "Simulate a payment" }).click();
  await expect(page.getByRole("button", { name: "Notifications, 3 unread" })).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: /New notification: ETB.+ received from/ }),
  ).toBeAttached();
});

test("user menu and workspace switcher work from the keyboard", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard");
  const app = dashboardAt(page);

  const account = app.getByRole("button", { name: "Account: Hana Tesfaye" });
  await account.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu");
  await expect(menu.getByText("hana.tesfaye@kaleb.example")).toBeVisible();
  expect(await scan(page, { include: "[role=menu]" })).toEqual([]);
  await menu.getByRole("menuitem", { name: "Profile" }).click();
  // A hidden navigation item: not in the sidebar, but named in the breadcrumbs.
  await expect(app.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
  const crumbs = app.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumbs.getByRole("link", { name: "Settings" })).toBeVisible();

  await app.getByRole("button", { name: /^Workspace: Addis Ababa region/ }).click();
  await page.getByRole("menuitemradio", { name: /Sidama region/ }).click();
  await expect(app.getByRole("button", { name: /^Workspace: Sidama region/ })).toBeFocused();
});

test("on a phone, navigation opens in a drawer and focus moves to the new page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard");
  const app = dashboardAt(page);
  await expect(app.getByRole("navigation", { name: "Main" })).toBeHidden();

  const menuButton = app.getByRole("button", { name: "Open navigation" });
  await menuButton.click();
  const drawer = page.getByRole("dialog", { name: /Kaleb Lending/ });
  await expect(drawer).toBeVisible();
  // The open drawer hides the rest of the page from assistive technology, so find it by CSS.
  await expect(app.locator('button[aria-haspopup="dialog"]').first()).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  await drawer.getByRole("link", { name: "Customers" }).click();
  await expect(drawer).toBeHidden();
  await expect(app.getByRole("heading", { level: 1, name: "Customers" })).toBeVisible();
  await expect(app.locator("[data-slot=dashboard-main]")).toBeFocused();

  // Closing without choosing a page returns focus to the menu button.
  await menuButton.click();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(menuButton).toBeFocused();
});

test("one navigation configuration renders in every layout", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard/layouts");
  const app = dashboardAt(page);
  const choose = async (label: string) => {
    await page.getByRole("combobox", { name: "Layout" }).click();
    await page.getByRole("option", { name: label }).click();
    await expect(app.locator("pre")).toContainText('"type"');
  };

  await choose("Mini sidebar");
  await expect(app.getByRole("link", { name: /^Admissions/ })).toBeHidden();
  await expect(app.getByRole("button", { name: "Collapse sidebar" })).toHaveCount(0);

  await choose("Horizontal navigation");
  const header = app.locator("[data-slot=dashboard-header]");
  await expect(header.getByRole("navigation", { name: "Main" })).toBeVisible();
  await header.getByRole("button", { name: "Students" }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: /^Admissions/ })).toBeVisible();
  await page.keyboard.press("Escape");

  await choose("Topbar with sections");
  await expect(header.getByRole("link", { name: "Students" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  const pages = app.getByRole("navigation", { name: "Students pages" });
  await expect(pages.getByRole("link", { name: /^Admissions/ })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await choose("Split navigation");
  const sections = app.getByRole("tablist", { name: "Sections" });
  await expect(sections.getByRole("tab", { name: "Academics" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await sections.getByRole("tab", { name: "Academics" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(sections.getByRole("tab", { name: "Finance" })).toBeFocused();
  await expect(app.getByRole("navigation", { name: "Finance pages" })).toBeVisible();

  await choose("Full width");
  await expect(app.getByRole("button", { name: "Open navigation" })).toBeVisible();
  expect(await scan(page, { include: "[data-slot=dashboard]" })).toEqual([]);
});

test("roles and feature flags filter navigation, and pages refuse without access", async ({
  page,
}) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard/navigation");
  const app = dashboardAt(page);
  const nav = app.getByRole("navigation", { name: "Main" });
  const role = page.getByRole("combobox", { name: "Signed in as" });

  await expect(nav.getByRole("link", { name: "Reports" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Team" })).toHaveCount(0);

  await role.click();
  await page.getByRole("option", { name: "Administrator" }).click();
  await nav.getByRole("link", { name: "Team" }).click();
  await expect(app.getByRole("heading", { level: 1, name: "Team" })).toBeVisible();

  await role.click();
  await page.getByRole("option", { name: "Loan officer" }).click();
  await expect(nav.getByRole("link", { name: "Team" })).toHaveCount(0);
  await expect(app.getByRole("heading", { level: 1, name: "No access" })).toBeVisible();

  await page.getByRole("switch", { name: "Collections feature flag" }).click();
  await expect(nav.getByRole("link", { name: /^Collections/ })).toBeVisible();
});

test("widgets can be hidden and reordered, and the layout persists", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard/widgets");
  const grid = page.locator("[data-slot=widget-grid]");
  await expect(grid.locator("[data-widget]")).toHaveCount(6);

  await page.getByRole("button", { name: "Customize" }).click();
  const panel = page.getByRole("dialog", { name: "Customize dashboard" });
  await expect(panel).toBeVisible();
  expect(await scan(page, { include: "[role=dialog]" })).toEqual([]);

  await panel.getByRole("switch", { name: "Outstanding portfolio" }).click();
  await expect(panel.getByRole("status")).toHaveText("Outstanding portfolio hidden.");
  const moveUp = panel.getByRole("button", { name: "Move Applications waiting up" });
  await moveUp.click();
  await expect(panel.getByRole("status")).toHaveText(
    "Applications waiting moved to position 3 of 7.",
  );
  await expect(moveUp).toBeFocused();
  await panel.getByRole("button", { name: "Done" }).click();

  const order = () =>
    grid.locator("[data-widget]").evaluateAll((cells) => cells.map((cell) => cell.dataset.widget));
  const expected = ["disbursed", "waiting", "risk", "repayments", "branches"];
  expect(await order()).toEqual(expected);

  await page.reload();
  await expect(page.locator("#page-title")).toBeVisible();
  await expect(page.locator("[data-example-loading]")).toHaveCount(0);
  expect(await order()).toEqual(expected);

  await page.getByRole("button", { name: "Customize" }).click();
  await panel.getByRole("button", { name: "Reset to default" }).click();
  await expect(panel.getByRole("status")).toHaveText("Dashboard reset to the default layout.");
  await panel.getByRole("button", { name: "Done" }).click();
  await expect(grid.locator("[data-widget]")).toHaveCount(6);
});

test("a failed widget retries and shows its content", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/dashboard/widgets");
  const widget = page.getByRole("region", { name: "Repayments due tomorrow" });
  await expect(widget.getByRole("alert")).toHaveText(/didn't respond/);
  await widget.getByRole("button", { name: "Try again" }).click();
  await expect(widget.getByText("Yonas Girma")).toBeVisible();
  await expect(widget).not.toHaveAttribute("aria-busy", "true");
});

test("in right-to-left languages the sidebar moves to the right", async ({ page }) => {
  await applyTheme(page, "light", "modern-saas", "rtl");
  await openRoute(page, "#/dashboard");
  const app = dashboardAt(page);
  const sidebar = app.getByRole("navigation", { name: "Main" });
  const main = app.locator("[data-slot=dashboard-main]");
  const [sidebarBox, mainBox] = await Promise.all([sidebar.boundingBox(), main.boundingBox()]);
  expect(sidebarBox && mainBox && sidebarBox.x > mainBox.x).toBe(true);
  expect(await scan(page, { include: "[data-slot=dashboard]" })).toEqual([]);
});
