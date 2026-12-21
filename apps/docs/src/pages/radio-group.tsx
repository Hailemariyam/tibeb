import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function RadioGroupPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Radio group"
      description="A set of options where exactly one can be chosen, all visible at once, such as a delivery speed or a billing period."
    >
      <ImportSection code={`import { RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";`} />
      <Section
        title="Choice cards"
        description="Each option is a Label that wraps the radio, an icon and its text, so a click anywhere on the row chooses it. aria-labelledby names the radio by its title and aria-describedby adds the price and detail."
      >
        <Example name="radio-group/basic" />
      </Section>
      <Section
        title="Horizontal"
        description="orientation horizontal lays the options in a row that wraps, and the Left and Right arrow keys move between them. Inside a Field the FieldLabel names the group."
      >
        <Example name="radio-group/horizontal" />
      </Section>
      <Section
        title="Required, invalid and disabled"
        description="A Field with an error marks every option invalid and reads the message with the group. A disabled option stays visible but is skipped by the arrow keys."
      >
        <Example name="radio-group/states" />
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
          "Tab moves into the group, to the checked option or else the first; arrow keys move between options and select them, wrapping at the ends.",
          "Name the group with a FieldLabel, aria-label, or aria-labelledby pointing at a fieldset legend.",
          "The checked option shows a filled dot, so the choice never depends on color alone; in forced-colors mode the dot uses the system colors.",
          "For more than about seven options, or when space is tight, use a Select.",
        ]}
      />
    </DocPage>
  );
}
