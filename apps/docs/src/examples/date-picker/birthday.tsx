import { DatePicker } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { startOfToday, subYears } from "date-fns";

export default function DatePickerBirthday() {
  const today = startOfToday();

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Date of birth</FieldLabel>
      <DatePicker
        placeholder="Choose your date of birth"
        minDate={new Date(1930, 0, 1)}
        // Account holders must be 18 or older.
        maxDate={subYears(today, 18)}
        formatOptions={{ dateStyle: "long" }}
        calendarProps={{ captionLayout: "dropdown" }}
      />
      <FieldDescription>Use the month and year lists to jump back quickly.</FieldDescription>
    </Field>
  );
}
