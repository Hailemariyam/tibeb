import { toast } from "@tibeb-ui/feedback";
import { Calendar, formatTime } from "@tibeb-ui/forms";
import { Button, ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";
import { formatDate } from "@tibeb-ui/utils";
import { addDays, nextMonday, startOfToday } from "date-fns";
import { useId, useState } from "react";

const times = ["09:00", "09:30", "10:30", "11:00", "13:30", "14:00", "15:30"];

export default function CalendarSingle() {
  const today = startOfToday();
  const timesLabel = useId();
  const [date, setDate] = useState<Date | undefined>(nextMonday(addDays(today, 1)));
  const [time, setTime] = useState("10:30");
  const when = date
    ? `${formatDate(date, { locale: "en-US", weekday: "long", month: "long", day: "numeric" })}, ${formatTime(time, "en-US")}`
    : null;

  return (
    <div className="w-full max-w-md overflow-hidden rounded-lg border bg-surface shadow-xs">
      <div className="flex flex-col sm:flex-row">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          defaultMonth={date}
          // The branch takes visits from tomorrow, Monday to Saturday.
          disabled={[{ before: addDays(today, 1) }, { dayOfWeek: [0] }]}
          className="mx-auto"
        />
        <div className="grid content-start gap-2 border-t p-3 sm:w-36 sm:border-s sm:border-t-0">
          <p id={timesLabel} className="text-xs font-medium text-muted-foreground">
            Open times
          </p>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={1.5}
            orientation="vertical"
            aria-labelledby={timesLabel}
            value={time}
            onValueChange={(next) => next && setTime(next)}
            className="grid w-full grid-cols-3 sm:grid-cols-1"
          >
            {times.map((slot) => (
              <ToggleGroupItem
                key={slot}
                value={slot}
                className="aria-checked:border-primary aria-checked:bg-primary aria-checked:text-primary-foreground"
              >
                {formatTime(slot, "en-US")}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t p-3">
        <p className="grid text-sm">
          <span className="font-medium">{when ?? "Choose a day for your visit"}</span>
          {date ? (
            <span lang="am" className="text-muted-foreground">
              {formatDate(date, {
                locale: "am-ET",
                calendar: "ethiopic",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          ) : null}
        </p>
        <Button
          size="sm"
          disabled={!when}
          onClick={() => toast.success("Visit booked", { description: `Bole branch · ${when}` })}
        >
          Book visit
        </Button>
      </div>
    </div>
  );
}
