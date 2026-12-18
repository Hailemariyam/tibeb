import { cartesianRows, chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function LineChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Line chart"
      description="Trends over time for one or several series. Name lines at their ends when the ends sit apart, and mark targets with a reference line."
    >
      <ImportSection code={`import { LineChart, type ChartConfig } from "@tibeb-ui/charts";`} />
      <Section
        title="Revenue against a target"
        description="Hover or focus the chart and use the arrow keys: the tooltip lists every series at that month. Switch to the table view for every value."
      >
        <Example name="line-chart/revenue" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Line chart props"
          rows={[
            {
              name: "curve",
              type: '"linear" | "monotone" | "step"',
              default: '"monotone"',
              description: "How points are joined.",
            },
            {
              name: "dots",
              type: "boolean",
              default: "false",
              description: "A marker on every point. The active point is always marked.",
            },
            {
              name: "endLabels",
              type: "boolean",
              default: "false",
              description: "Name each line at its last point.",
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
