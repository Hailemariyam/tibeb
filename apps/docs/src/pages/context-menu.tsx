import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ContextMenuPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Context menu"
      description="A menu that opens on right-click or long-press at the pointer, with shortcuts to actions on the thing under it. Context menus are hard to discover, so never make one the only way to reach an action."
    >
      <ImportSection
        code={`import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
} from "@tibeb-ui/overlays";`}
      />
      <Section
        title="Row actions"
        description="Right-click a row, or long-press on touch screens. Each row also has an actions button with the same actions for keyboard and screen reader users."
      >
        <Example name="context-menu/invoice-rows" />
      </Section>
      <Section title="Parts">
        <PropsTable
          caption="ContextMenu parts"
          rows={[
            {
              name: "ContextMenuTrigger",
              type: "asChild?",
              description:
                "The area that opens the menu. Use asChild to keep the row's own element.",
            },
            {
              name: "ContextMenuItem",
              type: 'variant?: "default" | "destructive", inset?',
              description: "An action. onSelect runs it; it plays the select sound.",
            },
            {
              name: "ContextMenuCheckboxItem / RadioGroup / RadioItem",
              type: "checked, onCheckedChange",
              description: "Options that stay on or off, with toggle sounds.",
            },
            {
              name: "ContextMenuSub / SubTrigger / SubContent",
              type: "",
              description: "A nested menu. ArrowRight opens it, ArrowLeft closes it.",
            },
            {
              name: "ContextMenuLabel / Separator / Shortcut",
              type: "",
              description: "Group headings, dividers and a hint of a shortcut defined elsewhere.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The menu opens with the Menu key or Shift+F10 when the trigger has focus, and focuses the first item.",
          "Arrow keys move between items, typing jumps to an item, Escape closes and returns focus.",
          "Put every action somewhere visible too, such as an actions button or a toolbar: many people never right-click, and touch devices need a long-press.",
        ]}
      />
    </DocPage>
  );
}
