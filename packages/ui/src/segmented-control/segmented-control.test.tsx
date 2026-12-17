import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldLabel } from "../field/field.js";
import { SegmentedControl } from "./segmented-control.js";

const periods = [
  { value: "7", label: "7D", ariaLabel: "Last 7 days" },
  { value: "30", label: "30D", ariaLabel: "Last 30 days" },
  { value: "90", label: "90D", ariaLabel: "Last 90 days" },
] as const;

describe("SegmentedControl", () => {
  it("is a named radio group whose options change with clicks and arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="Period"
        defaultValue="30"
        options={periods}
        onValueChange={onValueChange}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Period" });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Last 30 days" })).toBeChecked();

    await user.click(screen.getByText("7D"));
    expect(screen.getByRole("radio", { name: "Last 7 days" })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("7");

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Last 30 days" })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("30");
  });

  it("follows a controlled value and checks nothing for a value outside the options", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <SegmentedControl
        aria-label="Period"
        value="custom"
        options={periods}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.queryByRole("radio", { checked: true })).not.toBeInTheDocument();

    await user.click(screen.getByText("90D"));
    expect(onValueChange).toHaveBeenCalledWith("90");
    expect(screen.getByRole("radio", { name: "Last 90 days" })).not.toBeChecked();

    rerender(
      <SegmentedControl
        aria-label="Period"
        value="90"
        options={periods}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("radio", { name: "Last 90 days" })).toBeChecked();
  });

  it("disables single options or the whole group", () => {
    const { rerender } = render(
      <SegmentedControl
        aria-label="Period"
        options={[periods[0], { ...periods[1], disabled: true }]}
      />,
    );
    expect(screen.getByRole("radio", { name: "Last 7 days" })).toBeEnabled();
    expect(screen.getByRole("radio", { name: "Last 30 days" })).toBeDisabled();

    rerender(<SegmentedControl aria-label="Period" options={periods} disabled />);
    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
  });

  it("is named and described by a surrounding Field, and submits with a form", () => {
    render(
      <form aria-label="Preferences">
        <Field>
          <FieldLabel>Theme</FieldLabel>
          <SegmentedControl
            name="theme"
            defaultValue="dark"
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
          <FieldDescription>Applies to this device.</FieldDescription>
        </Field>
      </form>,
    );
    const group = screen.getByRole("radiogroup", { name: "Theme" });
    expect(group).toHaveAccessibleDescription("Applies to this device.");
    const form = screen.getByRole("form", { name: "Preferences" }) as HTMLFormElement;
    expect(new FormData(form).get("theme")).toBe("dark");
  });
});
