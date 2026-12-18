import { DatePicker } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { formatDate } from "@tibeb-ui/utils";
import { addBusinessDays, addDays, startOfToday } from "date-fns";
import { useState } from "react";

export default function DatePickerDueDate() {
  const today = startOfToday();
  const [dueDate, setDueDate] = useState<Date | null>(addBusinessDays(today, 10));

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Payment due</FieldLabel>
      <DatePicker
        value={dueDate}
        onValueChange={setDueDate}
        minDate={today}
        maxDate={addDays(today, 90)}
        // Banks settle on working days only.
        disabledDates={{ dayOfWeek: [0, 6] }}
        clearable
      />
      <FieldDescription>
        {dueDate ? (
          <>
            In the Ethiopian calendar:{" "}
            <span lang="am">
              {formatDate(dueDate, {
                locale: "am-ET",
                calendar: "ethiopic",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </>
        ) : (
          "A working day within the next 90 days."
        )}
      </FieldDescription>
    </Field>
  );
}
