import { TimePicker } from "@tibeb-ui/forms";
import { Field, FieldLabel } from "@tibeb-ui/ui";

export default function TimePickerShift() {
  return (
    <div className="grid w-full max-w-md gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel>Shift starts</FieldLabel>
        <TimePicker
          name="shiftStart"
          defaultValue="06:00"
          step={60}
          hourCycle="h23"
          allowCustom={false}
        />
      </Field>
      <Field>
        <FieldLabel>Shift ends</FieldLabel>
        <TimePicker
          name="shiftEnd"
          defaultValue="14:00"
          step={60}
          hourCycle="h23"
          allowCustom={false}
        />
      </Field>
    </div>
  );
}
