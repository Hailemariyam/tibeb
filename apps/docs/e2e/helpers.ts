import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export type Mode = "light" | "dark";

/** WCAG 2.0, 2.1 and 2.2 level A and AA rules. */
export const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Applies a color mode and docs theme before any page script runs. */
export async function applyTheme(page: Page, mode: Mode, preset = "modern-saas") {
  await page.addInitScript(
    ([storedMode, storedPreset]) => {
      window.localStorage.setItem("tibeb-docs-mode", storedMode);
      window.localStorage.setItem(
        "tibeb-docs-theme",
        JSON.stringify({ preset: storedPreset, radius: "preset", density: "preset" }),
      );
    },
    [mode, preset] as const,
  );
}

/** Every documentation route, read from the sidebar so new pages are covered automatically. */
export async function readRoutes(page: Page): Promise<string[]> {
  await page.goto("./");
  // A CSS locator also finds the sidebar when it is hidden on small screens.
  const links = page.locator('nav[aria-label="Documentation"] a[href^="#/"]');
  const hrefs = await links.evaluateAll((elements) =>
    elements.map((element) => element.getAttribute("href") ?? ""),
  );
  const unique = [...new Set(hrefs)];
  expect(unique.length).toBeGreaterThan(20);
  return unique;
}

/** Navigates within the single-page app and waits for the page heading. */
export async function openRoute(page: Page, hash: string) {
  await page.goto(`./${hash}`);
  await expect(page.locator("#page-title")).toBeVisible();
  // Pages and examples load on demand; wait until every example has rendered.
  await expect(page.locator("[data-example-loading]")).toHaveCount(0);
  // Let enter animations finish so colors are measured at their final values.
  await page.waitForTimeout(250);
}

/** Runs axe and returns readable violations: rule, impact, and the first offending targets. */
export async function scan(page: Page, options: { include?: string; rules?: string[] } = {}) {
  let builder = new AxeBuilder({ page });
  builder = options.rules ? builder.withRules(options.rules) : builder.withTags(WCAG_TAGS);
  if (options.include) builder = builder.include(options.include);
  const { violations } = await builder.analyze();
  return violations.map((violation) => ({
    rule: violation.id,
    impact: violation.impact,
    targets: violation.nodes.slice(0, 5).map((node) => node.target.join(" ")),
  }));
}
