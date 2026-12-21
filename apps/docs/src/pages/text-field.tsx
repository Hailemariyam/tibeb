import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function TextFieldPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Input, Textarea & Label"
      description="Single- and multi-line text fields with density-aware sizes, invalid and disabled states, and labels with an optional required marker."
    >
      <ImportSection
        code={`import { Field, FieldDescription, FieldLabel, Input, Label, Textarea } from "@tibeb-ui/ui";`}
      />
      <Section
        title="Input"
        description="Put each input in a Field: the FieldLabel points at it, the FieldDescription is read when it is focused, and required shows the marker and sets the attribute. Fields can share a row on wide screens."
      >
        <Example name="text-field/input" />
      </Section>
      <Section
        title="States and sizes"
        description="A Field with an error marks the input invalid and reads the message with it. A disabled Field dims the label too; readOnly keeps the value selectable and focusable. size sm, md and lg follow the theme density."
      >
        <Example name="text-field/states" />
      </Section>
      <Section
        title="File"
        description="type file uses the same surface, with the browser's button styled to match. For drag and drop, a file list and upload progress, use the FileUploader."
      >
        <Example name="text-field/file" />
      </Section>
      <Section
        title="Textarea"
        description="autoResize grows the field with its content in browsers that support field-sizing. A counter can sit in the FieldDescription beside the hint."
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
            Every field needs a visible <InlineCode>FieldLabel</InlineCode> or{" "}
            <InlineCode>Label</InlineCode>. Placeholders are hints, not labels: they disappear as
            soon as someone types.
          </>,
          "Inside a Field the input gets its id, aria-describedby for the description and error, aria-invalid and required without extra wiring.",
          <>
            Set <InlineCode>required</InlineCode> on the control itself; the label&apos;s marker is
            visual only.
          </>,
          "Text is 16px on small screens so mobile browsers do not zoom in on focus.",
          "Error messages should say how to fix the problem, not only that it exists.",
          "Set autoComplete (name, email, tel) and inputMode so browsers fill the field and phones open the right keyboard.",
        ]}
      />
    </DocPage>
  );
}
