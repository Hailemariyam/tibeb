import { Calendar } from "@tibeb-ui/forms";
import { useState } from "react";
import { arSA } from "react-day-picker/locale";

export default function CalendarLocalized() {
  const [date, setDate] = useState<Date | undefined>();

  return (
    <div className="rounded-lg border bg-surface shadow-xs">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        locale={arSA}
        dir="rtl"
        captionLayout="dropdown"
        startMonth={new Date(2020, 0)}
        endMonth={new Date(2030, 11)}
      />
    </div>
  );
}
