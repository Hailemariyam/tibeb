import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AiPromptInputPage() {
  return (
    <DocPage
      eyebrow="AI"
      title="Prompt input"
      description="The message composer: a growing text box with tools, attachments, a character limit and a send button that turns into stop while a reply streams."
    >
      <ImportSection
        code={`import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputCounter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  Suggestion,
  Suggestions,
} from "@tibeb-ui/ai";`}
      />
      <Section
        title="Composer"
        description="Attach files, turn on search, and watch the counter. Suggestions above fill the box. Enter sends, Shift+Enter adds a line, and the button shows stop while the pretend reply streams."
      >
        <Example name="ai-prompt-input/demo" />
      </Section>
      <Section
        title="Send, stop and retry"
        description="PromptInputSubmit follows status: send when ready, stop while submitted or streaming (onStop), and retry on error (onRetry) unless something new was written."
      >
        <Example name="ai-prompt-input/status" />
      </Section>
      <Section
        title="In a field, and in Amharic"
        description="A Field labels the text box and adds a description. labels renames the buttons, here in Amharic, which stays left to right."
      >
        <Example name="ai-prompt-input/field" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="PromptInput props"
          rows={[
            {
              name: "onSubmit",
              type: "({ text, attachments }, event) => void",
              description: "Called when the user sends. The text and attachments are then cleared.",
            },
            {
              name: "value / defaultValue / onValueChange",
              type: "string",
              description: "The message, controlled or not.",
            },
            {
              name: "status",
              type: '"ready" | "submitted" | "streaming" | "error"',
              default: '"ready"',
              description: "Drives the send button and blocks sending while busy.",
            },
            {
              name: "onStop / onRetry",
              type: "() => void",
              description: "Called by the button while streaming, and on error.",
            },
            {
              name: "maxLength",
              type: "number",
              description:
                "The limit. Longer text is kept but marked invalid, and sending is blocked.",
            },
            {
              name: "attachments / defaultAttachments / onAttachmentsChange",
              type: "{ id; name; size?; type?; file? }[]",
              description: "The attached files, controlled or not.",
            },
            {
              name: "accept / maxFiles",
              type: "string · number",
              description: "What the file picker offers, and how many files.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the text box and buttons.",
            },
            {
              name: "groupClassName",
              type: "string",
              description: "Classes for the bordered box.",
            },
          ]}
        />
        <PropsTable
          caption="PromptInputSubmit props"
          rows={[
            {
              name: "status",
              type: "PromptInputStatus",
              description: "Overrides the status from PromptInput.",
            },
            {
              name: "labels",
              type: "{ send?; stop?; retry? }",
              default: '"Send message" / "Stop" / "Retry"',
              description: "The button's names.",
            },
          ]}
        />
        <PropsTable
          caption="Other parts"
          rows={[
            {
              name: "PromptInputTextarea",
              type: "textarea props",
              description: 'Grows to about ten lines. Named "Message" unless labelled.',
            },
            {
              name: "PromptInputToolbar",
              type: "div props",
              description: "The row under the text box: tools at the start, send at the end.",
            },
            {
              name: "PromptInputTools",
              type: "div props",
              description: "Groups the buttons at the start.",
            },
            {
              name: "PromptInputButton",
              type: "InputGroupButton props",
              description: "A ghost tool button; pass aria-pressed for an on/off tool.",
            },
            {
              name: "PromptInputAttachButton",
              type: "InputGroupButton props",
              description: "Opens the file picker.",
            },
            {
              name: "PromptInputAttachments",
              type: "div props",
              description: "Removable chips for the attached files.",
            },
            {
              name: "PromptInputCounter",
              type: "span props",
              description: "Characters used of maxLength.",
            },
            {
              name: "Suggestion",
              type: "{ suggestion; onSelect } & ButtonProps",
              description: "A rounded chip; Suggestions scrolls or wraps them.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          'The text box is named "Message" by default, or by a Field label or aria-label. With maxLength, it is described as "Up to 500 characters".',
          "Enter sends and Shift+Enter adds a line. Enter does nothing while an input method is composing a character (Amharic, Japanese and other keyboards) or while a reply streams.",
          "The send button keeps focus as it changes to stop and retry, and its name changes with it.",
          "Over the limit, the text box is marked invalid, the counter turns red, and a polite message says the message is too long.",
          "Each attachment chip has a remove button named after the file; removing one returns focus to the text box.",
          "Suggestions is a named group of buttons; when they scroll sideways, Tab brings each one into view.",
        ]}
      />
    </DocPage>
  );
}
