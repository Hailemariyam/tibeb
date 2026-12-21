import { cartesianRows, chartFrameRows } from "../components/chart-props.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AreaChartPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Area chart"
      description="A trend with a light wash under its line, or stacked series whose top edge is the total."
    >
      <ImportSection code={`import { AreaChart, type ChartConfig } from "@tibeb-ui/charts";`} />
      <Section
        title="Single series"
        description="The title names the one series, so there is no legend, and the footer carries the takeaway. valueDomain lets the axis start above zero when the change is the story."
      >
        <Example name="area-chart/customers" />
      </Section>
      <Section
        title="Stacked"
        description="Parts of a total over time: the top edge is the whole portfolio, and the tooltip lists each part with their sum."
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
          "The chart is a figure named by its title. Tab reaches the plot, and Left and Right arrow keys move the tooltip from point to point; it lists every series at that point, with the total in a stacked chart.",
          "Table view switches the plot for a real table with a row per point and a column per series; the button reports its pressed state.",
          "Identity never rests on color alone: the legend and tooltip name each series beside its key.",
        ]}
      />
    </DocPage>
  );
}
