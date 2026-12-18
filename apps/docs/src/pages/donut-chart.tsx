import { chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DonutChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Donut & pie chart"
      description="One whole split into a few parts, read at a glance. The legend lists each part's share; the donut prints the total in the middle."
    >
      <ImportSection
        code={`import { DonutChart, PieChart, type ChartConfig } from "@tibeb-ui/charts";`}
      />
      <Section
        title="Collections by channel"
        description="Parts keep the order and color of config whatever the data order. Six parts at most; to compare parts with each other, use a horizontal bar chart."
      >
        <Example name="donut-chart/channels" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="DonutChart props"
          rows={[
            { name: "data", type: "T[]", description: "One object per part." },
            {
              name: "category / value",
              type: "keyof T",
              description: "The fields naming each part and holding its amount.",
            },
            {
              name: "config",
              type: "ChartConfig",
              description:
                "The parts keyed by category value, in drawing order. Parts missing from the data show as 0%.",
            },
            {
              name: "categoryLabel / valueLabel / shareLabel",
              type: "string",
              description: "Table view headers.",
            },
            {
              name: "valueFormatter",
              type: "(value) => string",
              description: "Formats amounts in the center, tooltip and table.",
            },
            {
              name: "variant",
              type: '"donut" | "pie"',
              default: '"donut"',
              description: "PieChart is the pie variant.",
            },
            {
              name: "totalLabel",
              type: "string",
              default: '"Total"',
              description: "Words under the total in a donut.",
            },
            ...chartFrameRows,
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The chart is a figure named by its title; the plot is focusable and arrow keys move the tooltip through the data.",
          "Table view lists every value in a real table. Identity never rests on color alone: the legend and tooltip name each series.",
        ]}
      />
    </DocPage>
  );
}
