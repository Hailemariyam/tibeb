import { expect, test } from "@playwright/test";
import { applyTheme, example, openRoute, scan } from "./helpers.js";

test("profile page: header, tabs, menu and copying contact details", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await openRoute(page, "#/pages/profile");
  const profile = example(page, 0);

  const header = profile.getByRole("region", { name: "Selam Bekele" });
  await expect(header.getByRole("heading", { level: 1, name: "Selam Bekele" })).toBeVisible();
  await expect(header).toContainText("Available");
  await expect(header.locator("[data-slot=profile-local-time]")).toContainText("local time");
  await expect(header).toContainText("Joined March 2024");

  // Tabs: activity loads earlier items; customers are a list of links.
  await profile.getByRole("tab", { name: "Activity" }).click();
  const feed = profile.getByRole("list", { name: "Activity" });
  await expect(feed.getByRole("listitem")).toHaveCount(4);
  await profile.getByRole("button", { name: "Show earlier activity" }).click();
  await expect(feed.getByRole("listitem")).toHaveCount(6);
  await profile.getByRole("tab", { name: /Customers/ }).click();
  await expect(
    profile.getByRole("list", { name: "Selam's customers" }).getByRole("link"),
  ).toHaveCount(3);

  await profile.getByRole("button", { name: "More actions" }).click();
  await page.getByRole("menuitem", { name: "Copy profile link" }).click();
  await expect(page.getByText("Profile link copied").first()).toBeVisible();

  const contact = profile.getByRole("region", { name: "Contact" });
  await contact.getByRole("button", { name: "Copy Work email" }).click();
  await expect(contact.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "selam@abolcoffee.example",
  );
  await expect(profile.getByRole("list", { name: "Teammates" }).getByRole("link")).toHaveText([
    "Dawit Haile",
    "Hanna Girma",
    "Yonas Tesfaye",
  ]);

  expect(await scan(page)).toEqual([]);
});

test("profile page: one's own profile, in dark mode and on a phone", async ({ page }) => {
  await applyTheme(page, "dark");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await openRoute(page, "#/pages/profile");
  const profile = example(page, 0);

  await profile
    .getByRole("radiogroup", { name: "Viewing as" })
    .getByText("Selam (own profile)")
    .click();
  await expect(profile.getByRole("button", { name: "Edit profile" })).toBeVisible();
  await expect(profile.getByRole("button", { name: "Message" })).toHaveCount(0);
  const checklist = profile.getByRole("region", { name: "Complete your profile" });
  await expect(checklist.getByRole("progressbar", { name: "2 of 4 done" })).toHaveAttribute(
    "aria-valuenow",
    "50",
  );
  await expect(checklist.getByRole("link", { name: "Add a photo" })).toBeVisible();
  await checklist.getByRole("button", { name: "Set your working hours" }).click();
  await expect(page.getByText("Opens working hours").first()).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  expect(await scan(page)).toEqual([]);
});

test("profile page states: loading and a load error", async ({ page }) => {
  await applyTheme(page, "light");
  await openRoute(page, "#/pages/profile");
  const states = example(page, 1);

  await expect(states.getByRole("status")).toHaveText("Loading profile…");
  await expect(states.getByRole("heading", { level: 1 })).toHaveCount(0);
  await states.getByText("Load error").click();
  await expect(states.getByRole("alert")).toContainText("This profile couldn't be loaded.");
  await expect(states.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await states.getByRole("button", { name: "Try again" }).click();
  await expect(states.getByRole("status")).toHaveText("Loading profile…");
});
