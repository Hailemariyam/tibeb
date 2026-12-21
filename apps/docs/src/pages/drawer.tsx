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
        title="Bottom sheet"
        description="On phones a bottom drawer sits where the thumb is. Center a narrow column inside it so it also reads well on wide screens."
      >
        <Example name="drawer/bottom-sheet" />
      </Section>
      <Section
        title="Sides"
        description="Start and end follow the reading direction and swap in right-to-left layouts. Top and bottom drawers grow with their content."
      >
        <Example name="drawer/sides" />
      </Section>
      <Section title="Props" description="The parts also accept the Radix Dialog props.">
        <PropsTable
          caption="Drawer props"
          rows={[
            { name: "open", type: "boolean", description: "Controlled open state." },
            {
              name: "defaultOpen",
              type: "boolean",
              description: "Initial state when uncontrolled.",
            },
            {
              name: "onOpenChange",
              type: "(open: boolean) => void",
              description:
                "Called when the trigger, a DrawerClose, Escape or a click on the backdrop opens or closes the drawer.",
            },
          ]}
        />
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
              description:
                "Maximum width of start and end drawers: 24rem, 28rem, 32rem, 42rem or the full screen. On phones they cover 85% of the width.",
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
            {
              name: "container",
              type: "HTMLElement | null",
              default: "document.body",
              description:
                "Where the drawer renders. The nearest PortalContainerProvider sets it for a whole region.",
            },
          ]}
        />
        <PropsTable
          caption="Layout parts"
          rows={[
            {
              name: "DrawerHeader",
              type: "div",
              description:
                "Title and description, with a border below. Leaves room for the close button.",
            },
            {
              name: "DrawerBody",
              type: "div",
              description:
                "The middle section. It scrolls when the content is taller than the drawer.",
            },
            {
              name: "DrawerFooter",
              type: "div",
              description:
                "Actions, pinned to the bottom with a border above. Buttons stack on small screens with the last one on top.",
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
          "It is announced as a dialog with its title and description. Tab and Shift+Tab stay inside it.",
          "Escape, the close button and a click on the backdrop close it. Focus returns to the trigger, and the page behind cannot scroll while it is open.",
          "With reduced motion the drawer appears in place instead of sliding.",
        ]}
      />
    </DocPage>
  );
}
