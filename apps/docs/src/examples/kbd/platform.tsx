import { useKeyboardShortcut } from "@tibeb-ui/hooks";
import { Button, KbdShortcut, Label, Textarea } from "@tibeb-ui/ui";
import { Send } from "lucide-react";
import { useState } from "react";

// One string drives both the handler and the hint.
const SEND = "mod+enter";

export default function KbdPlatform() {
  const [message, setMessage] = useState("Selam! Can we move Friday's delivery to 9:00?");
  const [sent, setSent] = useState(0);
  const send = () => {
    if (!message.trim()) return;
    setSent((count) => count + 1);
    setMessage("");
  };
  useKeyboardShortcut(SEND, send);

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="grid gap-2">
        <Label htmlFor="kbd-message">Message to Hawassa roastery</Label>
        <Textarea
          id="kbd-message"
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {sent === 0 ? "Nothing sent yet" : `Sent ${sent} ${sent === 1 ? "message" : "messages"}`}
        </p>
        <Button aria-keyshortcuts="Control+Enter Meta+Enter" startIcon={<Send />} onClick={send}>
          Send
          <KbdShortcut shortcut={SEND} aria-hidden="true" />
        </Button>
      </div>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 border-t pt-4 text-sm">
        <dt className="text-muted-foreground">macOS, iOS</dt>
        <dd>
          <KbdShortcut shortcut={SEND} platform="apple" />
        </dd>
        <dt className="text-muted-foreground">Windows, Linux</dt>
        <dd>
          <KbdShortcut shortcut={SEND} platform="other" />
        </dd>
      </dl>
    </div>
  );
}
