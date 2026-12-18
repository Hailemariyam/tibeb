import { Label, Textarea } from "@tibeb-ui/ui";
import { useState } from "react";

const MAX = 280;

export default function TextareaExample() {
  const [note, setNote] = useState("");
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="delivery-note">Delivery instructions</Label>
      <Textarea
        id="delivery-note"
        autoResize
        maxLength={MAX}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Gate code, landmarks, best time to call…"
        aria-describedby="delivery-note-count"
      />
      <p id="delivery-note-count" className="text-end text-sm text-muted-foreground tabular-nums">
        {note.length} / {MAX}
      </p>
    </div>
  );
}
