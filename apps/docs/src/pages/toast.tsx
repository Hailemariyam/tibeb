import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ToastPage() {
  return (
    <DocPage
      eyebrow="Feedback"
      title="Toast"
      description="A brief message about something that just happened, shown in a corner without interrupting. Toasts close on their own, pause while hovered or focused, and can be swiped away."
    >
      <ImportSection code={`import { Toaster, toast } from "@tibeb-ui/feedback";`} />
      <Section
        title="Setup"
        description="Render one Toaster near the root of your app, then call toast() from anywhere, including outside React components."
      >
        <CodeBlock
          label="Toaster setup"
          code={`export function App() {
  return (
    <>
      <Routes />
      <Toaster position="bottom-end" />
    </>
  );
}`}
        />
      </Section>
      <Section
        title="Undo"
        description="Act at once and offer Undo in the toast instead of asking first. The action needs altText: the toast can close before a screen reader user reaches it."
      >
        <Example name="toast/undo" />
      </Section>
      <Section
        title="Tones"
        description="The tone sets the icon, the sound and how urgently screen readers announce it. Add a description for the detail people need to act."
      >
        <Example name="toast/basic" />
      </Section>
      <Section
        title="Promises"
        description="toast.promise shows a loading toast that stays until the work finishes, then turns into the result. Pass an id to toast() to update any toast in place."
      >
        <Example name="toast/promise" />
      </Section>
      <Section title="API">
        <PropsTable
          caption="toast functions"
          rows={[
            {
              name: "toast(options)",
              type: "(options | string) => string",
              description: "Shows a toast and returns its id. Pass an existing id to update it.",
            },
            {
              name: "toast.success / info / warning / error",
              type: "(title, options?) => string",
              description: "Shortcuts that set the tone.",
            },
            {
              name: "toast.promise",
              type: "(promise, { loading, success, error }) => Promise",
              description: "Follows a promise. Resolves or rejects with its result.",
            },
            {
              name: "toast.dismiss",
              type: "(id?: string) => void",
              description: "Closes one toast, or all of them.",
            },
          ]}
        />
        <PropsTable
          caption="Toast options"
          rows={[
            { name: "title", type: "ReactNode", description: "The message. Required." },
            { name: "description", type: "ReactNode", description: "Supporting detail." },
            {
              name: "tone",
              type: '"neutral" | "info" | "success" | "warning" | "destructive" | "loading"',
              default: '"neutral"',
              description: "Icon and announcement priority.",
            },
            {
              name: "duration",
              type: "number",
              default: "Toaster duration",
              description: "Milliseconds before closing. Infinity keeps it open.",
            },
            {
              name: "action",
              type: "{ label, onClick, altText? }",
              description:
                "One action button. altText tells screen reader users another way to do it.",
            },
            { name: "onClose", type: "() => void", description: "Called when the toast closes." },
          ]}
        />
        <PropsTable
          caption="Toaster props"
          rows={[
            {
              name: "position",
              type: '"top-start" | "top-center" | "top-end" | "bottom-start" | "bottom-center" | "bottom-end"',
              default: '"bottom-end"',
              description: "Uses logical sides, so it mirrors in right-to-left layouts.",
            },
            { name: "duration", type: "number", default: "5000", description: "Default duration." },
            {
              name: "limit",
              type: "number",
              default: "3",
              description: "Most toasts shown at once. The oldest closes when a new one arrives.",
            },
            {
              name: "hotkey",
              type: "string[]",
              default: '["F8"]',
              description: "Keys that move focus to the toasts.",
            },
            {
              name: "label / toastLabel / closeLabel",
              type: "string",
              description: "Translatable region, toast and close button names.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Error toasts are announced immediately; other tones are announced politely, after the screen reader finishes what it is reading.",
          <>
            Toasts pause while hovered or focused. <InlineCode>F8</InlineCode> moves focus to the
            notifications region, Tab reaches each action and close button, and Escape closes the
            focused toast.
          </>,
          "Never put the only way to do something in a toast: it disappears. Describe the alternative in altText.",
        ]}
      />
    </DocPage>
  );
}
