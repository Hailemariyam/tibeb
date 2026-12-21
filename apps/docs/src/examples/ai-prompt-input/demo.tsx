import {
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
  type PromptInputStatus,
} from "@tibeb-ui/ai";
import { Globe } from "lucide-react";
import { useRef, useState } from "react";

export default function PromptInputDemo() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState(false);
  const [status, setStatus] = useState<PromptInputStatus>("ready");
  const [sent, setSent] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    setStatus("ready");
  };

  return (
    <div className="grid w-full max-w-2xl gap-3">
      <Suggestions aria-label="Try asking">
        <Suggestion suggestion="Summarise this contract" onSelect={setText} />
        <Suggestion suggestion="Compare Guji and Sidama prices" onSelect={setText} />
        <Suggestion suggestion="Draft a reply to the Hamburg buyer" onSelect={setText} />
        <Suggestion suggestion="ውሉን በአጭሩ አስረዳኝ" lang="am" onSelect={setText} />
      </Suggestions>
      <PromptInput
        value={text}
        onValueChange={setText}
        status={status}
        onStop={stop}
        maxLength={500}
        accept=".pdf,.csv,image/*"
        defaultAttachments={[{ id: "contract", name: "sales-contract-0412.pdf", size: 248_000 }]}
        onSubmit={(message) => {
          setSent(`${message.text} (${message.attachments.length} attached)`);
          setStatus("submitted");
          timers.current = [
            window.setTimeout(() => setStatus("streaming"), 900),
            window.setTimeout(() => setStatus("ready"), 3200),
          ];
        }}
      >
        <PromptInputAttachments />
        <PromptInputTextarea placeholder="Ask about this contract, or attach another file…" />
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputAttachButton />
            <PromptInputButton aria-pressed={search} onClick={() => setSearch(!search)}>
              <Globe aria-hidden="true" />
              Search
            </PromptInputButton>
          </PromptInputTools>
          <div className="flex items-center gap-1.5">
            <PromptInputCounter />
            <PromptInputSubmit />
          </div>
        </PromptInputToolbar>
      </PromptInput>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {sent ? `Sent: ${sent}. Status: ${status}.` : "Enter sends, Shift+Enter adds a line."}
      </p>
    </div>
  );
}
