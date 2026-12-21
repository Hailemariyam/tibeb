import { Calendar, formatDateRange } from "@tibeb-ui/forms";
import { addDays, differenceInCalendarDays, startOfToday } from "date-fns";
import { useState } from "react";
import type { DateRange } from "react-day-picker";

export default function CalendarRange() {
  const today = startOfToday();
  const [stay, setStay] = useState<DateRange | undefined>({
    from: addDays(today, 9),
    to: addDays(today, 12),
  });
  const { from, to } = stay ?? {};
  const nights = from && to ? differenceInCalendarDays(to, from) : 0;

  return (
    <div className="max-w-full overflow-x-auto rounded-lg border bg-surface shadow-xs">
      <Calendar
        mode="range"
        selected={stay}
        onSelect={setStay}
        numberOfMonths={2}
        defaultMonth={from}
        disabled={{ before: today }}
        footer={
          from && to && nights > 0
            ? `${nights} ${nights === 1 ? "night" : "nights"} in Lalibela · ${formatDateRange({ from, to }, "en-US")}`
            : "Choose the check-in and check-out days."
        }
      />
    </div>
  );
}
