import { Calendar } from "@tibeb/forms";
import { formatDate } from "@tibeb/utils";
import { useState } from "react";

export default function CalendarSingle() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div className="rounded-lg border bg-surface shadow-xs">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        footer={
          date ? (
            <>
              Ethiopian calendar:{" "}
              <span lang="am">
                {formatDate(date, {
                  locale: "am-ET",
                  calendar: "ethiopic",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </>
          ) : (
            "Pick a day."
          )
        }
      />
    </div>
  );
}
