import {
  createDashboard,
  DashboardPage,
  DashboardShell,
  DashboardWidget,
  useDashboard,
  type DashboardAccess,
  type NavGroupConfig,
} from "@tibeb-ui/dashboard";
import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@tibeb-ui/ui";
import {
  Banknote,
  ChartColumn,
  ClipboardCheck,
  HandCoins,
  LayoutDashboard,
  Plug,
  ScrollText,
  UsersRound,
} from "lucide-react";
import { useState } from "react";

// Navigation as plain data, as it might arrive from your API. Icons are names from `icons`.
const navigation: NavGroupConfig[] = [
  { items: [{ label: "Overview", href: "/", icon: "overview" }] },
  {
    title: "Lending",
    items: [
      {
        label: "Applications",
        href: "/applications",
        icon: "applications",
        permission: "applications:review",
      },
      { label: "Loans", href: "/loans", icon: "loans", permission: "loans:read" },
      {
        label: "Collections",
        href: "/collections",
        icon: "collections",
        feature: "collections",
        badge: { value: "Beta", tone: "accent" },
      },
    ],
  },
  {
    title: "Insights",
    items: [
      { label: "Reports", href: "/reports", icon: "reports", permission: "reports:view" },
      { label: "Audit log", href: "/audit", icon: "audit", roles: ["auditor", "admin"] },
    ],
  },
  {
    title: "Administration",
    roles: ["admin"],
    items: [
      { label: "Team", href: "/admin/team", icon: "team", permission: "team:manage" },
      { label: "Integrations", href: "/admin/integrations", icon: "integrations" },
    ],
  },
];

const dashboard = createDashboard({
  brand: { name: "Kaleb Lending" },
  layout: { type: "sidebar", sidebar: "expanded" },
  header: { search: true, notifications: false },
  appearance: { preset: "enterprise" },
  icons: {
    overview: LayoutDashboard,
    applications: ClipboardCheck,
    loans: Banknote,
    collections: HandCoins,
    reports: ChartColumn,
    audit: ScrollText,
    team: UsersRound,
    integrations: Plug,
  },
  navigation,
});

const roles = {
  officer: {
    label: "Loan officer",
    access: { roles: ["officer"], permissions: ["applications:review", "loans:read"] },
  },
  manager: {
    label: "Branch manager",
    access: {
      roles: ["manager"],
      permissions: ["applications:review", "loans:read", "reports:view"],
    },
  },
  auditor: {
    label: "Auditor",
    access: { roles: ["auditor"], permissions: ["loans:read", "reports:view"] },
  },
  admin: {
    label: "Administrator",
    access: {
      roles: ["admin"],
      permissions: ["applications:review", "loans:read", "reports:view", "team:manage"],
    },
  },
} satisfies Record<string, { label: string; access: DashboardAccess }>;

type Role = keyof typeof roles;

export default function DashboardAccessExample() {
  const [role, setRole] = useState<Role>("officer");
  const [collections, setCollections] = useState(false);
  const [path, setPath] = useState("/");
  const access: DashboardAccess = { ...roles[role].access, features: { collections } };

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="grid w-56 gap-2">
          <Label htmlFor="access-role">Signed in as</Label>
          <Select value={role} onValueChange={(value) => setRole(value as Role)}>
            <SelectTrigger id="access-role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(roles) as Role[]).map((name) => (
                <SelectItem key={name} value={name}>
                  {roles[name].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex h-control-md items-center gap-3">
          <Switch id="access-collections" checked={collections} onCheckedChange={setCollections} />
          <Label htmlFor="access-collections">Collections feature flag</Label>
        </div>
      </div>
      <DashboardShell
        dashboard={dashboard}
        currentPath={path}
        onNavigate={setPath}
        access={access}
        user={{ name: "Hana Tesfaye", role: roles[role].label }}
        scopeTheme
        landmarks={false}
        shortcuts={false}
        className="h-[34rem] w-full rounded-lg border"
      >
        <CurrentPage access={access} />
      </DashboardShell>
    </div>
  );
}

function CurrentPage({ access }: { access: DashboardAccess }) {
  const { trail } = useDashboard();
  // The trail only includes pages this user may open, so a missing trail means no access here.
  if (!trail) {
    return (
      <DashboardPage title="No access" breadcrumbs={false}>
        <DashboardWidget
          title="This page isn't available to your role"
          status="empty"
          empty="The menu hides it, and the server refuses the request as well."
        />
      </DashboardPage>
    );
  }
  return (
    <DashboardPage title={trail.items.at(-1)?.label ?? ""}>
      <DashboardWidget title="Access for this session">
        <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-sm">
          <code>{JSON.stringify(access, null, 2)}</code>
        </pre>
      </DashboardWidget>
    </DashboardPage>
  );
}
