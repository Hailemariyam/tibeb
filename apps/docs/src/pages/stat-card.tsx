import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function StatCardPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Stat card"
      description="A headline figure with its change and recent trend, for when the story is one number rather than a chart."
    >
      <ImportSection
        code={`import { DeltaIndicator, relativeChange, StatCard } from "@tibeb-ui/data-display";`}
      />
      <Section
        title="KPI row"
        description="The change is colored by whether it is good (late repayments going up is bad) and always shows an arrow and a sign. The sparkline is a quiet trend with the latest value marked, and the figure steps down a size when four cards share a row."
      >
        <Example name="stat-card/kpis" />
      </Section>
      <Section
        title="Change on its own"
        description="DeltaIndicator is the change from a stat card, for tables and lists. relativeChange works out the fraction from two figures, and returns undefined when there is nothing to compare with. For rates, show the difference in points with format."
      >
        <Example name="stat-card/delta" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="StatCard props"
          rows={[
            {
              name: "label",
              type: "string",
              description: "What is measured, in sentence case. Names the card.",
            },
            {
              name: "value",
              type: "ReactNode",
              description:
                'The figure, already formatted, e.g. with formatCurrency(…, { notation: "compact" }).',
            },
            {
              name: "delta",
              type: "{ value: number; label?: string; format?: (value) => string }",
              description:
                "The change as a fraction (0.124 is +12.4%), what it compares with, and an optional format such as points.",
            },
            {
              name: "goodDirection",
              type: '"up" | "down" | "neutral"',
              default: '"up"',
              description: "Which way is good.",
            },
            {
              name: "trend / trendLabel",
              type: "number[] · string",
              description:
                "Recent values for the sparkline, and words describing it for screen readers.",
            },
            {
              name: "icon / footer",
              type: "ReactNode",
              description: "A decorative icon and a footnote.",
            },
            {
              name: "loading",
              type: "boolean",
              description: "Placeholder while the figure loads.",
            },
          ]}
        />
        <PropsTable
          caption="DeltaIndicator props"
          rows={[
            {
              name: "value",
              type: "number",
              description: "The change: a fraction, or a difference when you pass format.",
            },
            {
              name: "goodDirection",
              type: '"up" | "down" | "neutral"',
              default: '"up"',
              description: "Which way is good.",
            },
            { name: "label", type: "ReactNode", description: 'After the figure: "vs last month".' },
            {
              name: "format",
              type: "(value: number) => string",
              description: "Replaces the signed percentage, e.g. with points.",
            },
            { name: "size", type: '"sm" | "md"', default: '"md"', description: "Text size." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each card is a group named by its label, so the value and change are read in context.",
          "Good and bad changes differ by sign and arrow as well as color.",
          "The sparkline is hidden from screen readers; describe the trend with trendLabel when it matters.",
        ]}
      />
    </DocPage>
  );
}
