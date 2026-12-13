import { expect, test } from "@playwright/test";
import { openRoute, readRoutes, scan, applyTheme, type Mode } from "./helpers.js";

test.describe.configure({ timeout: 120_000 });

const modes: Mode[] = ["light", "dark"];

for (const mode of modes) {
  test(`every page passes WCAG 2.2 AA checks in ${mode} mode`, async ({ page }) => {
    await applyTheme(page, mode);
    const routes = await readRoutes(page);
    for (const route of routes) {
      await test.step(route, async () => {
        await openRoute(page, route);
        expect.soft(await scan(page), `${route} (${mode})`).toEqual([]);
      });
    }
  });
}

// The unit-level contrast audit measures token pairs; this checks the rendered result for every
// preset on the pages that use the most tone combinations.
const presets = [
  "modern-saas",
  "enterprise",
  "minimal",
  "luxury",
  "creative",
  "corporate",
  "glassmorphism",
  "dashboard",
  "material",
  "custom-brand",
];
const colorHeavyRoutes = [
  "#/components/alert",
  "#/components/badge",
  "#/components/button",
  "#/components/tabs",
];

for (const preset of presets) {
  test(`${preset} preset keeps text contrast in both modes`, async ({ page }) => {
    for (const mode of modes) {
      await applyTheme(page, mode, preset);
      for (const route of colorHeavyRoutes) {
        await openRoute(page, route);
        expect
          .soft(await scan(page, { rules: ["color-contrast"] }), `${route} (${preset}, ${mode})`)
          .toEqual([]);
      }
    }
  });
}
