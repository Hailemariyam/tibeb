import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AiMessagePage() {
  return (
    <DocPage
      eyebrow="AI"
      title="Message & response"
      description="One turn of a chat: a user bubble or a full-width assistant reply with actions, and MessageResponse, which renders the model's Markdown safely, also while it streams."
    >
      <ImportSection
        code={`import {
  Loader,
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageCopyAction,
  MessageResponse,
} from "@tibeb-ui/ai";`}
      />
      <Section
        title="Messages with actions"
        description="User messages are a soft bubble at the end of the line; assistant messages take the full width. MessageActions holds icon buttons with tooltips: copy, retry and pressed thumbs."
      >
        <Example name="ai-message/demo" />
      </Section>
      <Section
        title="Markdown"
        description="MessageResponse renders headings, emphasis, inline code, links, nested lists, quotes, tables and fenced code as a CodeBlock. It never renders HTML, and unsafe links become text."
      >
        <Example name="ai-message/markdown" />
      </Section>
      <Section
        title="While it streams"
        description="Loader stands in until the first words arrive. MessageResponse handles half-written Markdown: an unclosed fence is already code, and an unfinished bold shows bold."
      >
        <Example name="ai-message/streaming" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Message props"
          rows={[
            {
              name: "from",
              type: '"user" | "assistant"',
              description: "Who wrote it: sets the layout.",
            },
            {
              name: "avatar",
              type: "ReactNode",
              description: "An Avatar beside the message, hidden from screen readers.",
            },
            {
              name: "name",
              type: "string",
              default: '"You" / "Assistant"',
              description: "Read before the message so the log says who is speaking.",
            },
          ]}
        />
        <PropsTable
          caption="MessageAction props"
          rows={[
            {
              name: "label",
              type: "string",
              description: "The accessible name, also shown as a tooltip.",
            },
            {
              name: "pressed",
              type: "boolean",
              description: "Makes it a toggle with aria-pressed and a filled icon.",
            },
            {
              name: "...props",
              type: "ButtonProps",
              description: "onClick, disabled and other Button props.",
            },
          ]}
        />
        <PropsTable
          caption="MessageCopyAction props"
          rows={[
            {
              name: "text",
              type: "string",
              description: "What to copy, usually the message's Markdown.",
            },
            {
              name: "label / copiedLabel",
              type: "string",
              default: '"Copy" / "Copied"',
              description: "The names before and after copying.",
            },
          ]}
        />
        <PropsTable
          caption="MessageResponse props"
          rows={[
            {
              name: "children",
              type: "string",
              description: "The Markdown so far. Pass the growing string while it streams.",
            },
            {
              name: "headingLevel",
              type: "2 | 3 | 4 | 5 | 6",
              default: "3",
              description: "The heading level of #; ## is one deeper, and so on.",
            },
          ]}
        />
        <PropsTable
          caption="Loader props"
          rows={[
            {
              name: "label",
              type: "string",
              default: '"Assistant is typing"',
              description: "What screen readers hear.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each message starts with the speaker's name for screen readers; the avatar is decorative.",
          "Message actions are a named group of buttons, each with a name and a matching tooltip. Feedback toggles use aria-pressed and a filled icon, so the state does not rely on color.",
          'Copying announces "Copied" in a polite status message.',
          'MessageResponse renders Markdown as React elements, never as HTML: raw HTML shows as text, and only http(s), mailto, tel and relative links are kept. Links open in a new tab, say so to screen readers, and use rel="noreferrer".',
          "Headings start at h3 by default so they sit under the page's own headings; change it with headingLevel.",
          "Loader is a status message with hidden text; its dots stay still under reduced motion.",
        ]}
      />
    </DocPage>
  );
}
