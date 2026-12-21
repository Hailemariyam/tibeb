import { Field, FieldDescription, FieldLabel, Input } from "@tibeb-ui/ui";

export default function InputFile() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Trade license</FieldLabel>
      <Input type="file" accept=".pdf,image/*" />
      <FieldDescription>A PDF or photo of the current license, up to 10 MB.</FieldDescription>
    </Field>
  );
}
