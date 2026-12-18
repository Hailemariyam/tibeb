import { BarChart, LineChart } from "@tibeb-ui/charts";
import {
  DashboardWidget,
  useWidgetLayout,
  WidgetCustomizer,
  WidgetGrid,
  type DashboardWidgetDefinition,
  type WidgetConfig,
} from "@tibeb-ui/dashboard";
import { StatCard } from "@tibeb-ui/data-display";
import { formatCurrency } from "@tibeb-ui/utils";

const widgets: WidgetConfig[] = [
  { id: "portfolio", title: "Outstanding portfolio", size: "sm" },
  { id: "disbursed", title: "Disbursed in December", size: "sm" },
  { id: "risk", title: "Portfolio at risk, 30+ days", size: "sm" },
  { id: "waiting", title: "Applications waiting", size: "sm" },
  { id: "repayments", title: "Repayment rate by week", size: "md" },
  { id: "branches", title: "Disbursed by branch, November", size: "md" },
  { id: "officers", title: "Most applications this week", size: "full", defaultHidden: true },
];

const weeks = [96.1, 96.4, 95.8, 96.9, 97.2, 97.0, 97.6, 97.4].map((rate, index) => ({
  week: `W${index + 43}`,
  rate,
}));

const branches = [
  { branch: "Merkato", disbursed: 3.9 },
  { branch: "Bole Medhanialem", disbursed: 3.1 },
  { branch: "Hawassa Piassa", disbursed: 2.4 },
  { branch: "Adama", disbursed: 1.8 },
];

export default function WidgetsExample() {
  const controller = useWidgetLayout({ widgets, storageKey: "kaleb-lending:overview-widgets" });
  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Overview</h2>
        <WidgetCustomizer controller={controller} />
      </div>
      <WidgetGrid controller={controller} renderWidget={renderWidget} />
    </div>
  );
}

function renderWidget(widget: DashboardWidgetDefinition) {
  switch (widget.id) {
    case "portfolio":
      return (
        <StatCard
          label={widget.title}
          value={formatCurrency(182_400_000, "ETB", { locale: "en-US", notation: "compact" })}
          delta={{ value: 0.038, label: "vs last month" }}
          locale="en-US"
        />
      );
    case "disbursed":
      return (
        <StatCard
          label={widget.title}
          value={formatCurrency(9_620_000, "ETB", { locale: "en-US", notation: "compact" })}
          footer="14 days into the month"
        />
      );
    case "risk":
      return (
        <StatCard
          label={widget.title}
          value="4.1%"
          delta={{ value: -0.068, label: "vs last month" }}
          goodDirection="down"
          locale="en-US"
        />
      );
    case "waiting":
      return <StatCard label={widget.title} value="12" footer="Oldest submitted 3 days ago" />;
    case "repayments":
      return (
        <LineChart
          title={widget.title}
          titleAs="h3"
          data={weeks}
          index="week"
          indexLabel="Week"
          config={{ rate: { label: "Repaid on time (%)" } }}
          valueDomain={[94, 100]}
          height={220}
          locale="en-US"
        />
      );
    case "branches":
      return (
        <BarChart
          title={widget.title}
          titleAs="h3"
          data={branches}
          index="branch"
          indexLabel="Branch"
          config={{ disbursed: { label: "Disbursed (ETB millions)" } }}
          orientation="horizontal"
          valueLabels
          height={220}
          locale="en-US"
        />
      );
    default:
      return (
        <DashboardWidget title={widget.title} headingLevel={3}>
          <ol className="grid gap-2 text-sm sm:grid-cols-3">
            <li>
              <span className="font-medium">Yonas Girma</span> · 14 applications
            </li>
            <li>
              <span className="font-medium">Meseret Alemu</span> · 11 applications
            </li>
            <li>
              <span className="font-medium">Dawit Haile</span> · 9 applications
            </li>
          </ol>
        </DashboardWidget>
      );
  }
}
