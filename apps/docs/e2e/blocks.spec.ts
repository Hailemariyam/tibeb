import { expect, test } from "@playwright/test";
import { applyTheme, example, openRoute, scan } from "./helpers.js";

test("landing page: in-page links, billing period, FAQ and newsletter", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/landing");
  const landing = example(page, 0);
  const url = page.url();

  // Header links scroll to their section and move focus there, without touching the URL.
  await landing
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Pricing" })
    .click();
  const pricing = landing.locator("#pricing");
  await expect(pricing).toBeFocused();
  await expect(pricing).toBeInViewport();
  expect(page.url()).toBe(url);

  // The billing period is a radio group; prices follow it.
  const growth = pricing.getByRole("article", { name: "Growth" });
  await expect(growth).toContainText(/ETB\s1,160/);
  await pricing.getByText("Monthly", { exact: true }).click();
  const monthly = pricing.getByRole("radio", { name: "Monthly" });
  await expect(monthly).toBeChecked();
  await expect(growth).toContainText(/ETB\s1,450/);
  await monthly.focus();
  await page.keyboard.press("ArrowRight");
  await expect(pricing.getByRole("radio", { name: /Yearly/ })).toBeChecked();
  await expect(growth).toContainText(/ETB\s1,160/);

  // Exclusive FAQ: opening one question closes the other.
  const faq = landing.locator("#faq");
  const dollars = faq.locator("details").filter({ hasText: "Can I invoice in US dollars?" });
  const vat = faq.locator("details").filter({ hasText: "Is VAT worked out for me?" });
  await dollars.locator("summary").click();
  await expect(dollars).toHaveAttribute("open", "");
  await vat.locator("summary").click();
  await expect(vat).toHaveAttribute("open", "");
  await expect(dollars).not.toHaveAttribute("open");

  expect(await scan(page, { include: "[data-slot=site-layout]" })).toEqual([]);
});

test("newsletter: validation, a thrown error and success", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/blocks/marketing");
  const cta = example(page, 5);
  await cta.scrollIntoViewIfNeeded();
  const email = cta.getByRole("textbox", { name: "Email address" });
  const subscribe = cta.getByRole("button", { name: "Subscribe" });

  await email.fill("not-an-email");
  await subscribe.click();
  await expect(cta.getByText("Enter an email like name@example.com")).toBeVisible();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toBeFocused();

  await email.fill("taken@example.com");
  await subscribe.click();
  await expect(cta.getByText("That address is already subscribed.")).toBeVisible();

  await email.fill("selam@example.com");
  await subscribe.click();
  await expect(cta.getByRole("status")).toContainText("You're subscribed");
  expect(await scan(page)).toEqual([]);
});

test("site header menu: current page, Escape and focus return", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/layouts");
  const site = example(page, 0);
  await site.getByRole("button", { name: "Open menu" }).click();

  const menu = site.getByRole("navigation", { name: "Main" });
  await expect(site.getByRole("button", { name: "Close menu" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  // The current URL is inside the Tours section, so Tours is the current page.
  await expect(menu.getByRole("link", { name: "Tours" })).toHaveAttribute("aria-current", "page");
  expect(await scan(page, { include: "[data-slot=site-layout]" })).toEqual([]);

  await menu.getByRole("link", { name: "Destinations" }).focus();
  await page.keyboard.press("Escape");
  const toggle = site.getByRole("button", { name: "Open menu" });
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeHidden();
});
