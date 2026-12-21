import { chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DonutChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Donut & pie chart"
      description="Splits one whole into a few parts read at a glance, with each part's share in the legend and the total in the donut's middle."
    >
      <ImportSection
        code={`import { DonutChart, PieChart, type ChartConfig } from "@tibeb-ui/charts";`}
      />
      <Section
        title="Donut"
        description="Parts keep the order and color of config whatever the data order, drawn clockwise from the top. Six parts at most; to compare parts with each other, use a horizontal bar chart."
      >
        <Example name="donut-chart/channels" />
      </Section>
      <Section
        title="Pie"
        description="PieChart fills the middle. Use it when the parts matter more than the total; a surface gap separates the slices."
      >
        <Example name="donut-chart/savings" />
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
          "The chart is a figure named by its title. Tab reaches the plot, and arrow keys move the tooltip from part to part; it names the part, its amount and its share.",
          "Table view switches the plot for a real table with each part's amount and share and a total row; the button reports its pressed state.",
          "Identity never rests on color alone: the legend names each part beside its key, with its share.",
        ]}
      />
    </DocPage>
  );
}
