import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SelectPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Select"
      description="Chooses one option from a list that opens in a popover, with groups, disabled options and type-ahead."
    >
      <ImportSection
        code={`import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";`}
      />
      <Section title="Grouped options">
        <Example name="select/basic" />
      </Section>
      <Section title="States and sizes">
        <Example name="select/states" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Select props"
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
              description: "Called when an option is chosen.",
            },
            { name: "name", type: "string", description: "Submits the value with a form." },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the select.",
            },
          ]}
        />
        <PropsTable
          caption="SelectTrigger props"
          rows={[
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Matches Input sizes.",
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
          caption="SelectContent props"
          rows={[
            {
              name: "position",
              type: '"popper" | "item-aligned"',
              default: '"popper"',
              description:
                "popper opens below the trigger at its width; item-aligned overlays the selected item on the trigger.",
            },
            {
              name: "container",
              type: "HTMLElement | null",
              default: "document.body",
              description: "Where the list is portalled.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The trigger has role=combobox. Name it with a <InlineCode>Label htmlFor</InlineCode>{" "}
            matching the trigger&apos;s id.
          </>,
          "Enter, Space and the arrow keys open the list; typing jumps to a matching option; Escape closes it and returns focus.",
          "The list is portalled to the body. Themes set on :root apply; a ThemeScope does not reach portalled content unless you pass its element as container.",
        ]}
      />
    </DocPage>
  );
}
