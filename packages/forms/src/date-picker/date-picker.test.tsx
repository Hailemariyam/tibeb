import { SoundProvider } from "@tibeb-ui/sound";
import { Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  DatePicker,
  DateRangePicker,
  formatDateRange,
  toIsoDate,
  type DateRangeValue,
} from "./date-picker.js";

const today = new Date(2026, 2, 15);

describe("DatePicker", () => {
  it("joins the Field and reads its value as a combobox", () => {
    render(
      <Field required error="Choose a due date">
        <FieldLabel>Due date</FieldLabel>
        <DatePicker calendarProps={{ today }} />
        <FieldDescription>Invoices are due within 30 days.</FieldDescription>
        <FieldError />
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: "Due date" });
    expect(trigger).toHaveTextContent("Pick a date");
    expect(trigger).toHaveAttribute("aria-required", "true");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAccessibleDescription(
      "Invoices are due within 30 days. Choose a due date",
    );
  });

  it("opens on the picked day, picks another and returns focus", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <form aria-label="Invoice">
        <Field>
          <FieldLabel>Due date</FieldLabel>
          <DatePicker
            name="dueDate"
            defaultValue={new Date(2026, 2, 4)}
            onValueChange={onValueChange}
            formatOptions={{ dateStyle: "medium" }}
            locale={{ code: "en-US" }}
            calendarProps={{ today }}
          />
        </Field>
      </form>,
    );
    const trigger = screen.getByRole("combobox", { name: "Due date" });
    expect(trigger).toHaveTextContent("Mar 4, 2026");

    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Due date" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Wednesday, March 4, 2026, selected" }),
    ).toHaveFocus();

    await user.keyboard("{ArrowRight}{ArrowRight}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 2, 6));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveTextContent("Mar 6, 2026");
    expect(screen.getByRole("form", { name: "Invoice" })).toHaveFormValues({
      dueDate: "2026-03-06",
    });
  });

  it("keeps days outside minDate and maxDate from being picked", async () => {
    const user = userEvent.setup();
    render(
      <DatePicker
        aria-label="Delivery date"
        minDate={new Date(2026, 2, 10)}
        maxDate={new Date(2026, 2, 20)}
        calendarProps={{ today }}
      />,
    );
    await user.click(screen.getByRole("combobox", { name: "Delivery date" }));
    expect(screen.getByRole("dialog", { name: "Choose date" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Monday, March 9, 2026" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Saturday, March 21, 2026" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Go to the Next Month" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("clears the date", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [date, setDate] = useState<Date | null>(new Date(2026, 2, 4));
      return (
        <DatePicker
          aria-label="Start date"
          clearable
          value={date}
          onValueChange={setDate}
          calendarProps={{ today }}
        />
      );
    }
    render(<Controlled />);
    const trigger = screen.getByRole("combobox", { name: "Start date" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(trigger).toHaveTextContent("Pick a date");
    expect(trigger).toHaveAttribute("data-placeholder");
  });

  it("only reports blur once the calendar has closed", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    render(
      <>
        <DatePicker aria-label="Due date" onBlur={onBlur} calendarProps={{ today }} />
        <button type="button">Next field</button>
      </>,
    );
    await user.click(screen.getByRole("combobox", { name: "Due date" }));
    expect(onBlur).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Due date" })).toHaveFocus());
    await user.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("plays open and select, and close only when dismissed", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <DatePicker aria-label="Due date" calendarProps={{ today }} />
      </SoundProvider>,
    );
    const trigger = screen.getByRole("combobox", { name: "Due date" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Friday, March 20, 2026" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(engine.play.mock.calls).toEqual([["open"], ["select"]]);

    engine.play.mockClear();
    await user.click(trigger);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(engine.play.mock.calls).toEqual([["open"], ["close"]]);
  });
});

describe("Ethiopian calendar pickers", () => {
  it("shows and picks dates in the Ethiopian calendar", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field>
        <FieldLabel>የክፍያ ቀን</FieldLabel>
        <DatePicker
          calendar="ethiopic"
          defaultValue={new Date(2026, 2, 20)}
          onValueChange={onValueChange}
          calendarProps={{ today }}
        />
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: "የክፍያ ቀን" });
    expect(trigger).toHaveTextContent("11 መጋቢት 2018");
    await user.click(trigger);
    expect(screen.getByRole("button", { name: /መጋቢት ፲፩, ፳፻፲፰, ተመርጧል$/ })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "ማክሰኞ, መጋቢት ፲፭, ፳፻፲፰" }));
    expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 2, 24));
    expect(trigger).toHaveTextContent("15 መጋቢት 2018");
  });

  it("formats Ethiopian ranges", () => {
    render(
      <DateRangePicker
        aria-label="የሪፖርት ጊዜ"
        calendar="ethiopic"
        defaultValue={{ from: new Date(2026, 2, 15), to: new Date(2026, 2, 24) }}
      />,
    );
    expect(screen.getByRole("combobox", { name: "የሪፖርት ጊዜ" })).toHaveTextContent("መጋቢት 6–15፣ 2018");
  });
});

describe("DateRangePicker", () => {
  const march: DateRangeValue = { from: new Date(2026, 2, 2), to: new Date(2026, 2, 6) };

  it("saves a range once both ends are picked, in either order", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Report period"
        numberOfMonths={1}
        onValueChange={onValueChange}
        locale={{ code: "en-US" }}
        calendarProps={{ today }}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Report period" });
    await user.click(trigger);
    expect(screen.getByText("Choose the start date")).toHaveAttribute("role", "status");

    await user.click(screen.getByRole("button", { name: "Friday, March 20, 2026" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText("Choose the end date")).toHaveAttribute("role", "status");

    await user.click(screen.getByRole("button", { name: "Tuesday, March 10, 2026" }));
    expect(onValueChange).toHaveBeenCalledWith({
      from: new Date(2026, 2, 10),
      to: new Date(2026, 2, 20),
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    // Intl separates range ends with thin spaces.
    expect(trigger).toHaveTextContent(/^Mar 10\s–\s20, 2026$/);
  });

  it("keeps the previous range when closed halfway", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Report period"
        numberOfMonths={1}
        defaultValue={march}
        onValueChange={onValueChange}
        calendarProps={{ today }}
      />,
    );
    await user.click(screen.getByRole("combobox", { name: "Report period" }));
    await user.click(screen.getByRole("button", { name: "Friday, March 20, 2026" }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onValueChange).not.toHaveBeenCalled();

    // Reopening starts again rather than finishing the abandoned range.
    await user.click(screen.getByRole("combobox", { name: "Report period" }));
    expect(screen.getByText("Choose the start date")).toHaveAttribute("role", "status");
    expect(screen.getByRole("button", { name: /March 4, 2026, selected/ })).toBeInTheDocument();
  });

  it("applies a preset and marks it pressed", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [range, setRange] = useState<DateRangeValue | null>(null);
      return (
        <form aria-label="Filters">
          <DateRangePicker
            aria-label="Report period"
            name="period"
            value={range}
            onValueChange={setRange}
            presets={[
              { label: "First week of March", value: march },
              { label: "March", value: { from: new Date(2026, 2, 1), to: new Date(2026, 2, 31) } },
            ]}
            calendarProps={{ today }}
          />
        </form>
      );
    }
    render(<Controlled />);
    const trigger = screen.getByRole("combobox", { name: "Report period" });
    await user.click(trigger);
    const presets = screen.getByRole("group", { name: "Presets" });
    expect(presets).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "First week of March" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("form", { name: "Filters" })).toHaveFormValues({
      period: "2026-03-02/2026-03-06",
    });
    await user.click(trigger);
    expect(screen.getByRole("button", { name: "First week of March" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

describe("date helpers", () => {
  it("formats ISO dates in local time and ranges with the locale's style", () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
    expect(formatDateRange({ from: new Date(2026, 2, 4), to: new Date(2026, 3, 2) }, "en-US")).toBe(
      "Mar 4\u2009–\u2009Apr 2, 2026",
    );
  });
});
