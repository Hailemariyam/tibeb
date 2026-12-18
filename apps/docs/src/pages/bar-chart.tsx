import { cartesianRows, chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function BarChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Bar chart"
      description="Compare amounts across categories. Bars are thin, rounded at the data end and grow from one baseline."
    >
      <ImportSection code={`import { BarChart, type ChartConfig } from "@tibeb-ui/charts";`} />
      <Section
        title="Ranked bars"
        description="Horizontal bars suit long names. Rank them, and print each value at the bar's end."
      >
        <Example name="bar-chart/branches" />
      </Section>
      <Section
        title="Grouped and stacked"
        description="Grouped bars compare channels within a quarter; stacked bars show the total, separated by a surface gap."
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
          "The chart is a figure named by its title; the plot is focusable and arrow keys move the tooltip through the data.",
          "Table view lists every value in a real table. Identity never rests on color alone: the legend and tooltip name each series.",
        ]}
      />
    </DocPage>
  );
}
