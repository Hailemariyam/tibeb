import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AlertPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Alert"
      description="A message that stays on the page until the situation changes: a problem to fix, a warning before you act, or a result to note. Five tones, with optional actions and a dismiss button."
    >
      <ImportSection
        code={`import { Alert, AlertActions, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";`}
      />
      <Section
        title="With actions"
        description="Say what happened and what to do next, then offer the way to do it. Lists and paragraphs in AlertDescription are spaced for you."
      >
        <Example name="alert/payout" />
      </Section>
      <Section
        title="Tones"
        description="Neutral sits on the surface; the other tones use soft fills with emphasis text, which pass WCAG AA in every preset. The icon changes with the tone, so meaning never rests on color alone."
      >
        <Example name="alert/tones" />
      </Section>
      <Section
        title="Title only, custom icon, no icon"
        description="A title alone makes a one-line alert. Pass icon to replace the tone's icon, or icon={null} to drop it."
      >
        <Example name="alert/compact" />
      </Section>
      <Section
        title="Dismissible"
        description="onDismiss adds a close button. Remove the alert in response, and remember the choice if it should stay closed."
      >
        <Example name="alert/dismissible" />
      </Section>
      <Section
        title="Props"
        description="Alert, AlertTitle, AlertDescription and AlertActions also accept every native div attribute."
      >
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
          "Icons are decorative and hidden from screen readers; the title must state the meaning, because color alone does not.",
          "The dismiss button is a real button named Dismiss (translate it with dismissLabel). After dismissing, move focus somewhere sensible, as the button is gone.",
        ]}
      />
    </DocPage>
  );
}
