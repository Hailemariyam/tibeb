import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AiChatPage() {
  return (
    <DocPage
      eyebrow="AI"
      title="Chat"
      description="Components for the answers a model streams back: a conversation log, messages, Markdown, reasoning, tool calls, sources and a prompt input. They take plain props, so they work with any AI SDK or your own fetch."
    >
      <ImportSection
        code={`import {
  Conversation,
  ConversationEmpty,
  Message,
  MessageContent,
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  MessageResponse,
} from "@tibeb-ui/ai";`}
      />
      <Section
        title="Export assistant"
        description="A complete chat for a fictional coffee exporter. Pick a suggestion, including the Amharic one: the answer streams in with its reasoning, a tool call, a table and sources. Stop it halfway, copy it, rate it or ask again."
      >
        <Example name="ai-chat/demo" />
      </Section>
      <Section
        title="Streaming from fetch"
        description="The wiring without an SDK: post the message, read response.body as text, and append each chunk to the last message. A local stand-in for fetch keeps this page working offline."
      >
        <Example name="ai-chat/fetch-stream" />
      </Section>
      <Section title="How the parts fit">
        <Prose>
          <p>
            A chat is a Conversation with one Message per turn and a PromptInput below it. Inside an
            assistant message, put what the model sends in the order it arrives: Reasoning while it
            thinks, a Tool card for each tool call, the MessageResponse text, then Sources.
          </p>
          <p>
            Keep the streaming state in your own code (or your SDK&apos;s hook) and pass it down:
            the PromptInput status switches the send button to stop, and busy on the Conversation
            tells screen readers to wait for the finished reply.
          </p>
        </Prose>
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Conversation props"
          rows={[
            {
              name: "aria-label",
              type: "string",
              default: '"Conversation"',
              description: 'Names the log, such as "Chat with Buna Desk".',
            },
            {
              name: "busy",
              type: "boolean",
              default: "false",
              description:
                "Set while a reply streams. The log is aria-busy, so screen readers read the finished reply once.",
            },
            {
              name: "contentClassName",
              type: "string",
              description: "Classes for the column that holds the messages, such as a max width.",
            },
            {
              name: "scrollButtonLabel",
              type: "string",
              default: '"Scroll to latest"',
              description: "The button that appears after scrolling up.",
            },
          ]}
        />
        <PropsTable
          caption="ConversationEmpty props"
          rows={[
            { name: "icon", type: "ReactNode", description: "A decorative icon in a circle." },
            {
              name: "title / description",
              type: "ReactNode",
              description: "The greeting and a hint.",
            },
            { name: "children", type: "ReactNode", description: "Usually Suggestions." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          'The Conversation is a role="log" region with aria-live="polite": new messages are read out as they are added, without interrupting.',
          "While busy is set the log is marked aria-busy, so a streamed reply is read once when it is complete instead of word by word.",
          "The log is focusable and scrolls with the arrow keys. It follows new content only while you are at the bottom; scrolling up stops it, and a Scroll to latest button takes you back and keeps focus in the log.",
          'Each message starts with the speaker\'s name for screen readers ("You", "Assistant" or the name you pass), and avatars are hidden from them.',
          'Mark Amharic text with lang="am"; it stays left to right.',
        ]}
      />
    </DocPage>
  );
}
