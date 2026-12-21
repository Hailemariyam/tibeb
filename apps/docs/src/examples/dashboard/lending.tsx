import { AreaChart } from "@tibeb-ui/charts";
import {
  createDashboard,
  DashboardLink,
  DashboardPage,
  DashboardShell,
  DashboardWidget,
  useDashboard,
  type DashboardCommand,
  type DashboardNotification,
} from "@tibeb-ui/dashboard";
import { StatCard } from "@tibeb-ui/data-display";
import { Badge, Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import {
  Banknote,
  BookOpen,
  Building2,
  ClipboardCheck,
  Gauge,
  LayoutDashboard,
  Plus,
  Settings,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  Users,
} from "lucide-react";
import { useState } from "react";

// The whole application shell comes from this one configuration.
const dashboard = createDashboard({
  brand: { name: "Kaleb Lending" },
  layout: { type: "sidebar", sidebar: "collapsible", header: true, breadcrumbs: true },
  appearance: { preset: "enterprise", density: "comfortable", radius: "medium" },
  navigation: [
    { items: [{ label: "Overview", href: "/", icon: LayoutDashboard }] },
    {
      title: "Lending",
      items: [
        {
          label: "Applications",
          href: "/applications",
          icon: ClipboardCheck,
          badge: { value: 12, label: "12 waiting for review", tone: "warning" },
          permission: "applications:review",
        },
        {
          label: "Loans",
          icon: Banknote,
          items: [
            { label: "Active", href: "/loans/active" },
            {
              label: "Overdue",
              href: "/loans/overdue",
              badge: { value: 38, label: "38 overdue", tone: "destructive" },
            },
            { label: "Written off", href: "/loans/written-off", permission: "loans:write-off" },
          ],
        },
        { label: "Customers", href: "/customers", icon: Users, keywords: ["borrowers", "KYC"] },
      ],
    },
    {
      title: "Branches",
      collapsible: true,
      items: [
        { label: "Merkato", href: "/branches/merkato", icon: Building2 },
        { label: "Bole Medhanialem", href: "/branches/bole", icon: Building2 },
        { label: "Hawassa Piassa", href: "/branches/hawassa", icon: Building2 },
      ],
    },
    {
      title: "Administration",
      items: [
        { label: "Team", href: "/admin/team", icon: UserRound, permission: "team:manage" },
        { label: "Audit log", href: "/admin/audit", icon: ShieldCheck, roles: ["auditor"] },
        {
          label: "Settings",
          href: "/settings",
          icon: Settings,
          // Reached from the user menu: kept out of the sidebar, still named in breadcrumbs.
          items: [{ label: "Profile", href: "/settings/profile", hidden: true }],
        },
        { label: "NBE directives", href: "https://www.nbe.gov.et/directives/", icon: BookOpen },
      ],
    },
  ],
  footer: { text: "Kaleb Lending S.C. · Addis Ababa" },
});

// What the signed-in user may see. Your server still checks every request.
const access = {
  permissions: ["applications:review", "team:manage"],
  roles: ["branch-manager"],
};

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

const initialNotifications: DashboardNotification[] = [
  {
    id: "n1",
    title: "Abebech Bekele uploaded her trade license",
    description: "APP-3187 is ready for credit review.",
    time: minutesAgo(6),
    href: "/applications",
    tone: "info",
  },
  {
    id: "n2",
    title: "3 repayments failed on telebirr",
    description: "Retry scheduled for 14:00.",
    time: minutesAgo(48),
    href: "/loans/overdue",
    tone: "warning",
  },
  {
    id: "n3",
    title: "November portfolio report is ready",
    time: minutesAgo(60 * 26),
    read: true,
    tone: "success",
  },
];

export default function LendingDashboard() {
  const [path, setPath] = useState("/");
  const [notifications, setNotifications] = useState(initialNotifications);
  const [workspace, setWorkspace] = useState("addis-ababa");

  const markRead = (id: string) =>
    setNotifications((list) =>
      list.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );

  const commands: DashboardCommand[] = [
    {
      id: "review",
      label: "Review the next application",
      icon: <ClipboardCheck />,
      onSelect: () => setPath("/applications"),
    },
    {
      id: "invite",
      label: "Invite a loan officer",
      icon: <Plus />,
      permission: "team:manage",
      onSelect: () => setPath("/admin/team"),
    },
  ];

  return (
    <DashboardShell
      dashboard={dashboard}
      currentPath={path}
      onNavigate={setPath}
      access={access}
      user={{ name: "Hana Tesfaye", email: "hana.tesfaye@kaleb.example", role: "Branch manager" }}
      userMenuItems={[{ label: "Profile", icon: <UserRound />, href: "/settings/profile" }]}
      onSignOut={() => setPath("/")}
      notifications={notifications}
      onNotificationRead={markRead}
      onAllNotificationsRead={() =>
        setNotifications((list) => list.map((item) => ({ ...item, read: true })))
      }
      workspaces={[
        { id: "addis-ababa", name: "Addis Ababa region", description: "14 branches" },
        { id: "sidama", name: "Sidama region", description: "5 branches" },
        { id: "amhara", name: "Amhara region", description: "7 branches" },
      ]}
      workspace={workspace}
      onWorkspaceChange={setWorkspace}
      commands={commands}
      scopeTheme
      landmarks={false}
      shortcuts={false}
      className="h-[42rem] w-full"
    >
      <CurrentPage path={path} />
    </DashboardShell>
  );
}

function CurrentPage({ path }: { path: string }) {
  if (path === "/") return <Overview />;
  if (path === "/applications") {
    return (
      <DashboardPage
        title="Applications"
        description="Loan applications waiting for a credit decision, oldest first."
      >
        <ApplicationsWidget />
      </DashboardPage>
    );
  }
  return <SectionPage />;
}

const disbursements = [9.8, 10.4, 11.1, 10.7, 12.3, 12.9, 11.8, 13.4, 13.1, 14.6, 15.2].map(
  (millions, month) => ({
    month: new Date(Date.UTC(2026, month, 1)).toISOString().slice(0, 7),
    disbursed: millions,
  }),
);

function Overview() {
  return (
    <DashboardPage
      title="Overview"
      description="Portfolio health for the Addis Ababa region, updated every 15 minutes."
      actions={
        <Button size="sm">
          <Plus aria-hidden="true" />
          New application
        </Button>
      }
    >
      <div className="grid gap-4 @lg/page:grid-cols-2 @3xl/page:grid-cols-4">
        <StatCard
          label="Outstanding portfolio"
          icon={<Banknote />}
          value={formatCurrency(182_400_000, "ETB", { locale: "en-US", notation: "compact" })}
          delta={{ value: 0.038, label: "vs last month" }}
          locale="en-US"
        />
        <StatCard
          label="Disbursed in December"
          icon={<Gauge />}
          value={formatCurrency(9_620_000, "ETB", { locale: "en-US", notation: "compact" })}
          footer="14 days into the month"
          locale="en-US"
        />
        <StatCard
          label="Portfolio at risk, 30+ days"
          icon={<TriangleAlert />}
          value="4.1%"
          delta={{ value: -0.068, label: "vs last month" }}
          goodDirection="down"
          locale="en-US"
        />
        <StatCard
          label="Applications waiting"
          icon={<ClipboardCheck />}
          value="12"
          footer="Oldest submitted 3 days ago"
          locale="en-US"
        />
      </div>
      <div className="grid gap-4 @4xl/page:grid-cols-5">
        <AreaChart
          className="@4xl/page:col-span-3"
          title="Disbursements by month, 2026"
          titleAs="h2"
          data={disbursements}
          index="month"
          indexLabel="Month"
          indexFormatter={(value) =>
            new Date(`${String(value)}-01T00:00:00Z`).toLocaleDateString("en-US", {
              month: "short",
              timeZone: "UTC",
            })
          }
          config={{ disbursed: { label: "Disbursed (ETB millions)" } }}
          height={240}
          locale="en-US"
        />
        <ApplicationsWidget className="@4xl/page:col-span-2" limit={3} />
      </div>
    </DashboardPage>
  );
}

const applications = [
  {
    id: "APP-3187",
    applicant: "Abebech Bekele",
    product: "SME working capital",
    amount: 450_000,
    status: { label: "Documents complete", tone: "success" },
  },
  {
    id: "APP-3179",
    applicant: "Yonas Girma",
    product: "Asset financing, Isuzu FSR",
    amount: 2_850_000,
    status: { label: "Collateral pending", tone: "warning" },
  },
  {
    id: "APP-3175",
    applicant: "Meseret Alemu",
    product: "Salary advance",
    amount: 60_000,
    status: { label: "New", tone: "info" },
  },
  {
    id: "APP-3162",
    applicant: "Dawit Haile",
    product: "Agricultural input loan",
    amount: 185_000,
    status: { label: "Field visit booked", tone: "neutral" },
  },
] as const;

function ApplicationsWidget({ className, limit }: { className?: string; limit?: number }) {
  const shown = applications.slice(0, limit);
  return (
    <DashboardWidget
      className={className}
      title="Waiting for review"
      description="Sorted by submission date."
      footer={
        limit ? (
          <DashboardLink href="/applications" className="text-sm font-medium text-primary">
            View all 12 applications
          </DashboardLink>
        ) : null
      }
    >
      <ul className="-my-2 divide-y">
        {shown.map((application) => (
          <li key={application.id} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{application.applicant}</p>
              <p className="truncate text-xs text-muted-foreground">
                {application.id} · {application.product}
              </p>
            </div>
            <div className="grid shrink-0 justify-items-end gap-1">
              <span className="text-sm tabular-nums">
                {formatCurrency(application.amount, "ETB", { locale: "en-US" })}
              </span>
              <Badge size="sm" appearance="soft" tone={application.status.tone}>
                {application.status.label}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </DashboardWidget>
  );
}

// Every other page reads its title from the navigation through the dashboard context.
function SectionPage() {
  const { trail } = useDashboard();
  const item = trail?.items.at(-1);
  const title = item?.label ?? "Page not found";
  return (
    <DashboardPage
      title={title}
      description={`${trail?.group.title ?? "Kaleb Lending"} · ${title}`}
    >
      <DashboardWidget
        title="Recent activity"
        status="empty"
        empty={`Nothing has changed in ${title} today.`}
      />
    </DashboardPage>
  );
}
