import {
  createDashboard,
  DashboardPage,
  DashboardShell,
  DashboardWidget,
  useDashboard,
} from "@tibeb-ui/dashboard";
import { StatCard } from "@tibeb-ui/data-display";
import { Badge, Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import {
  Building2,
  Clock,
  Container,
  Fuel,
  Plus,
  Route,
  Truck,
  Wallet,
  Wrench,
} from "lucide-react";
import { useState } from "react";

// A freight operator: the split layout gives each section its own panel of pages.
const dashboard = createDashboard({
  brand: { name: "Selam Freight" },
  layout: { type: "split", breadcrumbs: true },
  appearance: { preset: "dashboard", density: "compact" },
  header: { notifications: false },
  navigation: [
    {
      title: "Operations",
      icon: Route,
      items: [
        {
          label: "Shipments",
          href: "/shipments",
          icon: Container,
          badge: { value: 23, label: "23 in transit" },
        },
        { label: "Dispatch board", href: "/dispatch", icon: Route },
        {
          label: "Delays",
          href: "/delays",
          icon: Clock,
          badge: { value: 2, label: "2 delayed loads", tone: "warning" },
        },
      ],
    },
    {
      title: "Fleet",
      icon: Truck,
      items: [
        { label: "Trucks", href: "/fleet/trucks", icon: Truck },
        { label: "Maintenance", href: "/fleet/maintenance", icon: Wrench },
        { label: "Fuel", href: "/fleet/fuel", icon: Fuel },
      ],
    },
    {
      title: "Customers",
      icon: Building2,
      items: [
        { label: "Accounts", href: "/customers/accounts" },
        { label: "Contracts", href: "/customers/contracts" },
      ],
    },
    {
      title: "Finance",
      icon: Wallet,
      roles: ["finance", "owner"],
      items: [
        { label: "Invoices", href: "/finance/invoices" },
        { label: "Payouts to drivers", href: "/finance/payouts" },
      ],
    },
  ],
});

export default function LogisticsDashboard() {
  const [path, setPath] = useState("/shipments");
  return (
    <DashboardShell
      dashboard={dashboard}
      currentPath={path}
      onNavigate={setPath}
      access={{ roles: ["dispatcher"] }}
      user={{ name: "Biruk Tadesse", role: "Dispatcher" }}
      onSignOut={() => setPath("/shipments")}
      headerActions={
        <Button size="sm" className="hidden @lg/dashboard:inline-flex">
          <Plus aria-hidden="true" />
          New shipment
        </Button>
      }
      scopeTheme
      landmarks={false}
      shortcuts={false}
      className="h-[42rem] w-full"
    >
      {path === "/shipments" ? <Shipments /> : <SectionPage />}
    </DashboardShell>
  );
}

const shipments = [
  {
    id: "SF-88412",
    route: "Djibouti port → Modjo dry port",
    cargo: "2 × 40 ft, fertilizer",
    status: "At Galafi border",
    tone: "warning",
  },
  {
    id: "SF-88407",
    route: "Modjo dry port → Hawassa Industrial Park",
    cargo: "1 × 40 ft, textile machinery",
    status: "On the road",
    tone: "info",
  },
  {
    id: "SF-88395",
    route: "Kombolcha → Addis Ababa, Kality",
    cargo: "Flatbed, steel rebar",
    status: "Delivered",
    tone: "success",
  },
] as const;

function Shipments() {
  return (
    <DashboardPage
      title="Shipments"
      description="Loads on the Djibouti corridor and regional routes this week."
    >
      <div className="grid gap-4 @lg/page:grid-cols-2 @3xl/page:grid-cols-4">
        <StatCard
          label="In transit"
          icon={<Container />}
          value="23"
          footer="6 waiting at borders"
        />
        <StatCard
          label="On time this month"
          icon={<Clock />}
          value="94%"
          delta={{ value: 0.021, label: "vs November" }}
          locale="en-US"
        />
        <StatCard label="Trucks available" icon={<Truck />} value="11 of 48" />
        <StatCard
          label="Fuel this week"
          icon={<Fuel />}
          value={formatCurrency(1_284_000, "ETB", { locale: "en-US", notation: "compact" })}
          delta={{ value: 0.047, label: "vs last week" }}
          goodDirection="down"
          locale="en-US"
        />
      </div>
      <DashboardWidget title="Latest movements" description="Updated from driver check-ins.">
        <ul className="-my-2 divide-y">
          {shipments.map((shipment) => (
            <li
              key={shipment.id}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium">{shipment.route}</p>
                <p className="text-xs text-muted-foreground">
                  {shipment.id} · {shipment.cargo}
                </p>
              </div>
              <Badge size="sm" appearance="soft" tone={shipment.tone}>
                {shipment.status}
              </Badge>
            </li>
          ))}
        </ul>
      </DashboardWidget>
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
        empty={`No changes to ${title.toLowerCase()} this week.`}
      />
    </DashboardPage>
  );
}
