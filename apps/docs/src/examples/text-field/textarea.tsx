import { Field, FieldDescription, FieldLabel, Textarea } from "@tibeb-ui/ui";
import { useState } from "react";

const MAX = 280;

export default function TextareaExample() {
  const [note, setNote] = useState("");
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Delivery instructions</FieldLabel>
      <Textarea
        autoResize
        maxLength={MAX}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Gate code, landmarks, best time to call…"
      />
      <FieldDescription className="flex justify-between gap-4">
        <span>The courier reads this on arrival.</span>
        <span className="tabular-nums">
          {note.length} / {MAX}
        </span>
      </FieldDescription>
    </Field>
  );
}
