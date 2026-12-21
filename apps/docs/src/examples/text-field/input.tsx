import { Field, FieldDescription, FieldLabel, Input } from "@tibeb-ui/ui";

export default function InputExample() {
  return (
    <form aria-label="Invite a teammate" className="grid w-full max-w-md gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel>First name</FieldLabel>
          <Input autoComplete="given-name" placeholder="Meron" />
        </Field>
        <Field>
          <FieldLabel>Last name</FieldLabel>
          <Input autoComplete="family-name" placeholder="Tadesse" />
        </Field>
      </div>
      <Field required>
        <FieldLabel>Work email</FieldLabel>
        <Input type="email" autoComplete="email" placeholder="name@company.example" />
        <FieldDescription>We send the invitation and their receipts here.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Mobile number</FieldLabel>
        <Input type="tel" autoComplete="tel" inputMode="tel" placeholder="0911 234 567" />
      </Field>
    </form>
  );
}
