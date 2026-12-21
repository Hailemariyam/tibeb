import { ChartCard, ChartGrid } from "../components/chart-gallery.js";
import { InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ChartsPage() {
  return (
    <DocPage
      eyebrow="Charts"
      title="Charts"
      description="A gallery of area, bar, line, donut and composed charts on Recharts, with one look and one set of accessibility rules. Every chart has a title, a legend when it shows two or more series, a tooltip from pointer or keyboard, and a table view. Copy any chart's code into your app."
    >
      <Prose>
        <p>
          Each card is a live chart: hover or focus the plot to read values, switch to the table
          view, and use the controls in the header where a chart has them. View code shows the
          source, Copy code copies it, and the link under each chart opens its page with every prop.
        </p>
      </Prose>
      <Section
        title="Area charts"
        description="One trend, or parts of a total over time. Stack series so the top edge is the total, and use a step curve for values that change in jumps."
      >
        <ChartGrid>
          <ChartCard
            name="charts/area-interactive"
            page="/charts/area"
            pageLabel="Area chart"
            wide
          />
          <ChartCard name="area-chart/customers" page="/charts/area" pageLabel="Area chart" />
          <ChartCard name="charts/area-step" page="/charts/area" pageLabel="Area chart" />
          <ChartCard name="area-chart/portfolio" page="/charts/area" pageLabel="Area chart" wide />
        </ChartGrid>
      </Section>
      <Section
        title="Bar charts"
        description="Compare amounts. Rank the bars, turn them sideways for long names, label values when there is one series, and stack to show a total."
      >
        <ChartGrid>
          <ChartCard name="charts/bar-interactive" page="/charts/bar" pageLabel="Bar chart" wide />
          <ChartCard name="bar-chart/branches" page="/charts/bar" pageLabel="Bar chart" />
          <ChartCard name="charts/bar-regions" page="/charts/bar" pageLabel="Bar chart" />
        </ChartGrid>
      </Section>
      <Section
        title="Line charts"
        description="Trends over time. Dash a comparison such as last year, mark every point when values hold between changes, and let readers choose the series."
      >
        <ChartGrid>
          <ChartCard
            name="charts/line-interactive"
            page="/charts/line"
            pageLabel="Line chart"
            wide
          />
          <ChartCard name="charts/line-comparison" page="/charts/line" pageLabel="Line chart" />
          <ChartCard name="charts/line-step" page="/charts/line" pageLabel="Line chart" />
          <ChartCard name="line-chart/revenue" page="/charts/line" pageLabel="Line chart" wide />
        </ChartGrid>
      </Section>
      <Section
        title="Donut and pie charts"
        description="One whole in a few parts, six at most. The legend lists each share; fold the long tail into Other."
      >
        <ChartGrid>
          <ChartCard name="charts/donut-interactive" page="/charts/donut" pageLabel="Donut chart" />
          <ChartCard name="charts/donut-exports" page="/charts/donut" pageLabel="Donut chart" />
          <ChartCard name="charts/pie-regions" page="/charts/donut" pageLabel="Pie chart" />
          <ChartCard name="charts/donut-budget" page="/charts/donut" pageLabel="Donut chart" />
        </ChartGrid>
      </Section>
      <Section
        title="Composed charts"
        description="Bars, lines and areas on one shared value axis: actuals against a plan, an average or a capacity."
      >
        <ChartGrid>
          <ChartCard
            name="composed-chart/sales"
            page="/charts/composed"
            pageLabel="Composed chart"
            wide
          />
          <ChartCard
            name="charts/composed-target"
            page="/charts/composed"
            pageLabel="Composed chart"
          />
          <ChartCard
            name="charts/composed-capacity"
            page="/charts/composed"
            pageLabel="Composed chart"
          />
        </ChartGrid>
      </Section>
      <ImportSection
        code={`import { LineChart, BarChart, AreaChart, ComposedChart, DonutChart, type ChartConfig } from "@tibeb-ui/charts";

/* In your CSS, after @tibeb-ui/ui/styles.css: */
@import "@tibeb-ui/charts/styles.css";`}
      />
      <Section
        title="Chart colors"
        description="Eight categorical colors, used in this order. The order keeps neighbouring series apart for color-blind readers, and dark mode uses its own steps of the same hues."
      >
        <Example name="charts/palette" />
      </Section>
      <Section title="Choosing a chart">
        <PropsTable
          caption="Which chart for which question"
          rows={[
            {
              name: "LineChart",
              type: "Trend over time",
              description:
                "Several series over months or weeks. Name lines at their ends when they sit apart.",
            },
            {
              name: "AreaChart",
              type: "One trend, or parts of a total over time",
              description: "A single series, or stacked series whose top edge is the total.",
            },
            {
              name: "BarChart",
              type: "Compare amounts",
              description: "Categories side by side. Horizontal bars for long names; rank them.",
            },
            {
              name: "ComposedChart",
              type: "Amounts with a trend or average",
              description: "Bars and lines on one shared value axis.",
            },
            {
              name: "DonutChart / PieChart",
              type: "One whole in a few parts",
              description: "Six parts at most. To compare the parts, use a horizontal bar chart.",
            },
            {
              name: "StatCard",
              type: "One number",
              description: "From @tibeb-ui/data-display. A one-bar chart is a stat card.",
            },
          ]}
        />
      </Section>
      <Section title="Rules every chart follows">
        <Prose>
          <ul>
            <li>
              <strong>Color follows the series, never its rank.</strong> Colors come from each
              series' place in <InlineCode>config</InlineCode>, so filtering one out does not
              repaint the rest. A ninth series without a color is an error: fold small series into
              “Other” or split the chart.
            </li>
            <li>
              <strong>One value axis.</strong> Two measures on different scales go in two charts.
            </li>
            <li>
              <strong>Quiet chrome.</strong> Hairline grid in the border color, axis text in muted
              text, 2px lines, bars at most 24px thick with rounded ends, and a 2px surface gap
              between stacked segments.
            </li>
            <li>
              <strong>Text never wears a series color.</strong> Labels and values use text colors; a
              colored key beside them carries the identity.
            </li>
          </ul>
        </Prose>
      </Section>
      <Section title="Customizing colors">
        <Prose>
          <p>
            Override <InlineCode>--tb-chart-1</InlineCode> … <InlineCode>--tb-chart-8</InlineCode>{" "}
            on <InlineCode>:root</InlineCode> and <InlineCode>.dark</InlineCode>, or give a series
            its own color in config:{" "}
            <InlineCode>{'{ label: "Target", color: "var(--tb-muted-foreground)" }'}</InlineCode>.
            If you change the palette, check that neighbouring colors stay apart for color-blind
            readers and in both modes.
          </p>
        </Prose>
      </Section>
      <AccessibilityNotes
        items={[
          "Each chart is a figure named by its title. The plot is keyboard focusable: arrow keys move the tooltip through the data.",
          "Table view shows every value as a real table, so no value depends on hover or on telling colors apart.",
          "In light mode some chart colors are below 3:1 against white. The legend and table view make that safe; keep them on.",
          "Animations are off when the user prefers reduced motion.",
        ]}
      />
    </DocPage>
  );
}
