import { BarChart } from "@tibeb-ui/charts";
import {
  createDashboard,
  DashboardPage,
  DashboardShell,
  DashboardWidget,
  useDashboard,
  type DashboardNotification,
} from "@tibeb-ui/dashboard";
import { StatCard } from "@tibeb-ui/data-display";
import { Badge } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { ChefHat, Coins, Receipt, Users } from "lucide-react";
import { useState } from "react";

// A restaurant point of sale: same engine, different layout, theme and navigation.
const dashboard = createDashboard({
  brand: { name: "Gursha Kitchen" },
  layout: { type: "topbar" },
  appearance: { preset: "creative", radius: "large" },
  navigation: [
    {
      items: [
        { label: "Today", href: "/", exact: true },
        {
          label: "Service",
          items: [
            {
              label: "Orders",
              href: "/service/orders",
              badge: { value: 7, label: "7 open tickets", tone: "primary" },
            },
            { label: "Floor plan", href: "/service/floor" },
            { label: "Reservations", href: "/service/reservations" },
          ],
        },
        {
          label: "Menu",
          items: [
            { label: "Dishes", href: "/menu/dishes" },
            { label: "Fasting menu", href: "/menu/fasting", keywords: ["tsom", "vegan"] },
            { label: "Drinks", href: "/menu/drinks" },
          ],
        },
        {
          label: "Inventory",
          items: [
            {
              label: "Stock",
              href: "/inventory/stock",
              badge: { value: "Low", label: "4 items running low", tone: "warning" },
            },
            { label: "Suppliers", href: "/inventory/suppliers" },
          ],
        },
        {
          label: "Reports",
          permission: "reports:view",
          items: [
            { label: "Sales", href: "/reports/sales" },
            { label: "Staff hours", href: "/reports/hours" },
          ],
        },
      ],
    },
  ],
});

const initialNotifications: DashboardNotification[] = [
  {
    id: "table-12",
    title: "Table 12 has waited 25 minutes",
    description: "2× special kitfo, 1× shiro. Ordered at 13:05.",
    time: new Date(Date.now() - 4 * 60_000),
    href: "/service/orders",
    tone: "warning",
  },
  {
    id: "teff",
    title: "Teff flour below 2 sacks",
    description: "Reorder from Debre Zeit Mills.",
    time: new Date(Date.now() - 95 * 60_000),
    href: "/inventory/stock",
    tone: "info",
  },
];

export default function RestaurantDashboard() {
  const [path, setPath] = useState("/");
  const [notifications, setNotifications] = useState(initialNotifications);
  const [location, setLocation] = useState("bole");

  const markRead = (id: string) =>
    setNotifications((list) =>
      list.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );

  return (
    <DashboardShell
      dashboard={dashboard}
      currentPath={path}
      onNavigate={setPath}
      access={{ permissions: ["reports:view"] }}
      user={{ name: "Selamawit Getachew", role: "Floor manager" }}
      onSignOut={() => setPath("/")}
      notifications={notifications}
      onNotificationRead={markRead}
      onAllNotificationsRead={() =>
        setNotifications((list) => list.map((item) => ({ ...item, read: true })))
      }
      workspaces={[
        { id: "bole", name: "Bole Atlas", description: "62 seats" },
        { id: "kazanchis", name: "Kazanchis", description: "40 seats" },
      ]}
      workspace={location}
      onWorkspaceChange={setLocation}
      scopeTheme
      landmarks={false}
      shortcuts={false}
      className="h-[42rem] w-full"
    >
      {path === "/" ? <Today /> : path === "/service/orders" ? <Orders /> : <SectionPage />}
    </DashboardShell>
  );
}

const salesByHour = [
  { hour: "11:00", sales: 4_200 },
  { hour: "12:00", sales: 15_800 },
  { hour: "13:00", sales: 22_450 },
  { hour: "14:00", sales: 11_300 },
  { hour: "15:00", sales: 5_900 },
  { hour: "16:00", sales: 7_100 },
  { hour: "17:00", sales: 19_700 },
];

function Today() {
  return (
    <DashboardPage title="Today" description="Lunch service at Bole Atlas.">
      <div className="grid gap-4 @lg/page:grid-cols-2 @3xl/page:grid-cols-4">
        <StatCard label="Covers" icon={<Users />} value="214" footer="Seated since 11:00" />
        <StatCard
          label="Sales"
          icon={<Coins />}
          value={formatCurrency(86_450, "ETB", { locale: "en-US", maximumFractionDigits: 0 })}
          delta={{ value: 0.092, label: "vs same day last week" }}
          locale="en-US"
        />
        <StatCard
          label="Average ticket"
          icon={<Receipt />}
          value={formatCurrency(404, "ETB", { locale: "en-US", maximumFractionDigits: 0 })}
          locale="en-US"
        />
        <StatCard
          label="Kitchen time"
          icon={<ChefHat />}
          value="17 min"
          delta={{ value: 0.13, label: "vs same day last week" }}
          goodDirection="down"
          locale="en-US"
        />
      </div>
      <div className="grid gap-4 @3xl/page:grid-cols-2">
        <BarChart
          title="Sales by hour"
          titleAs="h2"
          data={salesByHour}
          index="hour"
          indexLabel="Hour"
          config={{ sales: { label: "Sales (ETB)" } }}
          height={240}
          locale="en-US"
        />
        <Orders embedded />
      </div>
    </DashboardPage>
  );
}

const orders = [
  { table: "Table 12", items: "2× special kitfo, 1× shiro", status: "Cooking", tone: "warning" },
  { table: "Table 4", items: "Beyaynetu for two, 2× macchiato", status: "Ready", tone: "success" },
  { table: "Takeaway 88", items: "Doro wat, 3× injera", status: "Ready", tone: "success" },
  { table: "Table 7", items: "Tibs, Ambo water", status: "Ordered", tone: "neutral" },
] as const;

function Orders({ embedded = false }: { embedded?: boolean }) {
  const widget = (
    <DashboardWidget title="Open tickets" description="Newest at the bottom.">
      <ul className="-my-2 divide-y">
        {orders.map((order) => (
          <li key={order.table} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="text-sm font-medium">{order.table}</p>
              <p className="truncate text-xs text-muted-foreground">{order.items}</p>
            </div>
            <Badge size="sm" appearance="soft" tone={order.tone}>
              {order.status}
            </Badge>
          </li>
        ))}
      </ul>
    </DashboardWidget>
  );
  return embedded ? (
    widget
  ) : (
    <DashboardPage title="Orders" description="Tickets the kitchen is working on.">
      {widget}
    </DashboardPage>
  );
}

function SectionPage() {
  const { trail } = useDashboard();
  const title = trail?.items.at(-1)?.label ?? "Page not found";
  return (
    <DashboardPage title={title}>
      <DashboardWidget
        title="Recent changes"
        status="empty"
        empty={`No changes to ${title.toLowerCase()} today.`}
      />
    </DashboardPage>
  );
}
