import {
  createDashboard,
  DashboardHeader,
  DashboardMain,
  DashboardMobileNav,
  DashboardPage,
  DashboardShell,
  DashboardWidget,
  NavTree,
  UserMenu,
  useDashboard,
} from "@tibeb-ui/dashboard";
import { Badge } from "@tibeb-ui/ui";
import { BookOpen, CircleCheck, Inbox, Megaphone, UserRound } from "lucide-react";
import { useState } from "react";

// `custom` keeps the configuration, context, drawer state and theme; you arrange the parts.
const dashboard = createDashboard({
  brand: { name: "Sheba Support" },
  layout: { type: "custom", breadcrumbs: false },
  appearance: { preset: "minimal" },
  navigation: [
    {
      title: "Tickets",
      items: [
        {
          label: "Open tickets",
          href: "/tickets",
          icon: Inbox,
          badge: { value: 9, label: "9 open" },
        },
        {
          label: "Assigned to me",
          href: "/tickets/mine",
          icon: UserRound,
          badge: { value: 3, label: "3 assigned to you" },
        },
        { label: "Resolved", href: "/tickets/resolved", icon: CircleCheck },
      ],
    },
    {
      title: "Knowledge base",
      items: [
        { label: "Articles", href: "/articles", icon: BookOpen },
        { label: "Announcements", href: "/announcements", icon: Megaphone },
      ],
    },
  ],
});

export default function CustomDashboardLayout() {
  const [path, setPath] = useState("/tickets");
  return (
    <DashboardShell
      dashboard={dashboard}
      currentPath={path}
      onNavigate={setPath}
      scopeTheme
      landmarks={false}
      shortcuts={false}
      className="h-[36rem] w-full"
    >
      <SupportLayout />
    </DashboardShell>
  );
}

function SupportLayout() {
  const { navigation, labels } = useDashboard();
  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          tools={<UserMenu user={{ name: "Liya Mengistu", role: "Support lead" }} />}
        />
        <div className="flex min-h-0 flex-1">
          <nav
            aria-label={labels.navigation}
            className="hidden w-56 shrink-0 overflow-y-auto border-e p-3 @3xl/dashboard:block"
          >
            <NavTree groups={navigation} />
          </nav>
          <DashboardMain landmark={false}>
            <Tickets />
          </DashboardMain>
          <ActivityPanel />
        </div>
      </div>
      <DashboardMobileNav />
    </>
  );
}

const tickets = [
  { id: "#4821", subject: "Card payment declined twice", customer: "Kidist A.", priority: "High" },
  {
    id: "#4818",
    subject: "Cannot reset PIN from the app",
    customer: "Amanuel T.",
    priority: "Normal",
  },
  { id: "#4815", subject: "Request for a bank statement", customer: "Rahel M.", priority: "Low" },
];

function Tickets() {
  const { trail } = useDashboard();
  const title = trail?.items.at(-1)?.label ?? "Tickets";
  return (
    <DashboardPage title={title} description="Replies are due within 4 business hours.">
      <DashboardWidget title="Queue">
        <ul className="-my-2 divide-y">
          {tickets.map((ticket) => (
            <li key={ticket.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{ticket.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {ticket.id} · {ticket.customer}
                </p>
              </div>
              <Badge
                size="sm"
                appearance="soft"
                tone={ticket.priority === "High" ? "destructive" : "neutral"}
              >
                {ticket.priority}
              </Badge>
            </li>
          ))}
        </ul>
      </DashboardWidget>
    </DashboardPage>
  );
}

function ActivityPanel() {
  return (
    <aside
      aria-labelledby="support-activity"
      className="hidden w-60 shrink-0 overflow-y-auto border-s p-card @3xl/dashboard:block"
    >
      <h2 id="support-activity" className="text-sm font-semibold">
        Live activity
      </h2>
      <ol className="mt-3 grid gap-3 text-sm">
        <li>
          <span className="font-medium">Yared</span> replied to #4818
          <span className="block text-xs text-muted-foreground">2 minutes ago</span>
        </li>
        <li>
          <span className="font-medium">Liya</span> assigned #4821 to herself
          <span className="block text-xs text-muted-foreground">9 minutes ago</span>
        </li>
        <li>
          <span className="font-medium">Bethlehem</span> resolved #4809
          <span className="block text-xs text-muted-foreground">21 minutes ago</span>
        </li>
      </ol>
    </aside>
  );
}
