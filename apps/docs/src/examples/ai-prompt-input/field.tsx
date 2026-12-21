import {
  PromptInput,
  PromptInputCounter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
} from "@tibeb-ui/ai";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

export default function PromptInputField() {
  const [notes, setNotes] = useState<string[]>([]);

  return (
    <div className="grid w-full max-w-xl gap-6">
      <Field>
        <FieldLabel>Note for the cupping team</FieldLabel>
        <PromptInput maxLength={140} onSubmit={({ text }) => setNotes([...notes, text])}>
          <PromptInputTextarea placeholder="Flavour, acidity, body…" />
          <PromptInputToolbar>
            <PromptInputCounter />
            <PromptInputSubmit labels={{ send: "Add note" }} />
          </PromptInputToolbar>
        </PromptInput>
        <FieldDescription>Short notes only. They are shared with the whole lab.</FieldDescription>
      </Field>
      <Field lang="am">
        <FieldLabel>ጥያቄዎን ይጻፉ</FieldLabel>
        <PromptInput onSubmit={({ text }) => setNotes([...notes, text])}>
          <PromptInputTextarea placeholder="ለምሳሌ፦ የሲዳማ ቡና ዋጋ ስንት ነው?" />
          <PromptInputToolbar className="justify-end">
            <PromptInputSubmit labels={{ send: "ላክ", stop: "አቁም" }} />
          </PromptInputToolbar>
        </PromptInput>
      </Field>
      {notes.length > 0 ? (
        <ul className="list-disc ps-5 text-sm text-muted-foreground">
          {notes.map((note, index) => (
            <li key={index}>{note}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
