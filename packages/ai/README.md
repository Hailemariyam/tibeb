# @tibeb-ui/ai

AI and chat components for TIBEB: conversations, messages, a prompt input, reasoning, tool calls, sources and suggestions. They render what your model returns; bring any AI SDK or API.

Part of [TIBEB (ጥበብ)](https://github.com/Hailemariyam/tibeb), a React 19, TypeScript and Tailwind CSS v4 design system. See the [documentation and live examples](https://hailemariyam.github.io/tibeb/).

## Install

```sh
pnpm add @tibeb-ui/ai
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb-ui/themes/tailwind.css";
@import "@tibeb-ui/ui/styles.css";
@import "@tibeb-ui/ai/styles.css";
```

## Usage

```tsx
import {
  Conversation,
  Message,
  MessageContent,
  MessageResponse,
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
} from "@tibeb-ui/ai";

export function Chat({ messages, status, send, stop }) {
  return (
    <div className="flex h-[32rem] flex-col">
      <Conversation aria-label="Chat" busy={status === "streaming"}>
        {messages.map((message) => (
          <Message key={message.id} from={message.role}>
            <MessageContent>
              {message.role === "user" ? (
                message.text
              ) : (
                <MessageResponse>{message.text}</MessageResponse>
              )}
            </MessageContent>
          </Message>
        ))}
      </Conversation>
      <PromptInput onSubmit={({ text }) => send(text)} status={status} onStop={stop}>
        <PromptInputTextarea placeholder="Ask anything" />
        <PromptInputToolbar>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
    </div>
  );
}
```

`MessageResponse` renders the model's Markdown as React elements (never as HTML), also while
it streams in. `Reasoning`, `Tool`, `Sources`, `Suggestions` and `Loader` cover the rest of a
chat turn.

## License

[MIT](https://github.com/Hailemariyam/tibeb/blob/main/LICENSE)
