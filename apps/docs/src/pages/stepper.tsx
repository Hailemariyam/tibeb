import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function StepperPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Stepper"
      description="Shows progress through a sequence of steps, such as onboarding or checkout. For a complete multi-step form with validation, use MultiStepForm."
    >
      <ImportSection code={`import { Stepper } from "@tibeb-ui/navigation";`} />
      <Section
        title="Horizontal"
        description="Completed steps become buttons when onStepSelect is set. When the stepper is narrow only the markers show, so display the current title nearby. It responds to its own width, not the screen."
      >
        <Example name="stepper/horizontal" />
      </Section>
      <Section
        title="Vertical"
        description="Fits a sidebar or a tracking timeline with longer descriptions."
      >
        <Example name="stepper/vertical" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Stepper props"
          rows={[
            {
              name: "steps",
              type: "{ title, description? }[]",
              description: "The steps, in order.",
            },
            {
              name: "current",
              type: "number",
              description: "Zero-based index of the current step.",
            },
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: "Layout direction.",
            },
            {
              name: "onStepSelect",
              type: "(index: number) => void",
              description: "Makes completed steps buttons that go back to them.",
            },
            {
              name: "statusLabels",
              type: "{ complete, current, upcoming }",
              default: '"Completed", "Current", "Not started"',
              description: "Words read before each title by screen readers. Translate them.",
            },
            {
              name: "aria-label",
              type: "string",
              default: '"Progress"',
              description: "Name of the navigation landmark.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            An ordered list in a labelled <InlineCode>nav</InlineCode>, with{" "}
            <InlineCode>aria-current="step"</InlineCode> on the current step.
          </>,
          "Each step's status is spoken before its title, and shown by a check mark or number, not by colour alone.",
          "Upcoming steps are not interactive, so users cannot skip validation.",
        ]}
      />
    </DocPage>
  );
}
