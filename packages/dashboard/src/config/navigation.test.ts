import { describe, expect, it } from "vitest";
import { createAccessCheck } from "./access.js";
import { createDashboard } from "./create-dashboard.js";
import { filterNavigation, findActiveTrail, flattenNavigation, itemHref } from "./navigation.js";
import { isExternalHref, isSafeHref, matchHref, normalizePath } from "./paths.js";

const dashboard = createDashboard({
  brand: { name: "Kaleb Lending" },
  navigation: [
    {
      title: "Overview",
      items: [{ label: "Dashboard", href: "/", exact: true }],
    },
    {
      title: "Lending",
      items: [
        {
          label: "Loans",
          href: "/loans",
          items: [
            { label: "All loans", href: "/loans" },
            { label: "New application", href: "/loans/new", permission: "loans.create" },
            { label: "Loan detail", href: "/loans/view", hidden: true },
          ],
        },
        { label: "Collections", href: "/collections", roles: ["collector", "manager"] },
      ],
    },
    {
      title: "Administration",
      roles: ["admin"],
      items: [
        { label: "Users", href: "/admin/users", permission: ["users.read", "users.write"] },
        { label: "Mobile money", href: "/admin/mobile-money", feature: "telebirr" },
      ],
    },
  ],
});

const labelsOf = (groups: ReturnType<typeof filterNavigation>) =>
  groups.map((group) => [group.title, flattenNavigation([group]).map(({ item }) => item.label)]);

describe("paths", () => {
  it("normalizes hash routes, queries and trailing slashes", () => {
    expect(normalizePath("#/loans/?status=late")).toBe("/loans");
    expect(normalizePath("/loans/1043#notes")).toBe("/loans/1043");
    expect(normalizePath("")).toBe("/");
    expect(normalizePath("/")).toBe("/");
  });

  it("matches a link's own path and the paths below it, closest first", () => {
    expect(matchHref("/loans", "/loans")).toBeGreaterThan(matchHref("/loans", "/loans/1043"));
    expect(matchHref("/loans", "/loans/1043")).toBeGreaterThan(-1);
    expect(matchHref("/loans", "/loansharks")).toBe(-1);
    expect(matchHref("/loans", "/loans/1043", true)).toBe(-1);
    expect(matchHref("/", "/loans")).toBe(-1);
    expect(matchHref("https://example.com/loans", "/loans")).toBe(-1);
  });

  it("accepts only safe link targets", () => {
    for (const href of [
      "/a",
      "./a",
      "#/a",
      "?page=2",
      "https://x.example",
      "mailto:a@b.example",
      "tel:+251911000000",
    ]) {
      expect(isSafeHref(href), href).toBe(true);
    }
    for (const href of [
      "javascript:alert(1)",
      " JavaScript:alert(1)",
      "data:text/html,x",
      "vbscript:x",
    ]) {
      expect(isSafeHref(href), href).toBe(false);
    }
    expect(isExternalHref("//cdn.example.com")).toBe(true);
    expect(isExternalHref("/loans")).toBe(false);
  });
});

describe("access", () => {
  it("needs every permission, any role and the feature flag", () => {
    const can = createAccessCheck({
      permissions: ["users.read"],
      roles: ["manager"],
      features: { telebirr: true, chapa: false },
    });
    expect(can({})).toBe(true);
    expect(can({ permission: "users.read" })).toBe(true);
    expect(can({ permission: ["users.read", "users.write"] })).toBe(false);
    expect(can({ roles: ["collector", "manager"] })).toBe(true);
    expect(can({ roles: ["admin"] })).toBe(false);
    expect(can({ feature: "telebirr" })).toBe(true);
    expect(can({ feature: "chapa" })).toBe(false);
    expect(can({ feature: "constructor" })).toBe(false);
  });

  it("accepts a permission function and feature lists, and denies by default", () => {
    const can = createAccessCheck({
      permissions: (permission) => permission.startsWith("loans."),
      features: new Set(["telebirr"]),
    });
    expect(can({ permission: "loans.create" })).toBe(true);
    expect(can({ permission: "users.read" })).toBe(false);
    expect(can({ feature: "telebirr" })).toBe(true);
    const nobody = createAccessCheck();
    expect(nobody({ permission: "loans.create" })).toBe(false);
    expect(nobody({ roles: ["admin"] })).toBe(false);
    expect(nobody({ feature: "telebirr" })).toBe(false);
  });
});

describe("filterNavigation", () => {
  it("shows a teller only what tellers may see", () => {
    const teller = createAccessCheck({ roles: ["teller"] });
    expect(labelsOf(filterNavigation(dashboard.navigation, teller))).toEqual([
      ["Overview", ["Dashboard"]],
      ["Lending", ["Loans", "All loans"]],
    ]);
  });

  it("shows an administrator the guarded sections", () => {
    const admin = createAccessCheck({
      roles: ["admin", "manager"],
      permissions: ["users.read", "users.write", "loans.create"],
      features: ["telebirr"],
    });
    expect(labelsOf(filterNavigation(dashboard.navigation, admin))).toEqual([
      ["Overview", ["Dashboard"]],
      ["Lending", ["Loans", "All loans", "New application", "Collections"]],
      ["Administration", ["Users", "Mobile money"]],
    ]);
  });

  it("keeps hidden items on request, for breadcrumbs", () => {
    const can = createAccessCheck();
    const withHidden = filterNavigation(dashboard.navigation, can, { includeHidden: true });
    expect(flattenNavigation(withHidden).map(({ item }) => item.label)).toContain("Loan detail");
  });

  it("drops a heading with no page once its children are gone", () => {
    const local = createDashboard({
      brand: { name: "Test" },
      navigation: [
        {
          items: [
            { label: "Reports", items: [{ label: "Audit", href: "/audit", roles: ["auditor"] }] },
          ],
        },
      ],
    });
    expect(filterNavigation(local.navigation, createAccessCheck())).toEqual([]);
  });
});

describe("findActiveTrail", () => {
  const all = filterNavigation(dashboard.navigation, () => true, { includeHidden: true });
  const trailOf = (path: string) => findActiveTrail(all, path)?.items.map((item) => item.label);

  it("finds the closest item and its ancestors", () => {
    expect(trailOf("/loans/new")).toEqual(["Loans", "New application"]);
    expect(trailOf("/loans/1043")).toEqual(["Loans", "All loans"]);
    expect(trailOf("/loans/view")).toEqual(["Loans", "Loan detail"]);
    expect(trailOf("/")).toEqual(["Dashboard"]);
    expect(trailOf("/settings")).toBeUndefined();
  });

  it("prefers the deeper item when a parent and child share an href", () => {
    expect(trailOf("/loans")).toEqual(["Loans", "All loans"]);
    expect(findActiveTrail(all, "/collections")?.group.title).toBe("Lending");
  });

  it("finds an item's destination, falling back to its first child", () => {
    const loans = all[1]?.items[0];
    expect(loans && itemHref(loans)).toBe("/loans");
    const headingOnly = createDashboard({
      brand: { name: "Test" },
      navigation: [{ items: [{ label: "Reports", items: [{ label: "Audit", href: "/audit" }] }] }],
    }).navigation[0]?.items[0];
    expect(headingOnly && itemHref(headingOnly)).toBe("/audit");
  });
});
