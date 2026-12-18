import {
  createDashboard,
  DashboardProvider,
  DashboardSearch,
  type DashboardCommand,
} from "@tibeb-ui/dashboard";
import { Download, Send, UserPlus } from "lucide-react";
import { useState } from "react";

const dashboard = createDashboard({
  brand: { name: "Abay Academy" },
  navigation: [
    {
      title: "Academics",
      items: [
        { label: "Overview", href: "/" },
        {
          label: "Students",
          href: "/students",
          keywords: ["pupils", "roster"],
          items: [{ label: "Admissions", href: "/students/admissions", keywords: ["enrollment"] }],
        },
        { label: "Timetable", href: "/timetable", description: "Weekly periods by grade" },
      ],
    },
    {
      title: "Finance",
      items: [
        { label: "Fees", href: "/fees", keywords: ["tuition", "invoices"] },
        { label: "Payroll", href: "/payroll", permission: "payroll:view" },
      ],
    },
  ],
});

export default function SearchExample() {
  const [path, setPath] = useState("/");
  const [status, setStatus] = useState("");

  const commands: DashboardCommand[] = [
    {
      id: "enroll",
      label: "Enroll a student",
      icon: <UserPlus />,
      keywords: ["admission", "register"],
      onSelect: () => setStatus("Opened the enrollment form."),
    },
    {
      id: "remind",
      label: "Send fee reminders by SMS",
      icon: <Send />,
      permission: "fees:remind",
      onSelect: () => setStatus("Queued 46 fee reminders."),
    },
    {
      id: "export",
      label: "Export the Grade 10 roster",
      group: "Reports",
      icon: <Download />,
      onSelect: () => setStatus("Downloaded grade-10-roster.csv."),
    },
  ];

  return (
    // Header tools adapt to the dashboard's width; outside a shell, name that container yourself.
    <div className="@container/dashboard grid w-full max-w-3xl justify-items-start gap-3">
      <DashboardProvider
        dashboard={dashboard}
        currentPath={path}
        onNavigate={(href) => {
          setPath(href);
          setStatus("");
        }}
        access={{ permissions: ["fees:remind"] }}
      >
        <DashboardSearch commands={commands} shortcut={false} />
      </DashboardProvider>
      <p role="status" className="text-sm text-muted-foreground">
        {status || `Current page: ${path}`}
      </p>
    </div>
  );
}
