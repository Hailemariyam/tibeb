import { createDashboard, type Dashboard } from "@tibeb-ui/dashboard";
import {
  BarChart3,
  Boxes,
  Gem,
  LayoutDashboard,
  PackageCheck,
  Settings,
  ShoppingBag,
  UserRound,
  Users,
} from "lucide-react";
import type { OrdersSummary } from "../api/orders.js";
import { count } from "../lib/format.js";
import type { AdminSettings } from "../state/settings.js";

export const BRAND = "Aksum Atelier";

/** The brand mark: a gilded monogram drawn with theme colors, so it follows every preset. */
export function BrandLogo() {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-primary to-accent font-heading text-base font-semibold text-primary-foreground shadow-sm ring-1 ring-primary/30"
    >
      <Gem className="size-4" strokeWidth={1.75} />
    </span>
  );
}

export interface NavCounts {
  orders: OrdersSummary | null;
  lowStock: number;
  invited: number;
}

/**
 * The whole application shell from one configuration: navigation, layout and look. The
 * customizer changes `settings`, and the shell follows.
 */
export function buildDashboard(
  settings: AdminSettings,
  counts: NavCounts,
  storageKey?: string,
): Dashboard {
  const pending = counts.orders?.status.pending ?? 0;
  const toFulfil = (counts.orders?.status.paid ?? 0) + (counts.orders?.status.processing ?? 0);
  return createDashboard({
    brand: { name: BRAND, logo: <BrandLogo />, titleTemplate: `%s · ${BRAND}` },
    layout: {
      type: settings.layout,
      sidebar: settings.sidebar,
      content: settings.content,
      breadcrumbs: true,
      ...(storageKey ? { storageKey } : {}),
    },
    appearance: { preset: settings.preset, density: settings.density, radius: settings.radius },
    navigation: [
      {
        title: "Insights",
        items: [
          { label: "Overview", href: "/", exact: true, icon: LayoutDashboard },
          {
            label: "Analytics",
            href: "/analytics",
            icon: BarChart3,
            keywords: ["reports", "revenue", "sales", "export"],
          },
        ],
      },
      {
        title: "Commerce",
        items: [
          {
            label: "Orders",
            href: "/orders",
            icon: ShoppingBag,
            keywords: ["sales", "refunds", "invoices"],
            ...(pending > 0
              ? { badge: { value: count(pending), label: `${count(pending)} awaiting payment` } }
              : {}),
          },
          {
            label: "Fulfillment",
            href: "/fulfillment",
            icon: PackageCheck,
            keywords: ["shipping", "packing", "kanban", "delivery"],
            ...(toFulfil > 0
              ? {
                  badge: {
                    value: count(toFulfil),
                    label: `${count(toFulfil)} to pack and ship`,
                    tone: "primary" as const,
                  },
                }
              : {}),
          },
          {
            label: "Products",
            href: "/products",
            icon: Boxes,
            keywords: ["catalog", "inventory", "stock"],
            ...(counts.lowStock > 0
              ? {
                  badge: {
                    value: count(counts.lowStock),
                    label: `${count(counts.lowStock)} low on stock`,
                    tone: "warning" as const,
                  },
                }
              : {}),
          },
          {
            label: "Customers",
            href: "/customers",
            icon: Users,
            keywords: ["clients", "CRM", "segments"],
          },
        ],
      },
      {
        title: "Atelier",
        items: [
          {
            label: "Team",
            href: "/team",
            icon: UserRound,
            keywords: ["staff", "roles", "permissions", "invite"],
            ...(counts.invited > 0
              ? {
                  badge: {
                    value: count(counts.invited),
                    label: `${count(counts.invited)} invited`,
                  },
                }
              : {}),
          },
          {
            label: "Settings",
            href: "/settings",
            icon: Settings,
            keywords: ["billing", "security", "appearance", "integrations"],
            items: [
              { label: "General", href: "/settings/general", hidden: true },
              { label: "Profile", href: "/settings/profile", hidden: true },
              { label: "Security", href: "/settings/security", hidden: true },
              { label: "Notifications", href: "/settings/notifications", hidden: true },
              { label: "Appearance", href: "/settings/appearance", hidden: true },
              { label: "Billing", href: "/settings/billing", hidden: true },
              { label: "Integrations", href: "/settings/integrations", hidden: true },
            ],
          },
        ],
      },
    ],
    footer: {
      text: "© 2026 Aksum Atelier PLC · Bole Road, Addis Ababa",
      links: [
        { label: "Help centre", href: "/settings/general" },
        { label: "Status", href: "/settings/integrations" },
      ],
    },
    labels: { panel: "Atelier pulse" },
  });
}
