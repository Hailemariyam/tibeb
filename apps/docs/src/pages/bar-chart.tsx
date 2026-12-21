import { cartesianRows, chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function BarChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Bar chart"
      description="Compares amounts across categories with thin bars that grow from one baseline and round at the data end."
    >
      <ImportSection code={`import { BarChart, type ChartConfig } from "@tibeb-ui/charts";`} />
      <Section
        title="Ranked bars"
        description="Horizontal bars suit long names. Rank them, and with valueLabels each value prints at the bar's end."
      >
        <Example name="bar-chart/branches" />
      </Section>
      <Section
        title="Grouped and stacked"
        description="Grouped bars compare channels within a quarter; stacked bars show the total, with a surface gap between segments and a total in the tooltip. The layout switch sits in the chart's actions."
      >
        <Example name="bar-chart/channels" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Bar chart props"
          rows={[
            {
              name: "orientation",
              type: '"vertical" | "horizontal"',
              default: '"vertical"',
              description: "Columns or bars.",
            },
            {
              name: "stacked",
              type: "boolean",
              default: "false",
              description: "Stack series so each bar is the total.",
            },
            {
              name: "valueLabels",
              type: "boolean",
              default: "false",
              description: "Print the value at each bar's end, for one series.",
            },
            ...cartesianRows,
            ...chartFrameRows,
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The chart is a figure named by its title. Tab reaches the plot, and Left and Right arrow keys move the tooltip from bar to bar; it lists every series in that category, with the total when stacked.",
          "Table view switches the plot for a real table with a row per category and a column per series; the button reports its pressed state.",
          "Identity never rests on color alone: the legend and tooltip name each series beside its key.",
        ]}
      />
    </DocPage>
  );
}
