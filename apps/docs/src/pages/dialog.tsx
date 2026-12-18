import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function DialogPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Dialog"
      description="A modal window for focused tasks and confirmations. It traps focus, closes with Escape, and returns focus when it closes."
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
      <Section title="Confirmation">
        <Example name="dialog/confirm" />
      </Section>
      <Section
        title="Form"
        description="Wrap the content in a form so Enter submits it. Long content scrolls the backdrop on small screens."
      >
        <Example name="dialog/form" />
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
              description: "Called when the dialog opens or closes.",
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
              description: "Maximum width.",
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
              description: "Where the dialog is portalled.",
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
          "Focus moves into the dialog on open, Tab stays inside, and focus returns to the trigger on close.",
          "Content behind the dialog is hidden from assistive technology and cannot scroll.",
          "Dialogs are always modal. Non-blocking content belongs in a Popover; side panels in a Drawer.",
        ]}
      />
    </DocPage>
  );
}
