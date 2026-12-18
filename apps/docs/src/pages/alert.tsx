import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AlertPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Alert"
      description="A prominent message about the page or a task, in five tones, with optional actions and dismissal."
    >
      <ImportSection
        code={`import { Alert, AlertActions, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";`}
      />
      <Section
        title="Tones"
        description="Soft fills use the derived soft and emphasis colors, which pass AA in every preset."
      >
        <Example name="alert/tones" />
      </Section>
      <Section title="Actions and dismissal">
        <Example name="alert/dismissible" />
      </Section>
      <Section title="Props" description="Also accepts every native div attribute.">
        <PropsTable
          caption="Alert props"
          rows={[
            {
              name: "tone",
              type: '"neutral" | "info" | "success" | "warning" | "destructive"',
              default: '"neutral"',
              description: "Color and default icon.",
            },
            {
              name: "icon",
              type: "ReactNode | null",
              description: "Replaces the tone's icon; null hides it.",
            },
            {
              name: "onDismiss",
              type: "() => void",
              description: "Shows a dismiss button. Remove the alert in response.",
            },
            {
              name: "dismissLabel",
              type: "string",
              default: '"Dismiss"',
              description: "Accessible name of the dismiss button.",
            },
            {
              name: "role",
              type: '"alert" | "status"',
              description: "Set only for alerts inserted dynamically, so they are announced.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Alerts present on page load need no role. When you add one in response to an event, use{" "}
            <InlineCode>role=&quot;alert&quot;</InlineCode> for urgent errors and{" "}
            <InlineCode>role=&quot;status&quot;</InlineCode> for other updates.
          </>,
          "Icons are decorative; the title must state the meaning, because color alone does not.",
        ]}
      />
    </DocPage>
  );
}
