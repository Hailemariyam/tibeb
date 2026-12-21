import {
  Conversation,
  ConversationEmpty,
  Message,
  MessageContent,
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  MessageResponse,
  type PromptInputStatus,
} from "@tibeb-ui/ai";
import { useRef, useState } from "react";

interface ChatMessage {
  id: number;
  from: "user" | "assistant";
  text: string;
}

// Stands in for fetch("/api/chat"): a server that streams plain text. Delete it in your app.
function fakeFetch(_url: string, init: { method: string; body: string; signal: AbortSignal }) {
  const { message } = JSON.parse(init.body) as { message: string };
  const words =
    `You asked: _${message}_. This reply arrives in **small chunks**, the way a server streams tokens, and the Markdown renders as it comes in.`.split(
      /(?= )/,
    );
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      await new Promise((resolve) => setTimeout(resolve, 60));
      const word = words.shift();
      if (init.signal.aborted) controller.error(init.signal.reason);
      else if (word === undefined) controller.close();
      else controller.enqueue(encoder.encode(word));
    },
  });
  return Promise.resolve(new Response(body));
}

export default function ChatFetchStream() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<PromptInputStatus>("ready");
  const controller = useRef<AbortController | null>(null);

  async function send(text: string) {
    const id = Date.now();
    const append = (chunk: string) =>
      setMessages((all) => all.map((m) => (m.id === id + 1 ? { ...m, text: m.text + chunk } : m)));
    setMessages((all) => [
      ...all,
      { id, from: "user", text },
      { id: id + 1, from: "assistant", text: "" },
    ]);
    setStatus("submitted");
    controller.current = new AbortController();
    try {
      const response = await fakeFetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ message: text }),
        signal: controller.current.signal,
      });
      if (!response.ok || !response.body) throw new Error(`Chat failed: ${response.status}`);
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      setStatus("streaming");
      for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
        append(chunk.value);
      }
      setStatus("ready");
    } catch (error) {
      setStatus(controller.current.signal.aborted ? "ready" : "error");
      if (!controller.current.signal.aborted) console.error(error);
    }
  }

  return (
    <div className="flex h-96 w-full max-w-xl flex-col gap-3">
      <Conversation
        aria-label="Streaming demo"
        busy={status !== "ready"}
        className="flex-1 rounded-lg border"
      >
        {messages.length === 0 ? (
          <ConversationEmpty description="Send a message to see it stream." />
        ) : null}
        {messages.map((message) => (
          <Message key={message.id} from={message.from}>
            <MessageContent>
              {message.from === "user" ? (
                message.text
              ) : (
                <MessageResponse>{message.text}</MessageResponse>
              )}
            </MessageContent>
          </Message>
        ))}
      </Conversation>
      <PromptInput
        status={status}
        onStop={() => controller.current?.abort()}
        onSubmit={({ text }) => void send(text)}
      >
        <PromptInputTextarea placeholder="Say selam…" />
        <PromptInputToolbar className="justify-end">
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
    </div>
  );
}
