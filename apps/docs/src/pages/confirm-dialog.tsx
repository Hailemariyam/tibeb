import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ConfirmDialogPage() {
  return (
    <DocPage
      eyebrow="Overlays"
      title="Confirm dialog"
      description="Asks the user to confirm before an action, especially one that cannot be undone. Handles async work: a busy button, no dismissing mid-request, and errors shown in place."
    >
      <ImportSection
        code={`import { ConfirmDialog, ConfirmProvider, useConfirm } from "@tibeb-ui/overlays";`}
      />
      <Section
        title="Async action"
        description="Return a promise from onConfirm. The dialog stays open until it settles; if it rejects, the error message is shown and the user can retry. An icon above the title sets the tone at a glance."
      >
        <Example name="confirm-dialog/async" />
      </Section>
      <Section
        title="Type to confirm"
        description="For the most destructive actions, ask people to type a name first. The box takes focus, and Enter confirms once the text matches."
      >
        <Example name="confirm-dialog/type-to-confirm" />
      </Section>
      <Section
        title="useConfirm"
        description="Ask from an event handler and await the answer. Render ConfirmProvider once near the root of the app."
      >
        <CodeBlock
          label="Provider"
          code={`<ConfirmProvider>
  <App />
</ConfirmProvider>`}
        />
        <Example name="confirm-dialog/use-confirm" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ConfirmDialog props"
          rows={[
            {
              name: "title",
              type: "ReactNode",
              description: "The question. Name the object: “Delete invoice INV-1042?”",
            },
            { name: "description", type: "ReactNode", description: "The consequences." },
            {
              name: "confirmLabel",
              type: "ReactNode",
              default: '"Confirm"',
              description: "Name the action, e.g. “Delete invoice”, rather than “OK”.",
            },
            {
              name: "cancelLabel",
              type: "ReactNode",
              default: '"Cancel"',
              description: "Cancel button text.",
            },
            {
              name: "tone",
              type: '"default" | "destructive"',
              default: '"default"',
              description: "Destructive styles the confirm button for irreversible actions.",
            },
            {
              name: "icon",
              type: "ReactNode",
              description:
                "A decorative icon above the title, in a circle tinted for the tone. Also accepted by useConfirm.",
            },
            {
              name: "onConfirm",
              type: "() => unknown",
              description:
                "Runs on confirm. Return a promise to keep the dialog open until it settles.",
            },
            { name: "trigger", type: "ReactNode", description: "Element that opens the dialog." },
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean / boolean / (open) => void",
              description: "Control the open state.",
            },
            {
              name: "confirmText",
              type: "string",
              description:
                "Text to type before confirming, usually the name of what is deleted. Surrounding spaces are ignored.",
            },
            {
              name: "confirmTextLabel / confirmTextMismatch",
              type: "(text) => ReactNode · (text) => string",
              default: "“Type X to confirm” · “Type X exactly to confirm.”",
              description: "The box's label and the error for a mismatch.",
            },
            {
              name: "onCloseAutoFocus",
              type: "(event) => void",
              description:
                "Place focus yourself when the dialog closes, for example when the trigger is gone. Call event.preventDefault().",
            },
            {
              name: "errorFallback",
              type: "string",
              default: '"Something went wrong. Try again."',
              description: "Shown when onConfirm rejects without an error message.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            Uses <InlineCode>role="alertdialog"</InlineCode>. Focus starts on Cancel, so pressing
            Enter by habit does not confirm a destructive action. With{" "}
            <InlineCode>confirmText</InlineCode>, focus starts in the labelled box instead, and a
            mismatch is announced.
          </>,
          "Clicking outside does not close it. Escape cancels, except while the action is running.",
          <>
            While running, the confirm button is <InlineCode>aria-busy</InlineCode> and Cancel is
            disabled. A failure is announced with <InlineCode>role="alert"</InlineCode>.
          </>,
          "Dialogs opened with useConfirm return focus to the element that was focused before.",
        ]}
      />
    </DocPage>
  );
}
