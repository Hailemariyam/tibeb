import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function MenubarPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Menubar"
      description="A persistent row of menus, like File, Edit and View in a desktop editor, for apps with many commands. Menus share the look and keyboard behavior of the dropdown menu."
    >
      <ImportSection
        code={`import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@tibeb-ui/navigation";`}
      />
      <Section
        title="Document editor"
        description="Open a menu, then move the pointer along the bar or press Arrow Left and Right to switch menus. Checkbox items toggle the ruler and word count; radio items switch the profile."
      >
        <Example name="menubar/editor" />
      </Section>
      <Section
        title="Right to left"
        description="Inside a right-to-left DirectionScope the bar starts at the right, arrow keys follow the reading direction, and submenus open to the left with a flipped chevron. A PortalContainerProvider keeps the menus inside the scope."
      >
        <Example name="menubar/rtl" />
      </Section>
      <Section title="Parts" description="The parts also accept the Radix Menubar props.">
        <PropsTable
          caption="Menubar parts"
          rows={[
            {
              name: "Menubar",
              type: "value?, defaultValue?, onValueChange?, loop?, dir?",
              description:
                "The bar. value is the open menu's value, or an empty string when none is open.",
            },
            {
              name: "MenubarMenu / MenubarTrigger",
              type: "value?, disabled?",
              description: "One menu and the button in the bar that opens it.",
            },
            {
              name: "MenubarItem",
              type: 'variant?: "default" | "destructive", inset?, disabled?',
              description: "An action. onSelect runs it and plays the select sound.",
            },
            {
              name: "MenubarCheckboxItem",
              type: "checked, onCheckedChange",
              description: "An option that toggles, with toggle sounds.",
            },
            {
              name: "MenubarRadioGroup / MenubarRadioItem",
              type: "value, onValueChange · value",
              description: "One choice out of several, such as a profile.",
            },
            {
              name: "MenubarSub / SubTrigger / SubContent",
              type: "inset?",
              description: "A nested menu. The arrow key toward it opens it.",
            },
            {
              name: "MenubarLabel / Separator / Shortcut / Group",
              type: "inset?",
              description: "Headings, dividers, a hint of a shortcut defined elsewhere, a group.",
            },
          ]}
        />
        <PropsTable
          caption="MenubarContent props"
          rows={[
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"start"',
              description: "Alignment against the trigger.",
            },
            {
              name: "alignOffset",
              type: "number",
              default: "-4",
              description: "Lines the menu up with the bar's inner edge.",
            },
            {
              name: "sideOffset",
              type: "number",
              default: "8",
              description: "Opens the menu just below the bar.",
            },
            {
              name: "container",
              type: "Element | null",
              default: "document.body",
              description:
                "Where the menu renders. The nearest PortalContainerProvider sets it for a region.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The bar is one Tab stop. Arrow Left and Right move between its triggers, reversed in right-to-left, and wrap at the ends.",
          "Enter, Space or Arrow Down opens a menu with focus on its first item. Inside, arrow keys move, typing jumps to a match, Arrow Left and Right move to the neighboring menu or in and out of a submenu, and Escape closes and returns focus to the trigger.",
          <>
            Use <InlineCode>onSelect</InlineCode>, not onClick, so keyboard users get the same
            behavior. Give the bar an <InlineCode>aria-label</InlineCode> when a page has more than
            one.
          </>,
          "Shortcuts are visual hints: register them yourself, and hide them with aria-hidden unless you set aria-keyshortcuts. They keep their key order in right-to-left menus.",
          "On narrow screens a menubar suits a few short menus. For many commands on a phone, a single dropdown menu or a toolbar is often easier.",
        ]}
      />
    </DocPage>
  );
}
