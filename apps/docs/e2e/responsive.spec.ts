import { expect, test } from "@playwright/test";
import { openRoute, readRoutes, applyTheme } from "./helpers.js";

test.describe.configure({ timeout: 120_000 });
test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

test("no page scrolls sideways on a 360px screen", async ({ page }) => {
  await applyTheme(page, "light");
  const routes = await readRoutes(page);
  for (const route of routes) {
    await test.step(route, async () => {
      await openRoute(page, route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect.soft(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    });
  }
});
