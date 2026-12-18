import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CheckboxPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Checkbox"
      description="Selects any number of options, with an indeterminate state for partly selected groups."
    >
      <ImportSection code={`import { Checkbox } from "@tibeb-ui/ui";`} />
      <Section
        title="Group with select all"
        description='The parent checkbox shows checked="indeterminate" while only some reports are selected.'
      >
        <Example name="checkbox/basic" />
      </Section>
      <Section title="States and sizes">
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
            { name: "size", type: '"sm" | "md"', default: '"sm"', description: "Box size." },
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
            Name each box with a <InlineCode>Label htmlFor</InlineCode>; clicking the label toggles
            it.
          </>,
          "The pointer target is enlarged to 24×24px without changing the visual size (WCAG 2.5.8).",
          "Inside a form a hidden native input submits the value, so native form handling works.",
        ]}
      />
    </DocPage>
  );
}
