import { SoundProvider } from "@tibeb-ui/sound";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "@tibeb-ui/ui";
import { Calendar, plainDayLabel } from "./calendar.js";

const today = new Date(2026, 2, 15);

describe("Calendar", () => {
  it("renders a labelled month grid with today marked", () => {
    render(<Calendar mode="single" today={today} defaultMonth={today} />);
    expect(screen.getByRole("grid", { name: "March 2026" })).toBeInTheDocument();
    const todayButton = screen.getByRole("button", { name: /^Today, Sunday, March 15, 2026/ });
    expect(todayButton).toHaveClass("font-semibold");
    expect(screen.getByRole("button", { name: "Go to the Next Month" })).toBeInTheDocument();
  });

  it("selects a day and marks it selected", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [date, setDate] = useState<Date>();
      return <Calendar mode="single" today={today} selected={date} onSelect={setDate} />;
    }
    render(<Controlled />);
    const day = screen.getByRole("button", { name: "Wednesday, March 4, 2026" });
    await user.click(day);
    const selected = screen.getByRole("button", { name: "Wednesday, March 4, 2026, selected" });
    expect(selected).toHaveClass("bg-primary");
    expect(selected.closest("td")).toHaveAttribute("aria-selected", "true");
  });

  it("moves between days and months with the keyboard", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Calendar mode="single" today={today} defaultMonth={today} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: /March 15, 2026/ }));
    onSelect.mockClear();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("button", { name: "Sunday, April 5, 2026" })).toHaveFocus();
    expect(screen.getByRole("grid", { name: "April 2026" })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(
      new Date(2026, 3, 5),
      new Date(2026, 3, 5),
      expect.anything(),
      expect.anything(),
    );
  });

  it("styles the ends and middle of a range differently", () => {
    render(
      <Calendar
        mode="range"
        today={today}
        defaultMonth={today}
        selected={{ from: new Date(2026, 2, 9), to: new Date(2026, 2, 12) }}
      />,
    );
    const start = screen.getByRole("button", { name: /March 9, 2026, selected/ });
    const middle = screen.getByRole("button", { name: /March 10, 2026, selected/ });
    expect(start).toHaveClass("bg-primary");
    expect(start.closest("td")).toHaveClass("rounded-s-md", "bg-primary-soft");
    expect(middle).not.toHaveClass("bg-primary");
    expect(middle).toHaveClass("text-primary-emphasis");
  });

  it("rounds the range band where it wraps at the edge of a week", () => {
    render(
      <Calendar
        mode="range"
        today={today}
        defaultMonth={today}
        // Thursday the 12th to Tuesday the 17th wraps from Saturday to Sunday.
        selected={{ from: new Date(2026, 2, 12), to: new Date(2026, 2, 17) }}
      />,
    );
    const saturday = screen.getByRole("button", { name: /March 14, 2026, selected/ });
    const sunday = screen.getByRole("button", { name: /March 15, 2026, selected/ });
    expect(saturday.closest("td")).toHaveClass("bg-primary-soft", "last:rounded-e-md");
    expect(sunday.closest("td")).toHaveClass("bg-primary-soft", "first:rounded-s-md");
  });

  it("shows outside days for one month but not beside another month", () => {
    const { unmount } = render(<Calendar mode="single" today={today} defaultMonth={today} />);
    // March 2026 starts on a Sunday and ends on a Tuesday, so April days fill the last week.
    expect(screen.getByRole("button", { name: "Wednesday, April 1, 2026" })).toBeInTheDocument();
    unmount();
    render(<Calendar mode="range" today={today} defaultMonth={today} numberOfMonths={2} />);
    expect(screen.getAllByRole("button", { name: "Wednesday, April 1, 2026" })).toHaveLength(1);
  });

  it("disables days and plays the select sound only for enabled ones", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <Calendar
          mode="single"
          today={today}
          defaultMonth={today}
          disabled={{ dayOfWeek: [0, 6] }}
        />
      </SoundProvider>,
    );
    const saturday = screen.getByRole("button", { name: "Saturday, March 14, 2026" });
    expect(saturday).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Friday, March 13, 2026" }));
    expect(engine.play.mock.calls).toEqual([["select"]]);
  });

  it("names each day with the number it shows (WCAG 2.5.3)", () => {
    expect(plainDayLabel("Tuesday, December 1st, 2026", 1)).toBe("Tuesday, December 1, 2026");
    expect(plainDayLabel("Saturday, March 21st, 2026", 1)).toBe("Saturday, March 21st, 2026");
    render(<Calendar mode="single" today={today} defaultMonth={today} />);
    for (const day of document.querySelectorAll("[data-slot=calendar-day]")) {
      const words = (day.getAttribute("aria-label") ?? "").split(/[\s,]+/);
      expect(words).toContain(day.textContent);
    }
  });

  it("shows Ethiopian months with Amharic labels and returns Gregorian dates", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Calendar
        calendar="ethiopic"
        mode="single"
        today={today}
        defaultMonth={today}
        onSelect={onSelect}
      />,
    );
    // 15 March 2026 is 6 Megabit 2018 in the Ethiopian calendar.
    expect(screen.getByRole("grid", { name: "መጋቢት ፳፻፲፰" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ዛሬ, እሑድ, መጋቢት ፮, ፳፻፲፰" })).toHaveTextContent("፮");
    expect(screen.getByRole("button", { name: "ወደ ቀጣይ ወር ይሂዱ" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ማክሰኞ, መጋቢት ፲፭, ፳፻፲፰" }));
    expect(onSelect.mock.calls[0]?.[0]).toEqual(new Date(2026, 2, 24));
    expect(document.querySelector("[data-calendar=ethiopic]")).not.toBeNull();
  });

  it("spells Ethiopian months the CLDR way, as formatDate does", () => {
    const december = new Date(2026, 11, 13);
    render(<Calendar calendar="ethiopic" mode="single" today={december} defaultMonth={december} />);
    // The add-on alone would say ታህሳስ.
    expect(screen.getByRole("grid", { name: "ታኅሣሥ ፳፻፲፱" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^ዛሬ, .+, ታኅሣሥ ፬, ፳፻፲፱$/ })).toBeInTheDocument();
  });

  it("can show Ethiopian months with Latin digits", () => {
    render(
      <Calendar
        calendar="ethiopic"
        numerals="latn"
        mode="single"
        today={today}
        defaultMonth={today}
        selected={new Date(2026, 2, 20)}
      />,
    );
    const selected = screen.getByRole("button", { name: "ዓርብ፣ መጋቢት 11 2018, ተመርጧል" });
    expect(selected).toHaveTextContent("11");
    // The add-on would spell the month "Megabit" here; the caption stays Amharic.
    expect(screen.getByRole("grid", { name: "መጋቢት 2018" })).toBeInTheDocument();
  });

  it("flips the navigation chevrons in right-to-left layouts", () => {
    render(<Calendar mode="single" dir="rtl" today={today} defaultMonth={today} />);
    const next = screen.getByRole("button", { name: "Go to the Next Month" });
    expect(next.querySelector("svg")).toHaveClass("rtl:rotate-180");
    expect(document.querySelector("[dir=rtl]")).not.toBeNull();
  });

  it("follows a right-to-left DirectionProvider, arrow keys included", async () => {
    const user = userEvent.setup();
    render(
      <DirectionProvider dir="rtl" applyToDocument={false}>
        <Calendar mode="single" today={today} defaultMonth={today} />
      </DirectionProvider>,
    );
    expect(document.querySelector('[data-slot="calendar"]')).toHaveAttribute("dir", "rtl");
    await user.click(screen.getByRole("button", { name: /March 15, 2026/ }));
    // The week runs right to left, so ArrowLeft moves to the next day.
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: /March 16, 2026/ })).toHaveFocus();
  });
});
