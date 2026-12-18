import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TextFieldPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Input, Textarea & Label"
      description="Text entry controls with density-aware sizes, invalid and disabled states, and labels with an optional required marker."
    >
      <ImportSection code={`import { Input, Label, Textarea } from "@tibeb-ui/ui";`} />
      <Section
        title="Input"
        description="Connect hint text with aria-describedby so it is read when the field is focused."
      >
        <Example name="text-field/input" />
      </Section>
      <Section
        title="States and sizes"
        description="invalid sets aria-invalid and the destructive border. Pair it with an error message linked by aria-describedby."
      >
        <Example name="text-field/states" />
      </Section>
      <Section
        title="Textarea"
        description="autoResize grows the field with its content in browsers that support field-sizing."
      >
        <Example name="text-field/textarea" />
      </Section>
      <Section title="Props" description="Each also accepts every native attribute of its element.">
        <PropsTable
          caption="Input props"
          rows={[
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Control height and text size. Heights follow the theme density.",
            },
            {
              name: "htmlSize",
              type: "number",
              description: "The native size attribute (visible width in characters).",
            },
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description: "Sets aria-invalid and the destructive border.",
            },
          ]}
        />
        <PropsTable
          caption="Textarea props"
          rows={[
            {
              name: "autoResize",
              type: "boolean",
              default: "false",
              description: "Grow with the content instead of scrolling.",
            },
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description: "Sets aria-invalid and the destructive border.",
            },
          ]}
        />
        <PropsTable
          caption="Label props"
          rows={[
            {
              name: "htmlFor",
              type: "string",
              description: "The id of the control this label names.",
            },
            {
              name: "required",
              type: "boolean",
              default: "false",
              description: "Shows a required marker, hidden from assistive technology.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Every field needs a visible <InlineCode>Label</InlineCode>. Placeholders are hints, not
            labels.
          </>,
          <>
            Set <InlineCode>required</InlineCode> on the control itself; the label&apos;s marker is
            visual only.
          </>,
          "Text is 16px on small screens so mobile browsers do not zoom in on focus.",
          "Error messages should say how to fix the problem, not only that it exists.",
        ]}
      />
    </DocPage>
  );
}
