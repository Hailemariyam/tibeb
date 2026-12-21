import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DropdownMenuPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Dropdown menu"
      description="A menu of actions or options that opens from a button, with groups, shortcuts, submenus and checkable items, all reachable from the keyboard."
    >
      <ImportSection
        code={`import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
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
      <Section
        title="Account menu"
        description="Group items under labels and separators, show shortcuts at the end of a row, and nest a submenu. Radio items in the submenu pick one language."
      >
        <Example name="dropdown-menu/account" />
      </Section>
      <Section
        title="Row actions"
        description="An icon button with an accessible name opens the actions for one row. Disable items that do not apply instead of hiding them, and mark destructive ones."
      >
        <Example name="dropdown-menu/actions" />
      </Section>
      <Section
        title="Checkbox and radio items"
        description="Checkbox items toggle on their own; radio items pick one of a group. Prevent onSelect's default to keep the menu open while toggling several items."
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
              description: "Dimmed and skipped by the keyboard, but still read in the list.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description:
                "Render your own element, such as a link, with the item's styles and behavior.",
            },
          ]}
        />
        <PropsTable
          caption="DropdownMenuCheckboxItem and DropdownMenuRadioItem props"
          rows={[
            {
              name: "checked / onCheckedChange",
              type: "boolean / (checked: boolean) => void",
              description: "Checkbox item state. It plays the toggle sounds.",
            },
            {
              name: "value",
              type: "string",
              description:
                "Radio item value, chosen through the DropdownMenuRadioGroup's value and onValueChange.",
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
              description: "Gap from the trigger in pixels.",
            },
            {
              name: "side",
              type: '"top" | "right" | "bottom" | "left"',
              default: '"bottom"',
              description:
                "Preferred side. The menu flips when there is no room and never grows wider than the screen.",
            },
            {
              name: "container",
              type: "HTMLElement | null",
              default: "document.body",
              description:
                "Where the menu renders. The nearest PortalContainerProvider sets it for a whole region.",
            },
          ]}
        />
        <PropsTable
          caption="Other parts"
          rows={[
            {
              name: "DropdownMenuLabel",
              type: "inset?: boolean",
              description: "A heading for the items after it. Not focusable.",
            },
            {
              name: "DropdownMenuGroup / DropdownMenuSeparator",
              type: "",
              description: "Group related items, and draw a line between groups.",
            },
            {
              name: "DropdownMenuSub / SubTrigger / SubContent",
              type: "inset?: boolean (SubTrigger)",
              description:
                "A nested menu. Arrow Right or Enter opens it, Arrow Left closes it; both flip in right-to-left.",
            },
            {
              name: "DropdownMenuShortcut",
              type: "span",
              description:
                "A shortcut hint at the end of an item. It keeps its key order in right-to-left layouts.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The trigger announces that it opens a menu. Enter, Space or Arrow Down opens it with focus on the first item.",
          "Arrow keys move between items and skip disabled ones, typing jumps to a match, Escape closes and returns focus to the trigger.",
          "Checkbox and radio items are announced with their checked state. Labels and separators are skipped by the keyboard.",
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
