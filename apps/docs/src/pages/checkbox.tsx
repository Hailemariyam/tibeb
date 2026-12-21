import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CheckboxPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Checkbox"
      description="A box that turns one option on or off, for any number of choices in a list, with an indeterminate state for a partly selected group."
    >
      <ImportSection code={`import { Checkbox } from "@tibeb-ui/ui";`} />
      <Section
        title="Group with select all"
        description='The parent box shows checked="indeterminate" while only some reports are chosen. Each child sits in a horizontal Field, which puts the box before its label and description and connects all three.'
      >
        <Example name="checkbox/basic" />
      </Section>
      <Section
        title="Choice cards"
        description="Wrap the box and its text in a Label so the whole card toggles it. has-data-[state=checked] tints the chosen cards; aria-labelledby keeps the accessible name to the title."
      >
        <Example name="checkbox/cards" />
      </Section>
      <Section
        title="States and sizes"
        description="A Field with an error marks the box invalid and reads the message with it; a disabled Field disables the box and dims its label. size md suits touch screens."
      >
        <Example name="checkbox/states" />
      </Section>
      <Section
        title="Props"
        description="Also accepts the Radix Checkbox props, including name and value for forms."
      >
        <PropsTable
          caption="Checkbox props"
          rows={[
            {
              name: "checked",
              type: 'boolean | "indeterminate"',
              description: "Controlled state. Use with onCheckedChange.",
            },
            {
              name: "defaultChecked",
              type: 'boolean | "indeterminate"',
              description: "Initial state when uncontrolled.",
            },
            {
              name: "onCheckedChange",
              type: '(checked: boolean | "indeterminate") => void',
              description: "Called when the user toggles the box.",
            },
            {
              name: "size",
              type: '"sm" | "md"',
              default: '"sm"',
              description: "Box size: 16 or 20 pixels. The pointer target is 24 pixels or more.",
            },
            {
              name: "disabled / required",
              type: "boolean",
              description: "Native form behavior. Inside a Field these come from the Field.",
            },
            {
              name: "name / value",
              type: "string",
              default: '— / "on"',
              description: "Submits the value with a native form when checked.",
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
          "Renders role=checkbox with aria-checked, including mixed for indeterminate. Space toggles it.",
          <>
            Name each box with a <InlineCode>FieldLabel</InlineCode> or a{" "}
            <InlineCode>Label htmlFor</InlineCode>; clicking the label toggles it.
          </>,
          "Put a group of boxes in a fieldset with a legend, so the group's name is read when focus enters it.",
          "The pointer target is enlarged to 24×24px without changing the visual size (WCAG 2.5.8).",
          "Inside a form a hidden native input submits the value, so native form handling works.",
        ]}
      />
    </DocPage>
  );
}
