"use client";

import {
  DashboardShell,
  type DashboardCommand,
  type DashboardNotification,
} from "@tibeb-ui/dashboard";
import { ConfirmProvider } from "@tibeb-ui/overlays";
import { ThemeProvider } from "@tibeb-ui/themes";
import { IconButton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  BarChart3,
  Boxes,
  CreditCard,
  Palette,
  PackageCheck,
  ShieldCheck,
  UserPlus,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { AppearanceContext, type AppearanceContextValue } from "./state/appearance.js";
import { CustomizerDrawer } from "./components/appearance.js";
import { PulsePanel } from "./components/pulse-panel.js";
import { stockLevel } from "./components/status.js";
import { buildDashboard } from "./config/dashboard.js";
import { count, money } from "./lib/format.js";
import { AnalyticsPage } from "./pages/analytics.js";
import { CustomersPage } from "./pages/customers.js";
import { FulfillmentPage } from "./pages/fulfillment.js";
import { NotFoundPage } from "./pages/not-found.js";
import { OrderDetailPage } from "./pages/order-detail.js";
import { OrdersPage } from "./pages/orders.js";
import { OverviewPage } from "./pages/overview.js";
import { ProductsPage } from "./pages/products.js";
import { SettingsPage } from "./pages/settings.js";
import { TeamPage } from "./pages/team.js";
import { matchRoute, useAdminLocation, type Route } from "./router.js";
import { useAdminSettings } from "./state/settings.js";
import { AdminStoreProvider, useAdminStore } from "./state/store.js";

export interface AdminAppProps {
  /**
   * Render inside another page, such as documentation: the theme applies to the admin only,
   * the path stays in memory instead of the URL, settings are not stored and keyboard
   * shortcuts are off. Give it a height with `className`.
   */
  embedded?: boolean;
  /** The first page. Defaults to the overview, or the URL's `#/path` when not embedded. */
  initialPath?: string;
  /** "Now" for the sample data. Fix it for tests and screenshots. */
  now?: Date;
  /** Simulated network delay for orders, as [min, max] milliseconds. */
  latency?: readonly [number, number];
  className?: string;
}

/**
 * Aksum Atelier: a complete admin for a luxury goods house, built on the TIBEB dashboard engine.
 * Analytics, orders with server-side paging, fulfillment, products, customers, team and
 * settings, with a live customizer for layout and theme. Replace the store's adapters with
 * your API to make it yours.
 */
export function AdminApp({
  embedded = false,
  initialPath = "/",
  now,
  latency,
  className,
}: AdminAppProps) {
  return (
    <AdminStoreProvider {...(now ? { now } : {})} {...(latency ? { latency } : {})}>
      <AdminFrame embedded={embedded} initialPath={initialPath} className={className} />
    </AdminStoreProvider>
  );
}

function CurrentPage({ route }: { route: Route }) {
  switch (route.name) {
    case "overview":
      return <OverviewPage />;
    case "analytics":
      return <AnalyticsPage />;
    case "orders":
      return <OrdersPage />;
    case "order":
      return <OrderDetailPage key={route.id} id={route.id} />;
    case "fulfillment":
      return <FulfillmentPage />;
    case "products":
      return <ProductsPage />;
    case "customers":
      return <CustomersPage />;
    case "team":
      return <TeamPage />;
    case "settings":
      return <SettingsPage section={route.section} />;
    default:
      return <NotFoundPage />;
  }
}

const minutesAgo = (now: Date, minutes: number) => new Date(now.getTime() - minutes * 60_000);

function AdminFrame({
  embedded,
  initialPath,
  className,
}: {
  embedded: boolean;
  initialPath: string;
  className?: string | undefined;
}) {
  const store = useAdminStore();
  const { settings, update, reset } = useAdminSettings(embedded ? null : "aksum-admin-settings");
  const [path, navigate] = useAdminLocation(initialPath, !embedded);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const customizeButton = useRef<HTMLButtonElement>(null);
  const [workspace, setWorkspace] = useState("bole");

  const lowStock = store.products.filter(
    (product) => product.status === "active" && stockLevel(product) !== "healthy",
  ).length;
  const invited = store.team.filter((member) => member.status === "invited").length;
  const orderSummary = store.orderSummary;
  const dashboard = useMemo(
    () =>
      buildDashboard(
        settings,
        { orders: orderSummary, lowStock, invited },
        embedded ? undefined : "aksum-admin",
      ),
    [settings, orderSummary, lowStock, invited, embedded],
  );

  const [notifications, setNotifications] = useState<DashboardNotification[]>(() => {
    const vip = store.dataset.orders.find((order) =>
      store.dataset.customers.some(
        (customer) => customer.id === order.customerId && customer.segment === "VIP",
      ),
    );
    const flagged = store.dataset.orders.find((order) => order.status === "pending");
    return [
      ...(vip
        ? [
            {
              id: "n-vip",
              title: `${vip.customerName} placed ${vip.id}`,
              description: `A VIP order of ${money(vip.total)}, ${count(vip.items)} items.`,
              time: minutesAgo(store.now, 4),
              href: `/orders/${vip.id}`,
              tone: "success" as const,
            },
          ]
        : []),
      ...(flagged
        ? [
            {
              id: "n-payment",
              title: `Payment for ${flagged.id} needs a look`,
              description: `${flagged.payment} reported a timeout. Confirm before packing.`,
              time: minutesAgo(store.now, 38),
              href: `/orders/${flagged.id}`,
              tone: "warning" as const,
            },
          ]
        : []),
      {
        id: "n-stock",
        title: "Low stock in Jewelry",
        description: "Reorder before the Genna gifting peak.",
        time: minutesAgo(store.now, 160),
        href: "/products",
        tone: "info",
      },
      {
        id: "n-report",
        title: "November sales report is ready",
        time: minutesAgo(store.now, 60 * 22),
        href: "/analytics",
        read: true,
        tone: "neutral",
      },
    ];
  });

  const commands: DashboardCommand[] = [
    {
      id: "new-product",
      label: "Add a product",
      icon: <Boxes />,
      keywords: ["create", "catalog"],
      onSelect: () => navigate("/products?new"),
    },
    {
      id: "new-customer",
      label: "Add a customer",
      icon: <UserRoundPlus />,
      onSelect: () => navigate("/customers?new"),
    },
    {
      id: "invite",
      label: "Invite a team member",
      icon: <UserPlus />,
      onSelect: () => navigate("/team?invite"),
    },
    {
      id: "fulfil",
      label: "Pack the next order",
      icon: <PackageCheck />,
      onSelect: () => navigate("/fulfillment"),
    },
    {
      id: "report",
      label: "Export the sales report",
      icon: <BarChart3 />,
      onSelect: () => navigate("/analytics"),
    },
    {
      id: "customize",
      label: "Customize the look",
      icon: <Palette />,
      keywords: ["theme", "layout", "dark mode", "density"],
      onSelect: () => setCustomizerOpen(true),
    },
  ];

  const appearance: AppearanceContextValue = {
    settings,
    update,
    reset,
    openCustomizer: () => setCustomizerOpen(true),
  };

  const shell = (
    <DashboardShell
      dashboard={dashboard}
      currentPath={path}
      onNavigate={navigate}
      user={{ name: store.me.name, email: store.me.email, role: store.me.role }}
      userMenuItems={[
        { label: "Profile", icon: <UserRound />, href: "/settings/profile" },
        { label: "Security", icon: <ShieldCheck />, href: "/settings/security" },
        { label: "Billing", icon: <CreditCard />, href: "/settings/billing" },
      ]}
      onSignOut={() => navigate("/")}
      notifications={notifications}
      onNotificationRead={(id) =>
        setNotifications((list) =>
          list.map((item) => (item.id === id ? { ...item, read: true } : item)),
        )
      }
      onAllNotificationsRead={() =>
        setNotifications((list) => list.map((item) => ({ ...item, read: true })))
      }
      workspaces={[
        { id: "bole", name: "Bole flagship", description: "Addis Ababa" },
        { id: "piassa", name: "Piassa boutique", description: "Addis Ababa" },
        { id: "online", name: "Online store", description: "Worldwide shipping" },
      ]}
      workspace={workspace}
      onWorkspaceChange={setWorkspace}
      commands={commands}
      headerActions={
        // On phones the customizer is still one search away ("Customize the look").
        <IconButton
          ref={customizeButton}
          label="Customize"
          onClick={() => setCustomizerOpen(true)}
          className="hidden @md/dashboard:inline-flex"
        >
          <Palette />
        </IconButton>
      }
      {...(settings.panel ? { aside: <PulsePanel />, asideTitle: "Atelier pulse" } : {})}
      scopeTheme={embedded}
      landmarks={!embedded}
      shortcuts={!embedded}
      className={cn(embedded && "h-[48rem] w-full rounded-xl border", className)}
    >
      <AppearanceContext value={appearance}>
        <ConfirmProvider>
          <CurrentPage route={matchRoute(path)} />
        </ConfirmProvider>
        <CustomizerDrawer
          open={customizerOpen}
          onOpenChange={setCustomizerOpen}
          settings={settings}
          onChange={update}
          onReset={reset}
          fallbackFocus={() => customizeButton.current}
        />
      </AppearanceContext>
    </DashboardShell>
  );

  // On its own, the admin's theme is the document's, so toasts and the page background follow.
  return embedded ? (
    shell
  ) : (
    <ThemeProvider
      {...(dashboard.theme ? { theme: dashboard.theme } : {})}
      storageKey="aksum-admin-mode"
      disableTransitionOnChange
    >
      {shell}
    </ThemeProvider>
  );
}
