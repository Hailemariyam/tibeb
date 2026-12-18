import { countCharacters, htmlToText, RichTextEditor } from "@tibeb-ui/editor";
import { Button, Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { useState, type FormEvent } from "react";

const draft = `<h2>Recommendation</h2>
<p>Approve a <strong>ETB 850,000</strong> working-capital loan to Abebe Kebede Trading for 24 months.</p>
<ul>
  <li>Three years of audited statements, revenue up 18% in 2018 E.C.</li>
  <li>Collateral: commercial vehicle valued at ETB 1.2 million</li>
</ul>`;

const LIMIT = 1200;

export default function RichTextEditorCreditMemo() {
  const [memo, setMemo] = useState(draft);
  const [characters, setCharacters] = useState(() => countCharacters(htmlToText(draft)));
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<string>();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const html = String(new FormData(event.currentTarget).get("memo") ?? "");
    if (characters > LIMIT) {
      setError(`Shorten the memo to ${LIMIT.toLocaleString()} characters or fewer.`);
      return;
    }
    setError(undefined);
    setSaved(`${html.length.toLocaleString()} characters of HTML submitted.`);
  };

  return (
    <form className="grid w-full gap-4" onSubmit={submit} aria-label="Credit memo">
      <Field error={error}>
        <FieldLabel>Credit memo</FieldLabel>
        <RichTextEditor
          licenseKey="gpl"
          name="memo"
          value={memo}
          onValueChange={setMemo}
          onCountChange={(counts) => setCharacters(counts.characters)}
          maxLength={LIMIT}
          height={340}
          placeholder="Summarize the applicant, the request and your recommendation."
        />
        <FieldDescription>The credit committee reads this before the meeting.</FieldDescription>
        <FieldError />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Save memo</Button>
        <p role="status" className="text-sm text-muted-foreground">
          {saved}
        </p>
      </div>
    </form>
  );
}
