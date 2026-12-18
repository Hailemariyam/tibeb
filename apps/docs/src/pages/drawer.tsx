import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DrawerPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Drawer"
      description="A modal panel that slides in from an edge of the screen, for filters, details and secondary tasks that need more room than a popover."
    >
      <ImportSection
        code={`import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@tibeb-ui/overlays";`}
      />
      <Section
        title="Filters"
        description='The header and footer stay in place while the body scrolls. Wrap the parts in a form with className="contents" so Enter submits.'
      >
        <Example name="drawer/filters" />
      </Section>
      <Section
        title="Sides"
        description="Start and end follow the reading direction and swap in right-to-left layouts."
      >
        <Example name="drawer/sides" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="DrawerContent props"
          rows={[
            {
              name: "side",
              type: '"start" | "end" | "top" | "bottom"',
              default: '"end"',
              description: "The edge the drawer slides in from.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg" | "xl" | "full"',
              default: '"md"',
              description: "Width of start and end drawers.",
            },
            {
              name: "showCloseButton",
              type: "boolean",
              default: "true",
              description: "Show the close button in the top corner.",
            },
            {
              name: "closeLabel",
              type: "string",
              default: '"Close"',
              description: "Accessible name of the close button.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            A drawer is a modal dialog: it needs a <InlineCode>DrawerTitle</InlineCode>, traps
            focus, and closes with Escape.
          </>,
          "Focus returns to the trigger when it closes, and the page behind cannot scroll.",
          "The slide animation is replaced by a fade when the user prefers reduced motion.",
        ]}
      />
    </DocPage>
  );
}
