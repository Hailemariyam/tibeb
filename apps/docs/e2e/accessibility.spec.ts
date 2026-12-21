import { expect, test } from "@playwright/test";
import {
  applyTheme,
  openRoute,
  readRoutes,
  ROUTE_PARTS,
  routePart,
  scan,
  type Mode,
} from "./helpers.js";

// Each test visits several pages; the budget leaves room for a busy machine.
test.describe.configure({ timeout: 300_000 });

const modes: Mode[] = ["light", "dark"];

for (const mode of modes) {
  for (let part = 0; part < ROUTE_PARTS; part++) {
    test(`every page passes WCAG 2.2 AA checks in ${mode} mode (part ${part + 1} of ${ROUTE_PARTS})`, async ({
      page,
    }) => {
      await applyTheme(page, mode);
      const routes = routePart(await readRoutes(page), part);
      for (const route of routes) {
        await test.step(route, async () => {
          await openRoute(page, route);
          expect.soft(await scan(page), `${route} (${mode})`).toEqual([]);
        });
      }
    });
  }
}

test("the home page passes WCAG 2.2 AA checks in both modes", async ({ page }) => {
  for (const mode of modes) {
    await applyTheme(page, mode);
    await openRoute(page, "#/");
    expect.soft(await scan(page), `home (${mode})`).toEqual([]);
  }
});

// The unit-level contrast audit measures token pairs; this checks the rendered result for every
// preset on the pages that use the most tone combinations.
const presets = [
  "neutral",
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
