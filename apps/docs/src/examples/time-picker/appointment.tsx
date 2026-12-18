import { TimePicker } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

export default function TimePickerAppointment() {
  const [time, setTime] = useState<string | null>("10:30");

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Branch appointment</FieldLabel>
      <TimePicker
        value={time}
        onValueChange={setTime}
        step={15}
        minTime="08:30"
        maxTime="16:30"
        locale="en-US"
        searchLabel="Search or type a time"
      />
      <FieldDescription>
        Bole branch is open 8:30 AM to 4:30 PM. Type a time such as “930” or “2:15 pm”.
        {time ? ` Saved as ${time}.` : null}
      </FieldDescription>
    </Field>
  );
}
