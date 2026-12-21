import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SelectPage() {
  return (
    <DocPage
      eyebrow="Forms"
      title="Select"
      description="A button that opens a list of options in a popover and shows the chosen one, with groups, disabled options and type-ahead."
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
      <Section
        title="Grouped options"
        description="SelectGroup and SelectLabel head each group, and SelectSeparator divides them. Inside a Field the label and description connect to the trigger; an icon before SelectValue stays in the trigger."
      >
        <Example name="select/basic" />
      </Section>
      <Section
        title="Long lists"
        description="A list taller than the space available scrolls inside the popover, with scroll buttons at each end. Set a max-h class on SelectContent to cap it sooner. Typing the first letters jumps to a match."
      >
        <Example name="select/scrollable" />
      </Section>
      <Section
        title="States and sizes"
        description="A Field with an error marks the trigger invalid and reads the message with it; a disabled Field disables it. size sm, md and lg match the Input heights."
      >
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
            {
              name: "name / required",
              type: "string · boolean",
              description: "Submits the value with a native form, through a hidden select.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the select.",
            },
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean · (open) => void",
              description: "Control whether the list is open.",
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
          caption="SelectItem and SelectValue props"
          rows={[
            {
              name: "value",
              type: "string",
              description:
                "SelectItem: the value it sets. Required, and not an empty string, which means no value.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "SelectItem: shown dimmed and skipped by the keyboard.",
            },
            {
              name: "textValue",
              type: "string",
              description:
                "SelectItem: the text used for type-ahead when the children are not plain text.",
            },
            {
              name: "placeholder",
              type: "ReactNode",
              description: "SelectValue: shown in the trigger while nothing is chosen.",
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
          "Enter, Space and the arrow keys open the list; typing jumps to a matching option; Escape closes it and returns focus to the trigger.",
          "Inside a Field the trigger gets the label, description, aria-invalid and aria-required, since a button has no native required attribute.",
          "The chosen option shows a check mark as well as its highlight, so the choice never depends on color alone.",
          "The list is portalled to the body. Themes set on :root apply; a ThemeScope does not reach portalled content unless you pass its element as container.",
        ]}
      />
    </DocPage>
  );
}
