import { Calendar } from "@tibeb-ui/forms";
import { DirectionScope } from "@tibeb-ui/ui";
import { useState } from "react";
import { arSA } from "react-day-picker/locale";

export default function CalendarLocalized() {
  const [date, setDate] = useState<Date | undefined>();

  return (
    // The grid, the arrow keys and the previous and next buttons all follow the direction.
    <DirectionScope dir="rtl" lang="ar" className="rounded-lg border bg-surface shadow-xs">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        locale={arSA}
        captionLayout="dropdown"
        startMonth={new Date(2020, 0)}
        endMonth={new Date(2030, 11)}
      />
    </DirectionScope>
  );
}
