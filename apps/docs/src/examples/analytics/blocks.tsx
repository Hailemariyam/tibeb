import { AnalyticsSummary, BreakdownList, MetricGrid } from "@tibeb-ui/pages";
import { Globe, Mail, MessageCircle, Search } from "lucide-react";

const etb = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "ETB",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

/** The sections of an analytics page work on their own, such as on a dashboard. */
export default function AnalyticsBlocksExample() {
  return (
    <div className="@container/page grid w-full gap-4">
      <MetricGrid
        aria-label="This week"
        comparisonLabel="vs last week"
        locale="en-US"
        metrics={[
          { id: "trials", label: "Trials started", value: 184, previous: 152 },
          { id: "paid", label: "Became paying", value: 41, previous: 44 },
          {
            id: "mrr",
            label: "New monthly revenue",
            value: 96_400,
            previous: 81_250,
            format: etb,
          },
        ]}
      />
      <div className="grid grid-cols-1 gap-4 @2xl/page:grid-cols-2">
        <BreakdownList
          title="Where trials come from"
          description="Last 7 days, against the week before."
          locale="en-US"
          items={[
            { label: "Search", value: 72, previous: 58, icon: <Search /> },
            { label: "Referrals", value: 51, previous: 32, icon: <MessageCircle /> },
            { label: "Website", value: 38, previous: 41, icon: <Globe /> },
            { label: "Newsletter", value: 23, previous: 21, icon: <Mail /> },
          ]}
        />
        <AnalyticsSummary
          title="This week"
          titleAs="h3"
          insights={[
            {
              id: "referrals",
              tone: "positive",
              title: "Referrals are up 59%",
              detail: "The accountant partner program sent 19 trials.",
            },
            {
              id: "conversion",
              tone: "negative",
              title: "Fewer trials became paying",
              detail: "41 against 44. Most stopped at adding a bank account.",
            },
          ]}
        />
      </div>
    </div>
  );
}
