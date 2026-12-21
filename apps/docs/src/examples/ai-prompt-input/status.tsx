import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  type PromptInputStatus,
} from "@tibeb-ui/ai";
import { SegmentedControl } from "@tibeb-ui/ui";
import { useState } from "react";

const statuses: { value: PromptInputStatus; label: string }[] = [
  { value: "ready", label: "Ready" },
  { value: "submitted", label: "Submitted" },
  { value: "streaming", label: "Streaming" },
  { value: "error", label: "Error" },
];

export default function PromptInputStatusExample() {
  const [status, setStatus] = useState<PromptInputStatus>("streaming");
  const [log, setLog] = useState("Press the button on the right.");

  return (
    <div className="grid w-full max-w-xl gap-4">
      <SegmentedControl
        aria-label="Status"
        value={status}
        onValueChange={setStatus}
        options={statuses}
      />
      <PromptInput
        key={status}
        status={status}
        defaultValue={status === "ready" ? "Book two trucks for Friday" : ""}
        onSubmit={({ text }) => setLog(`Sent “${text}”.`)}
        onStop={() => setLog("Stopped the reply.")}
        onRetry={() => setLog("Asked again.")}
      >
        <PromptInputTextarea placeholder="Ask the export desk…" />
        <PromptInputToolbar>
          <p className="px-1.5 text-xs text-muted-foreground" aria-live="polite">
            {log}
          </p>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
    </div>
  );
}
