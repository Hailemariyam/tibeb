import { cartesianRows, chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function LineChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Line chart"
      description="Shows trends over time for one or more series, with end labels, dashed comparisons and reference lines for targets."
    >
      <ImportSection code={`import { LineChart, type ChartConfig } from "@tibeb-ui/charts";`} />
      <Section
        title="Revenue against a target"
        description="endLabels names each line at its last point when the ends sit apart, so no legend lookup is needed. A reference line marks the target, and its name and value are listed under the table view too."
      >
        <Example name="line-chart/revenue" />
      </Section>
      <Section
        title="Against last year"
        description="A dashed series in a muted color reads as the comparison, and its legend and tooltip keys are dashed too, so the two years differ by more than color. dots marks every point when there are only a few."
      >
        <Example name="line-chart/comparison" />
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
          "The chart is a figure named by its title. Tab reaches the plot, and Left and Right arrow keys move the tooltip from point to point; it lists every series at that point.",
          "Table view switches the plot for a real table with a row per point and a column per series, and lists reference lines underneath; the button reports its pressed state.",
          "Identity never rests on color alone: end labels, the legend and the tooltip name each series, and comparison series are dashed.",
        ]}
      />
    </DocPage>
  );
}
