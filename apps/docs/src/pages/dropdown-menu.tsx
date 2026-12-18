import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DropdownMenuPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Dropdown menu"
      description="A menu of actions or options opened from a button, with submenus, checkable items and keyboard navigation."
    >
      <ImportSection
        code={`import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@tibeb-ui/ui";`}
      />
      <Section title="Row actions">
        <Example name="dropdown-menu/actions" />
      </Section>
      <Section
        title="Checkbox and radio items"
        description="Prevent onSelect's default to keep the menu open while toggling several items."
      >
        <Example name="dropdown-menu/options" />
      </Section>
      <Section title="Props" description="The parts also accept the Radix DropdownMenu props.">
        <PropsTable
          caption="DropdownMenuItem props"
          rows={[
            {
              name: "onSelect",
              type: "(event: Event) => void",
              description: "Runs the action. Fires for pointer and keyboard activation.",
            },
            {
              name: "variant",
              type: '"default" | "destructive"',
              default: '"default"',
              description: "Destructive colors the item for actions such as delete.",
            },
            {
              name: "inset",
              type: "boolean",
              default: "false",
              description: "Indent to line up with items that have an indicator.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Skipped by the keyboard.",
            },
          ]}
        />
        <PropsTable
          caption="DropdownMenuContent props"
          rows={[
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"start"',
              description: "Alignment against the trigger.",
            },
            {
              name: "sideOffset",
              type: "number",
              default: "4",
              description: "Gap from the trigger.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The trigger announces that it opens a menu. Enter, Space or Arrow Down opens it with focus on the first item.",
          "Arrow keys move between items, typing jumps to a match, Escape closes and returns focus to the trigger.",
          <>
            Use <InlineCode>onSelect</InlineCode>, not onClick, so keyboard users get the same
            behavior.
          </>,
          "Shortcuts are visual hints. Hide them with aria-hidden unless you register the shortcut with aria-keyshortcuts.",
        ]}
      />
    </DocPage>
  );
}
