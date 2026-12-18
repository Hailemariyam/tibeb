import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ProgressPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Progress"
      description="Shows how much of a task is complete, or that work is ongoing when the amount is unknown."
    >
      <ImportSection code={`import { Progress } from "@tibeb-ui/ui";`} />
      <Section title="Determinate">
        <Example name="progress/basic" />
      </Section>
      <Section
        title="Indeterminate"
        description="Omit value. With reduced motion, the bar is shown static instead of animating."
      >
        <Example name="progress/indeterminate" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Progress props"
          rows={[
            {
              name: "value",
              type: "number | null",
              default: "null",
              description: "0 to max. null shows the indeterminate state.",
            },
            {
              name: "max",
              type: "number",
              default: "100",
              description: "The value when complete.",
            },
            {
              name: "tone",
              type: '"primary" | "success" | "warning" | "destructive" | "info"',
              default: '"primary"',
              description: "Indicator color.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Bar height.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Renders role=progressbar with aria-valuenow. Name it with aria-label or aria-labelledby.",
          "Show the value or status as text too: color and length alone are not enough.",
        ]}
      />
    </DocPage>
  );
}
