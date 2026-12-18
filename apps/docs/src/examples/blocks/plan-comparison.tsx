import { PlanComparison } from "@tibeb-ui/blocks";

export default function PlanComparisonExample() {
  return (
    <PlanComparison
      className="rounded-lg border"
      title="Compare plans"
      description="Every limit, side by side."
      plans={[
        { id: "hobby", name: "Hobby" },
        { id: "pro", name: "Pro", highlighted: true },
        { id: "team", name: "Team" },
        { id: "enterprise", name: "Enterprise" },
      ]}
      groups={[
        {
          title: "Compute",
          rows: [
            {
              feature: "Apps",
              values: { hobby: "1", pro: "10", team: "Unlimited", enterprise: "Unlimited" },
            },
            {
              feature: "Memory",
              description: "Shared across apps",
              values: { hobby: "512 MB", pro: "4 GB", team: "16 GB", enterprise: "Dedicated" },
            },
            {
              feature: "Preview environments",
              values: { hobby: false, pro: false, team: true, enterprise: true },
            },
          ],
        },
        {
          title: "Reliability",
          rows: [
            {
              feature: "Daily backups",
              values: { hobby: false, pro: true, team: true, enterprise: true },
            },
            {
              feature: "Uptime SLA",
              values: { hobby: false, pro: "99.9%", team: "99.95%", enterprise: "99.99%" },
            },
            {
              feature: "Local data residency",
              values: { hobby: false, pro: false, team: false, enterprise: true },
            },
          ],
        },
      ]}
    />
  );
}
