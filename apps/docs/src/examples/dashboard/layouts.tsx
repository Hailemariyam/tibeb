import {
  createDashboard,
  DashboardPage,
  DashboardShell,
  DashboardWidget,
  useDashboard,
  type Dashboard,
  type DashboardConfig,
  type DashboardLayoutConfig,
} from "@tibeb-ui/dashboard";
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@tibeb-ui/ui";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";

const config: DashboardConfig = {
  brand: { name: "Abay Academy" },
  appearance: { preset: "modern-saas" },
  navigation: [
    {
      title: "Academics",
      icon: GraduationCap,
      items: [
        { label: "Overview", href: "/", icon: LayoutDashboard },
        {
          label: "Students",
          href: "/students",
          icon: Users,
          items: [
            { label: "All students", href: "/students" },
            {
              label: "Admissions",
              href: "/students/admissions",
              badge: { value: 18, label: "18 new applications" },
            },
          ],
        },
        {
          label: "Classes",
          icon: BookOpen,
          items: [
            { label: "Grade 9", href: "/classes/grade-9" },
            { label: "Grade 10", href: "/classes/grade-10" },
          ],
        },
        { label: "Timetable", href: "/timetable", icon: CalendarDays },
      ],
    },
    {
      title: "Finance",
      icon: Wallet,
      items: [
        { label: "Fees", href: "/fees", icon: Receipt },
        { label: "Payroll", href: "/payroll", icon: Wallet },
      ],
    },
  ],
};

// Only `layout` changes between these dashboards.
const layouts = {
  collapsible: {
    label: "Collapsible sidebar",
    layout: { type: "sidebar", sidebar: "collapsible" },
  },
  mini: { label: "Mini sidebar", layout: { type: "sidebar", sidebar: "mini" } },
  horizontal: { label: "Horizontal navigation", layout: { type: "horizontal" } },
  topbar: { label: "Topbar with sections", layout: { type: "topbar" } },
  split: { label: "Split navigation", layout: { type: "split" } },
  "full-width": { label: "Full width", layout: { type: "full-width" } },
} satisfies Record<string, { label: string; layout: DashboardLayoutConfig }>;

type LayoutName = keyof typeof layouts;
const layoutNames = Object.keys(layouts) as LayoutName[];

const dashboards = Object.fromEntries(
  layoutNames.map((name) => [name, createDashboard({ ...config, layout: layouts[name].layout })]),
) as Record<LayoutName, Dashboard>;

export default function DashboardLayouts() {
  const [layout, setLayout] = useState<LayoutName>("collapsible");
  const [path, setPath] = useState("/students/admissions");
  return (
    <div className="grid w-full gap-4">
      <div className="grid max-w-xs gap-2">
        <Label htmlFor="dashboard-layout">Layout</Label>
        <Select value={layout} onValueChange={(value) => setLayout(value as LayoutName)}>
          <SelectTrigger id="dashboard-layout">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {layoutNames.map((name) => (
              <SelectItem key={name} value={name}>
                {layouts[name].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <DashboardShell
        dashboard={dashboards[layout]}
        currentPath={path}
        onNavigate={setPath}
        user={{ name: "Tigist Worku", role: "Registrar" }}
        scopeTheme
        landmarks={false}
        shortcuts={false}
        className="h-[34rem] w-full rounded-lg border"
      >
        <CurrentPage layout={layouts[layout].layout} />
      </DashboardShell>
    </div>
  );
}

function CurrentPage({ layout }: { layout: DashboardLayoutConfig }) {
  const { trail } = useDashboard();
  const title = trail?.items.at(-1)?.label ?? "Page not found";
  return (
    <DashboardPage title={title} description="The page and navigation stay the same.">
      <DashboardWidget title="Layout configuration">
        <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-sm">
          <code>{JSON.stringify({ layout }, null, 2)}</code>
        </pre>
      </DashboardWidget>
    </DashboardPage>
  );
}
