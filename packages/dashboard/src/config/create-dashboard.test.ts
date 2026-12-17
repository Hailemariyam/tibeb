import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { createDashboard } from "./create-dashboard.js";
import type { DashboardConfig } from "./types.js";

function Users() {
  return null;
}

const base: DashboardConfig = {
  brand: { name: "Kaleb Lending" },
  navigation: [
    {
      title: "Overview",
      items: [{ label: "Dashboard", href: "/dashboard", icon: "layout-dashboard" }],
    },
    {
      title: "Management",
      items: [
        {
          label: "Loans",
          icon: Users,
          items: [
            { label: "Applications", href: "/loans/applications", badge: 12 },
            { label: "Disbursed", href: "/loans/disbursed" },
          ],
        },
        { label: "Users", href: "/users", permission: "users.read" },
      ],
    },
  ],
  icons: { "layout-dashboard": Users },
};

describe("createDashboard", () => {
  it("fills in the defaults the PRD example leaves out", () => {
    const dashboard = createDashboard(base);
    expect(dashboard.layout).toEqual({
      type: "sidebar",
      sidebar: "collapsible",
      header: true,
      breadcrumbs: true,
      content: "contained",
    });
    expect(dashboard.header).toEqual({
      search: true,
      themeSwitcher: true,
      notifications: true,
      userMenu: true,
      workspaceSwitcher: true,
    });
    expect(dashboard.defaultMode).toBe("system");
    expect(dashboard.theme).toBeUndefined();
    expect(dashboard.widgets).toEqual([]);
    expect(dashboard.labels.navigation).toBe("Main");
  });

  it("derives stable, unique ids and resolves icon names and badges", () => {
    const dashboard = createDashboard({
      ...base,
      navigation: [
        ...base.navigation,
        { title: "Overview", items: [{ label: "Reports", href: "/dashboard" }] },
      ],
    });
    const [overview, management, second] = dashboard.navigation;
    expect(overview?.id).toBe("overview");
    expect(second?.id).toBe("overview-2");
    expect(overview?.items[0]?.id).toBe("dashboard");
    expect(second?.items[0]?.id).toBe("dashboard-2");
    expect(overview?.items[0]?.icon).toBe(Users);
    const loans = management?.items[0];
    expect(loans?.id).toBe("loans");
    expect(loans?.items.map((item) => item.id)).toEqual(["loans-applications", "loans-disbursed"]);
    expect(loans?.items[0]?.badge).toEqual({ value: 12, tone: "primary" });
    expect(management?.items[1]?.permission).toBe("users.read");
  });

  it("keeps element icons and marks absolute URLs as external", () => {
    const icon = createElement("svg");
    const dashboard = createDashboard({
      brand: { name: "Help desk" },
      navigation: [
        {
          items: [
            { label: "Status page", href: "https://status.example.com", icon },
            {
              label: "Inbox",
              href: "/inbox",
              badge: { value: 3, label: "3 unassigned", tone: "warning" },
            },
          ],
        },
      ],
    });
    const [status, inbox] = dashboard.navigation[0]?.items ?? [];
    expect(status?.external).toBe(true);
    expect(status?.icon).toBe(icon);
    expect(inbox?.external).toBe(false);
    expect(inbox?.badge).toEqual({ value: 3, label: "3 unassigned", tone: "warning" });
  });

  it("builds a theme from the appearance and uses its mode as the default", () => {
    const dashboard = createDashboard({
      ...base,
      appearance: { theme: "dark", preset: "enterprise", density: "compact", radius: "small" },
    });
    expect(dashboard.defaultMode).toBe("dark");
    expect(dashboard.theme?.preset).toBe("enterprise");
    expect(dashboard.theme?.density.density).toBe("compact");
    expect(dashboard.theme?.shape.radiusName).toBe("small");
  });

  it("merges label overrides, including the theme mode names", () => {
    const dashboard = createDashboard({
      ...base,
      labels: { navigation: "ዋና", themeModes: { dark: "ጨለማ" } as never },
    });
    expect(dashboard.labels.navigation).toBe("ዋና");
    expect(dashboard.labels.themeModes).toEqual({ light: "Light", dark: "ጨለማ", system: "System" });
    expect(dashboard.labels.search).toBe("Search");
  });

  it("resolves widgets with sizes and visibility", () => {
    const dashboard = createDashboard({
      ...base,
      widgets: [
        { id: "portfolio", title: "Portfolio at risk", size: "lg" },
        { id: "branches", title: "Branch ranking", defaultHidden: true },
      ],
    });
    expect(dashboard.widgets).toEqual([
      { id: "portfolio", title: "Portfolio at risk", size: "lg", defaultHidden: false },
      { id: "branches", title: "Branch ranking", size: "md", defaultHidden: true },
    ]);
  });

  it.each<[string, DashboardConfig, RegExp]>([
    ["a missing brand name", { ...base, brand: { name: " " } }, /brand\.name is required/],
    ["an unknown layout", { ...base, layout: { type: "grid" as never } }, /layout\.type "grid"/],
    [
      "an unknown sidebar mode",
      { ...base, layout: { sidebar: "wide" as never } },
      /layout\.sidebar "wide"/,
    ],
    [
      "a javascript: link",
      { ...base, navigation: [{ items: [{ label: "Run", href: "javascript:alert(1)" }] }] },
      /unsafe href "javascript:alert\(1\)"/,
    ],
    [
      "an item without a destination",
      { ...base, navigation: [{ items: [{ label: "Empty" }] }] },
      /"Empty" needs an href or nested items/,
    ],
    [
      "an unregistered icon name",
      { ...base, icons: {} },
      /names the icon "layout-dashboard", which is not in the configuration's icons map/,
    ],
    [
      "duplicate explicit ids",
      {
        ...base,
        navigation: [
          {
            items: [
              { id: "a", label: "One", href: "/1" },
              { id: "a", label: "Two", href: "/2" },
            ],
          },
        ],
      },
      /two navigation items share the id "a"/,
    ],
    [
      "duplicate widget ids",
      {
        ...base,
        widgets: [
          { id: "w", title: "One" },
          { id: "w", title: "Two" },
        ],
      },
      /two widgets share the id "w"/,
    ],
    [
      "an unsafe footer link",
      { ...base, footer: { links: [{ label: "Bad", href: "data:text/html,hi" }] } },
      /footer link "Bad" has an unsafe href/,
    ],
  ])("rejects %s", (_, config, message) => {
    expect(() => createDashboard(config)).toThrow(message);
  });
});
