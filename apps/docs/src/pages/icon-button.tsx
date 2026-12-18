import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function IconButtonPage() {
  return (
    <DocPage
      eyebrow="Actions"
      title="Icon button"
      description="A square button with only an icon. Its label is required, so it always has an accessible name."
    >
      <ImportSection code={`import { IconButton } from "@tibeb-ui/ui";`} />
      <Section
        title="With tooltips"
        description="Show the label in a tooltip so sighted pointer users can discover what each icon does."
      >
        <Example name="icon-button/toolbar" />
      </Section>
      <Section title="Variants and sizes">
        <Example name="icon-button/variants" />
      </Section>
      <Section title="Props" description="Also accepts the Button props except text-related ones.">
        <PropsTable
          caption="IconButton props"
          rows={[
            {
              name: "label",
              type: "string",
              description: 'Accessible name. Required. Describe the action ("Delete invoice").',
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Square size.",
            },
            {
              name: "variant",
              type: "ButtonVariant",
              default: '"ghost"',
              description: "Any Button variant.",
            },
            {
              name: "loading",
              type: "boolean",
              default: "false",
              description: "Shows a spinner and blocks activation while staying focusable.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "Render a link or other element with icon button styling.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            <InlineCode>label</InlineCode> becomes the aria-label. Mark the icon itself with
            aria-hidden (lucide icons are hidden by default).
          </>,
          "A tooltip supplements the label; it does not replace it.",
          "Color alone must not distinguish destructive actions: use a clear label as well.",
        ]}
      />
    </DocPage>
  );
}
