import { expect, test } from "@playwright/test";
import { applyTheme, openRoute } from "./helpers.js";

test.beforeEach(async ({ page }) => {
  await applyTheme(page, "light");
});

test("the components overview filters by name and description", async ({ page }) => {
  await openRoute(page, "#/components");
  const main = page.locator("#main");
  const filter = main.getByRole("searchbox", { name: "Filter components" });
  await filter.fill("calendar");
  await expect(main.getByRole("link", { name: /^Date picker/ })).toBeVisible();
  await expect(main.getByRole("link", { name: /^Button\b/ })).toHaveCount(0);
  await expect(main.getByText(/^\d+ of \d+ components$/)).toBeVisible();

  await filter.fill("zzzz");
  await expect(main.getByRole("heading", { name: "No components match" })).toBeVisible();

  await filter.fill("");
  await main.getByRole("link", { name: /^Date picker/ }).click();
  await expect(page.locator("#page-title")).toHaveText("Date picker");
});

test("Copy page puts the page's Markdown on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openRoute(page, "#/components/button");
  await page.getByRole("button", { name: "Copy page" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(markdown).toMatch(/^# Button\n/);
  expect(markdown).toContain('import { Button } from "@tibeb-ui/ui";');
  expect(markdown).toContain("## Accessibility");

  await page.getByRole("button", { name: "More page actions" }).click();
  await expect(page.getByRole("menuitem", { name: "Open in Claude" })).toHaveAttribute(
    "href",
    /^https:\/\/claude\.ai\/new\?q=.*md%2Fcomponents%2Fbutton\.md/,
  );
});

test("llms.txt lists every page as Markdown", async ({ request }) => {
  const index = await request.get("./llms.txt");
  expect(index.ok()).toBe(true);
  const text = await index.text();
  expect(text).toMatch(/^# TIBEB\n/);
  expect(text).toContain("md/components/date-picker.md");

  const page = await request.get("./md/components/date-picker.md");
  expect(page.ok()).toBe(true);
  expect(await page.text()).toContain("| `calendar` |");
});

test("each example copies a shadcn install command for its registry item", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openRoute(page, "#/components/accordion");
  const figure = page.locator("figure").filter({ hasText: "faq.tsx" });
  await figure.getByRole("button", { name: "Copy install command" }).click();
  await expect(figure.getByRole("button", { name: "Copied" })).toBeVisible();
  const command = await page.evaluate(() => navigator.clipboard.readText());
  expect(command).toMatch(/^npx shadcn@latest add http\S+\/r\/accordion-faq\.json$/);

  const item = await page.request.get(command.split(" ").at(-1)!);
  expect(item.ok()).toBe(true);
  const json = (await item.json()) as {
    name: string;
    dependencies: string[];
    files: { path: string; content: string }[];
    css: Record<string, unknown>;
  };
  expect(json.name).toBe("accordion-faq");
  expect(json.dependencies).toContain("@tibeb-ui/ui");
  expect(json.files[0]!.path).toBe("components/tibeb/accordion/faq.tsx");
  expect(json.files[0]!.content).toContain("export default function");
  expect(Object.keys(json.css)).toContain('@import "@tibeb-ui/ui/styles.css"');
});

test("the registry index lists examples and themes", async ({ request }) => {
  const response = await request.get("./r/registry.json");
  expect(response.ok()).toBe(true);
  const registry = (await response.json()) as { name: string; items: { name: string }[] };
  expect(registry.name).toBe("tibeb");
  const names = registry.items.map((item) => item.name);
  expect(names).toEqual(expect.arrayContaining(["button-variants", "theme-neutral"]));
  // Multi-file blocks keep their relative imports working after install.
  const block = await request.get("./r/typography-prose.json");
  const files = ((await block.json()) as { files: { path: string }[] }).files.map((f) => f.path);
  expect(files).toEqual([
    "components/tibeb/typography/prose.tsx",
    "components/tibeb/website/kuraz-content.tsx",
  ]);
});
