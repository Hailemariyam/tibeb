import { DatePicker, TimePicker, formatTime, minutesToTime, timeToMinutes } from "@tibeb-ui/forms";
import { Field, FieldLabel } from "@tibeb-ui/ui";
import { formatDate } from "@tibeb-ui/utils";
import { addDays, startOfToday } from "date-fns";
import { useState } from "react";

const windowMinutes = 30;

export default function TimePickerDateTime() {
  const today = startOfToday();
  const [date, setDate] = useState<Date | null>(addDays(today, 1));
  const [time, setTime] = useState<string | null>("09:00");
  const start = time ? timeToMinutes(time) : null;

  return (
    <div className="grid w-full max-w-md gap-3">
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <Field>
          <FieldLabel>Pickup date</FieldLabel>
          <DatePicker
            value={date}
            onValueChange={setDate}
            minDate={today}
            formatOptions={{ weekday: "short", month: "short", day: "numeric" }}
          />
        </Field>
        <Field>
          <FieldLabel>Pickup time</FieldLabel>
          <TimePicker
            value={time}
            onValueChange={setTime}
            minTime="08:00"
            maxTime="17:30"
            locale="en-US"
            searchLabel="Search or type a pickup time"
          />
        </Field>
      </div>
      <p className="text-sm text-muted-foreground">
        {date && time && start !== null
          ? `The courier arrives ${formatDate(date, { locale: "en-US", weekday: "long" })} between ${formatTime(time, "en-US")} and ${formatTime(minutesToTime(start + windowMinutes), "en-US")}.`
          : "Choose a day and a time for the courier."}
      </p>
    </div>
  );
}
