import { RichTextEditor } from "@tibeb-ui/editor";
import { Field, FieldLabel } from "@tibeb-ui/ui";

const reply = "<p>Selam Hana, thank you for the documents. We will call you by Thursday.</p>";

const notice = `<h2>Branch closure: Timket</h2>
<p>All Addis Ababa branches close on <strong>Tir 11</strong>. Mobile banking stays open.</p>`;

export default function RichTextEditorToolbars() {
  return (
    <div className="grid w-full gap-6">
      <Field>
        <FieldLabel>Reply to customer</FieldLabel>
        <RichTextEditor licenseKey="gpl" toolbar="minimal" height={200} defaultValue={reply} />
      </Field>
      <Field>
        <FieldLabel>Published notice</FieldLabel>
        <RichTextEditor licenseKey="gpl" readOnly height={200} defaultValue={notice} />
      </Field>
    </div>
  );
}
