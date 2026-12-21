import { Field, FieldError, FieldLabel, Switch } from "@tibeb-ui/ui";

export default function SwitchSizes() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Field orientation="horizontal">
        <Switch size="sm" defaultChecked />
        <FieldLabel className="font-normal">Small, for dense tables and toolbars</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Switch defaultChecked />
        <FieldLabel className="font-normal">Medium, the default</FieldLabel>
      </Field>
      <Field orientation="horizontal" disabled>
        <Switch />
        <FieldLabel className="font-normal">Disabled, with the label dimmed</FieldLabel>
      </Field>
      <Field orientation="horizontal" error="Turn on SMS alerts to receive one-time codes.">
        <Switch />
        <FieldLabel className="font-normal">Invalid, outlined in the error color</FieldLabel>
        <FieldError />
      </Field>
    </div>
  );
}
