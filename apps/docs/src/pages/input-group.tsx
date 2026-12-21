import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function InputGroupPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Input group"
      description="A text field with icons, text, keyboard hints and small buttons attached. The whole box focuses, errors and disables as one field."
    >
      <ImportSection
        code={`import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@tibeb-ui/ui";`}
      />
      <Section
        title="Search"
        description="An icon before the field, a live result count and a key hint after it. Press / anywhere on this page to jump into the search."
      >
        <Example name="input-group/search" />
      </Section>
      <Section
        title="Prefixes and suffixes"
        description="InputGroupText holds fixed parts of the value, such as a protocol or a domain. Clicking them focuses the field. Size the group like an Input."
      >
        <Example name="input-group/url" />
      </Section>
      <Section
        title="Buttons and tooltips"
        description="InputGroupButton is a small ghost button that fits inside the box. Give icon-only buttons an aria-label; a Tooltip can explain more."
      >
        <Example name="input-group/price" />
      </Section>
      <Section
        title="Textarea with a toolbar"
        description="A block-end addon becomes a toolbar under InputGroupTextarea: attach, an answer style, a character count and send. Enter sends; Shift+Enter adds a line."
      >
        <Example name="input-group/prompt" />
      </Section>
      <Section
        title="In a field"
        description="InputGroupInput joins a Field like Input does: the label, description and error connect, and the whole group turns red or dims."
      >
        <Example name="input-group/field" />
      </Section>
      <Section
        title="Props"
        description="Each part also accepts the native attributes of its element. InputGroupButton accepts every Button prop."
      >
        <PropsTable
          caption="InputGroup props"
          rows={[
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description:
                "Height of a single-line group, matching inputs and buttons of the same size. Groups with a textarea or block addons grow with their content.",
            },
          ]}
        />
        <PropsTable
          caption="InputGroupAddon props"
          rows={[
            {
              name: "align",
              type: '"inline-start" | "inline-end" | "block-start" | "block-end"',
              default: '"inline-start"',
              description:
                "Before or after the field on its line, or a full-width row above or below it. Keep the source order the same as the visual order.",
            },
          ]}
        />
        <PropsTable
          caption="InputGroupButton props"
          rows={[
            {
              name: "size",
              type: '"xs" | "icon-xs" | "sm" | "icon-sm"',
              default: '"xs"',
              description:
                "xs sizes fit a single-line group of any size; sm sizes suit block addons such as a toolbar.",
            },
            {
              name: "variant",
              type: "ButtonVariant",
              default: '"ghost"',
              description: "Any Button variant: secondary for a labelled action, primary for send.",
            },
          ]}
        />
        <PropsTable
          caption="InputGroupInput and InputGroupTextarea props"
          rows={[
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description:
                "Sets aria-invalid; the group shows the destructive border. A Field with an error sets it for you.",
            },
            {
              name: "autoResize",
              type: "boolean",
              default: "false",
              description:
                "Textarea only. Grow with the content (up to 20rem) in browsers that support field-sizing.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The field keeps its own label: a Field, a Label with htmlFor or an aria-label. The group is only a visual box.",
          "Screen readers do not read addon text with the field. When a prefix or suffix matters (a currency, a domain), say it in the label or the description too.",
          "Addon buttons are separate tab stops after the field, in source order. Icon-only buttons need an aria-label.",
          "Focus shows on the whole box with the ring color and, in Windows High Contrast, a system outline. Invalid fields keep the destructive border while focused.",
          "Clicking an addon's empty area focuses the field, like clicking a label. Keyboard users reach the field directly with Tab.",
        ]}
      />
    </DocPage>
  );
}
