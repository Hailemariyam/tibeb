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
        title="Sign-up flow"
        description="Above a form, the stepper shows how far along people are. With onStepSelect, completed steps become buttons that go back; moving forward stays with your Next button, so each step can be checked first."
      >
        <Example name="stepper/horizontal" />
      </Section>
      <Section
        title="Vertical"
        description="Fits a sidebar or a tracking timeline, with room for longer descriptions under each step."
      >
        <Example name="stepper/vertical" />
      </Section>
      <Section
        title="Narrow"
        description="The stepper responds to its own width, not the screen: below 32rem only the markers show, and below 56rem the descriptions hide. Show the current step's title nearby."
      >
        <Example name="stepper/compact" />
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
