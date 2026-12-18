import { cartesianRows, chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AreaChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Area chart"
      description="One trend with a light wash under the line, or stacked series whose top edge is the total."
    >
      <ImportSection code={`import { AreaChart, type ChartConfig } from "@tibeb-ui/charts";`} />
      <Section
        title="Single series"
        description="The title names the series, so there is no legend. valueDomain lets the axis start above zero."
      >
        <Example name="area-chart/customers" />
      </Section>
      <Section
        title="Stacked"
        description="Parts of a total over time. The top edge is the whole portfolio."
      >
        <Example name="area-chart/portfolio" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Area chart props"
          rows={[
            {
              name: "curve",
              type: '"linear" | "monotone" | "step"',
              default: '"monotone"',
              description: "How points are joined.",
            },
            {
              name: "stacked",
              type: "boolean",
              default: "false",
              description: "Stack the series.",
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
