import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function RadioGroupPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Radio group"
      description="Chooses exactly one option from a short list that is visible all at once."
    >
      <ImportSection code={`import { RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";`} />
      <Section title="With descriptions">
        <Example name="radio-group/basic" />
      </Section>
      <Section title="Horizontal">
        <Example name="radio-group/horizontal" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="RadioGroup props"
          rows={[
            { name: "value", type: "string", description: "Controlled value." },
            {
              name: "defaultValue",
              type: "string",
              description: "Initial value when uncontrolled.",
            },
            {
              name: "onValueChange",
              type: "(value: string) => void",
              description: "Called when the selection changes.",
            },
            {
              name: "orientation",
              type: '"vertical" | "horizontal"',
              default: '"vertical"',
              description: "Layout and arrow-key direction.",
            },
            { name: "name", type: "string", description: "Submits the value with a form." },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables every option.",
            },
          ]}
        />
        <PropsTable
          caption="RadioGroupItem props"
          rows={[
            { name: "value", type: "string", description: "The option's value. Required." },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the option.",
            },
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description: "Sets aria-invalid and the destructive border.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Tab moves into and out of the group; arrow keys move between options and select them.",
          "Name the group with aria-label, or aria-labelledby pointing at a fieldset legend.",
          "For more than about seven options, or when space is tight, use a Select.",
        ]}
      />
    </DocPage>
  );
}
