import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ProgressPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Progress"
      description="A bar that shows how much of a task is done, such as an upload, or that work is going on when the amount is unknown."
    >
      <ImportSection code={`import { Progress } from "@tibeb-ui/ui";`} />
      <Section
        title="Uploads"
        description="Name each bar with aria-labelledby and show the value as text beside it. Tones mark finished and troubled items, with words that say the same."
      >
        <Example name="progress/basic" />
      </Section>
      <Section
        title="Usage against a limit"
        description="Set max to the limit instead of converting to a percentage. Three sizes fit dense lists, cards and page headers."
      >
        <Example name="progress/storage" />
      </Section>
      <Section
        title="Indeterminate"
        description="Omit value. With reduced motion, the bar is shown static instead of animating."
      >
        <Example name="progress/indeterminate" />
      </Section>
      <Section title="Props" description="Also accepts the Radix Progress props.">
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
              description:
                "Indicator color. Pair a warning or destructive tone with text that says why.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Bar height: 4, 8 or 12 pixels.",
            },
            {
              name: "aria-label / aria-labelledby",
              type: "string",
              description: "The bar's accessible name. One of them is required.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Renders role=progressbar with aria-valuemin, aria-valuemax and aria-valuenow, so screen readers read the percentage. The indeterminate state leaves aria-valuenow out.",
          "Name every bar with aria-label or aria-labelledby; several unnamed bars on a page cannot be told apart.",
          "Show the value or status as text too: color and length alone are not enough.",
        ]}
      />
    </DocPage>
  );
}
