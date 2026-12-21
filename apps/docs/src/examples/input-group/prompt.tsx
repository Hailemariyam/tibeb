import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
  NativeSelect,
  NativeSelectOption,
} from "@tibeb-ui/ui";
import { ArrowUp, Paperclip } from "lucide-react";
import { useState, type FormEvent } from "react";

const LIMIT = 500;

export default function InputGroupPrompt() {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<string[]>([]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) return;
    setSent((list) => [...list, message.trim()]);
    setMessage("");
  };

  return (
    <form onSubmit={send} aria-label="Ask the assistant" className="grid w-full max-w-lg gap-3">
      {sent.length > 0 ? (
        <ul className="grid gap-2" aria-label="Sent messages">
          {sent.slice(-2).map((text, index) => (
            <li
              key={`${index}-${text}`}
              className="max-w-[85%] justify-self-end rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary-emphasis"
            >
              {text}
            </li>
          ))}
        </ul>
      ) : null}
      <InputGroup>
        <InputGroupTextarea
          aria-label="Message"
          placeholder="Ask about this week's sales in Hawassa…"
          autoResize
          maxLength={LIMIT}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            // Enter sends, Shift+Enter adds a line. Never while an IME is composing Amharic.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }}
        />
        <InputGroupAddon align="block-end" className="gap-1">
          <InputGroupButton size="icon-sm" aria-label="Attach a file">
            <Paperclip aria-hidden="true" />
          </InputGroupButton>
          <NativeSelect
            size="sm"
            aria-label="Answer style"
            defaultValue="quick"
            className="w-auto"
            selectClassName="border-transparent bg-transparent shadow-none hover:bg-muted"
          >
            <NativeSelectOption value="quick">Quick</NativeSelectOption>
            <NativeSelectOption value="detailed">Detailed</NativeSelectOption>
          </NativeSelect>
          <InputGroupText className="ms-auto me-1 text-xs tabular-nums">
            {message.length}/{LIMIT}
          </InputGroupText>
          <InputGroupButton
            type="submit"
            variant="primary"
            size="icon-sm"
            aria-label="Send"
            disabled={!message.trim()}
            className="rounded-full"
          >
            <ArrowUp aria-hidden="true" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
