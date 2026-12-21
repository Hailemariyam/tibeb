import { cartesianRows, chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ComposedChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Composed chart"
      description="Bars, areas and lines on one shared value axis: amounts with an average, a forecast or a running total."
    >
      <ImportSection code={`import { ComposedChart, type ChartConfig } from "@tibeb-ui/charts";`} />
      <Section
        title="Shipments with an average"
        description="Set each series' type in config: areas draw first, then bars, then lines on top. Everything shares one value axis; give a measure on another scale its own chart."
      >
        <Example name="composed-chart/sales" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Composed chart props"
          rows={[
            {
              name: "config[key].type",
              type: '"bar" | "line" | "area"',
              default: '"bar"',
              description: "How to draw each series.",
            },
            {
              name: "config[key].dashed",
              type: "boolean",
              default: "false",
              description:
                "Line series only: a dashed stroke for a comparison, such as the previous period or a target. Its legend and tooltip keys are dashed too.",
            },
            ...cartesianRows,
            ...chartFrameRows,
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The chart is a figure named by its title. Tab reaches the plot, and Left and Right arrow keys move the tooltip from week to week; it lists every series at that point.",
          "Table view switches the plot for a real table, with reference lines listed underneath; the button reports its pressed state.",
          "Identity never rests on color alone: the legend and tooltip keys mirror each mark, a square for bars and a line for lines.",
        ]}
      />
    </DocPage>
  );
}
