import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DialogPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Dialog"
      description="A modal window over the page for a short, focused task such as editing a record. It keeps focus inside, closes with Escape, and returns focus to the button that opened it."
    >
      <ImportSection
        code={`import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@tibeb-ui/ui";`}
      />
      <Section
        title="Edit form"
        description="Wrap the content in a form so Enter submits it, and close the dialog from the submit handler once the data is valid. Fields inside a Field connect their label, description and error on their own."
      >
        <Example name="dialog/form" />
      </Section>
      <Section
        title="Confirmation"
        description="A small dialog that names the action on its button. For a deletion or another change that cannot be undone, use Confirm dialog, which also handles async work."
      >
        <Example name="dialog/confirm" />
      </Section>
      <Section
        title="Scrollable content"
        description="Cap the height and let only the body scroll, so the title and actions stay in view. Give the scrolling region a name and tabIndex so keyboard users can scroll it."
      >
        <Example name="dialog/scrollable" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Dialog props"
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
                "Called when the trigger, a DialogClose, Escape or a click on the backdrop opens or closes the dialog.",
            },
          ]}
        />
        <PropsTable
          caption="DialogContent props"
          rows={[
            {
              name: "size",
              type: '"sm" | "md" | "lg" | "xl" | "full"',
              default: '"md"',
              description: "Maximum width: 24rem, 32rem, 42rem, 56rem or the full screen.",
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
                "Where the dialog renders. The nearest PortalContainerProvider sets it for a whole region.",
            },
            {
              name: "onOpenAutoFocus / onCloseAutoFocus",
              type: "(event: Event) => void",
              description:
                "Runs as focus moves in or back out. Call event.preventDefault() to focus a different element yourself.",
            },
          ]}
        />
        <PropsTable
          caption="DialogTrigger and DialogClose props"
          rows={[
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description:
                "Use your own element, usually a Button, instead of the default button. Its click opens or closes the dialog.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Every dialog needs a <InlineCode>DialogTitle</InlineCode>. Add a{" "}
            <InlineCode>DialogDescription</InlineCode>, or pass{" "}
            <InlineCode>aria-describedby={"{undefined}"}</InlineCode> when there is none.
          </>,
          "The dialog is announced with its title and description. Focus moves to the first focusable element inside, Tab and Shift+Tab cycle within it, and focus returns to the trigger on close.",
          "Escape and a click on the backdrop close it. The close button is a real button named Close; translate it with closeLabel.",
          "Content behind the dialog is hidden from assistive technology and the page cannot scroll while it is open.",
          "Dialogs are always modal. Non-blocking content belongs in a Popover; side panels in a Drawer.",
        ]}
      />
    </DocPage>
  );
}
