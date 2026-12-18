import { Calendar } from "@tibeb-ui/forms";
import { formatDate } from "@tibeb-ui/utils";
import { useState } from "react";

export default function CalendarEthiopic() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div className="flex flex-wrap justify-center gap-6">
      <div className="rounded-lg border bg-surface shadow-xs" lang="am">
        <Calendar
          calendar="ethiopic"
          mode="single"
          selected={date}
          onSelect={setDate}
          footer={
            date
              ? `ተመርጧል: ${formatDate(date, {
                  locale: "am-ET",
                  calendar: "ethiopic",
                  // Named fields: dateStyle would add the era ("AM", Amete Mihret).
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}`
              : "ቀን ይምረጡ።"
          }
        />
      </div>
      <div className="rounded-lg border bg-surface shadow-xs">
        <Calendar
          calendar="ethiopic"
          // Ethiopian months with Latin digits, for readers more used to them.
          numerals="latn"
          mode="single"
          selected={date}
          onSelect={setDate}
          footer={
            date
              ? `Gregorian: ${formatDate(date, { locale: "en-US", dateStyle: "long" })}`
              : "Pick a day."
          }
        />
      </div>
    </div>
  );
}
