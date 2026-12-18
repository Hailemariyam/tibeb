import {
  createDashboard,
  DashboardPage,
  DashboardShell,
  DashboardWidget,
  useDashboard,
} from "@tibeb-ui/dashboard";
import { Badge } from "@tibeb-ui/ui";
import { CalendarClock, FlaskConical, HeartPulse, Receipt, Users } from "lucide-react";
import { useState } from "react";

const dashboard = createDashboard({
  brand: { name: "Tena Clinic" },
  layout: { type: "sidebar", sidebar: "collapsible" },
  appearance: { preset: "corporate" },
  navigation: [
    {
      items: [
        { label: "Today", href: "/", icon: HeartPulse },
        {
          label: "Appointments",
          href: "/appointments",
          icon: CalendarClock,
          badge: { value: 4, label: "4 waiting to check in" },
        },
        { label: "Patients", href: "/patients", icon: Users },
      ],
    },
    {
      title: "Records",
      items: [
        { label: "Lab results", href: "/lab", icon: FlaskConical },
        { label: "Billing", href: "/billing", icon: Receipt },
      ],
    },
  ],
});

// The shell responds to its own width, so a narrow frame shows the phone layout on any screen.
export default function MobileDashboard() {
  const [path, setPath] = useState("/appointments");
  return (
    <DashboardShell
      dashboard={dashboard}
      currentPath={path}
      onNavigate={setPath}
      user={{ name: "Mekdes Assefa", role: "General practitioner" }}
      scopeTheme
      landmarks={false}
      shortcuts={false}
      className="h-[38rem] w-full max-w-[22.5rem] rounded-2xl border shadow-lg"
    >
      <Appointments />
    </DashboardShell>
  );
}

const appointments = [
  { time: "09:30", patient: "Hirut Kebede", reason: "Blood pressure follow-up", checkedIn: true },
  { time: "10:00", patient: "Samuel Bekele", reason: "Lab results review", checkedIn: true },
  { time: "10:15", patient: "Eden Tadesse", reason: "Vaccination, 6 weeks", checkedIn: false },
];

function Appointments() {
  const { trail } = useDashboard();
  const title = trail?.items.at(-1)?.label ?? "Page not found";
  return (
    <DashboardPage title={title} description="Monday morning, room 3.">
      <DashboardWidget title="Next patients">
        <ul className="-my-2 divide-y">
          {appointments.map((appointment) => (
            <li key={appointment.time} className="flex items-start gap-3 py-2">
              <span className="w-12 shrink-0 text-sm font-medium tabular-nums">
                {appointment.time}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{appointment.patient}</p>
                <p className="text-xs text-muted-foreground">{appointment.reason}</p>
              </div>
              {appointment.checkedIn ? (
                <Badge size="sm" appearance="soft" tone="success">
                  Checked in
                </Badge>
              ) : null}
            </li>
          ))}
        </ul>
      </DashboardWidget>
    </DashboardPage>
  );
}
