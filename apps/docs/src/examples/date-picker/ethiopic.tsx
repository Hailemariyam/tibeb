import { DatePicker } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { formatDate } from "@tibeb-ui/utils";
import { startOfToday } from "date-fns";
import { useState } from "react";

export default function DatePickerEthiopic() {
  const [date, setDate] = useState<Date | null>(startOfToday());

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Contract start date</FieldLabel>
      <DatePicker
        calendar="ethiopic"
        value={date}
        onValueChange={setDate}
        calendarProps={{ numerals: "latn" }}
        clearable
      />
      <FieldDescription>
        {date
          ? `Gregorian: ${formatDate(date, { locale: "en-US", dateStyle: "long" })}. The value is a plain Date.`
          : "Shown and picked in the Ethiopian calendar."}
      </FieldDescription>
    </Field>
  );
}
