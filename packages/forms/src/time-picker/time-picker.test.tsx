import { Field, FieldLabel } from "@tibeb-ui/ui";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { formatTime, parseTime, TimePicker, timeToMinutes } from "./time-picker.js";

describe("time helpers", () => {
  it("parses typed times in either clock", () => {
    expect(parseTime("9")).toBe("09:00");
    expect(parseTime("9:30")).toBe("09:30");
    expect(parseTime("0930")).toBe("09:30");
    expect(parseTime("930")).toBe("09:30");
    expect(parseTime("21.15")).toBe("21:15");
    expect(parseTime("9:30 pm")).toBe("21:30");
    expect(parseTime("12am")).toBe("00:00");
    expect(parseTime("12 PM")).toBe("12:00");
    expect(parseTime("25:00")).toBeNull();
    expect(parseTime("9:75")).toBeNull();
    expect(parseTime("13pm")).toBeNull();
    expect(parseTime("lunch")).toBeNull();
  });

  it("formats with the locale's clock or a forced one", () => {
    // ICU versions differ on the space before the day period.
    expect(formatTime("14:30", "en-US")).toMatch(/^2:30\sPM$/);
    expect(formatTime("14:30", "en-GB")).toBe("14:30");
    expect(formatTime("09:05", "en-US", "h23")).toBe("09:05");
    expect(timeToMinutes("24:00")).toBeNull();
  });
});

describe("TimePicker", () => {
  it("lists times between the limits at the step and picks one", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <form aria-label="Pickup">
        <Field>
          <FieldLabel>Pickup time</FieldLabel>
          <TimePicker
            name="pickup"
            locale="en-GB"
            minTime="08:00"
            maxTime="10:00"
            step={30}
            onValueChange={onValueChange}
          />
        </Field>
      </form>,
    );
    const trigger = screen.getByRole("combobox", { name: "Pickup time" });
    expect(trigger).toHaveTextContent("Pick a time");
    await user.click(trigger);
    const list = screen.getByRole("listbox");
    expect(
      within(list)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["08:00", "08:30", "09:00", "09:30", "10:00"]);
    await user.click(within(list).getByRole("option", { name: "09:30" }));
    expect(onValueChange).toHaveBeenCalledWith("09:30");
    expect(trigger).toHaveTextContent("09:30");
    expect(screen.getByRole("form", { name: "Pickup" })).toHaveFormValues({ pickup: "09:30" });
  });

  it("finds a listed time typed in the other clock", async () => {
    const user = userEvent.setup();
    render(<TimePicker aria-label="Meeting" locale="en-US" minTime="13:00" maxTime="16:00" />);
    await user.click(screen.getByRole("combobox", { name: "Meeting" }));
    await user.keyboard("1430");
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options[0]).toHaveTextContent(/^2:30\sPM$/);
  });

  it("offers an exact typed time that is off the step, and keeps its label", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TimePicker
        aria-label="Delivery window starts"
        locale="en-US"
        minTime="08:00"
        maxTime="18:00"
        onValueChange={onValueChange}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Delivery window starts" });
    await user.click(trigger);
    await user.keyboard("9:10");
    await user.click(screen.getByRole("option", { name: /^Use 9:10\sAM$/ }));
    expect(onValueChange).toHaveBeenCalledWith("09:10");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveTextContent(/^9:10\sAM$/);

    await user.click(trigger);
    expect(screen.queryByRole("option", { name: /^Use/ })).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: /^9:10\sAM$/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("does not offer typed times outside the limits", async () => {
    const user = userEvent.setup();
    render(<TimePicker aria-label="Opening" locale="en-GB" minTime="08:00" maxTime="12:00" />);
    await user.click(screen.getByRole("combobox", { name: "Opening" }));
    await user.keyboard("19:10");
    expect(screen.queryByRole("option", { name: /^Use/ })).not.toBeInTheDocument();
    expect(screen.getByText("No time matches. Type it like 9:30 or 14:30.")).toBeInTheDocument();
  });
});
