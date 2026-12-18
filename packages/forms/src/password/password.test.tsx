import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { checkPassword, PasswordInput, PasswordStrength } from "./password.js";

describe("PasswordInput", () => {
  it("joins its Field and toggles visibility with a pressed button", async () => {
    const user = userEvent.setup();
    const onVisibleChange = vi.fn();
    render(
      <Field>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput autoComplete="current-password" onVisibleChange={onVisibleChange} />
        <FieldDescription>At least 12 characters.</FieldDescription>
      </Field>,
    );
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveAccessibleDescription("At least 12 characters.");
    expect(input).toHaveAttribute("autocomplete", "current-password");

    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle);
    expect(input).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(onVisibleChange).toHaveBeenCalledWith(true);
  });

  it("warns while Caps Lock is on and clears the warning on blur", () => {
    render(<PasswordInput aria-label="Password" />);
    const input = screen.getByLabelText("Password");
    // jsdom has no modifier state, so dispatch keyboard events that report Caps Lock.
    const keyWithCapsLock = (on: boolean) => {
      const event = new KeyboardEvent("keyup", { key: "A", bubbles: true });
      Object.defineProperty(event, "getModifierState", { value: () => on });
      fireEvent(input, event);
    };
    keyWithCapsLock(true);
    expect(screen.getByText("Caps Lock is on")).toBeInTheDocument();
    keyWithCapsLock(false);
    expect(screen.queryByText("Caps Lock is on")).not.toBeInTheDocument();
    keyWithCapsLock(true);
    fireEvent.blur(input);
    expect(screen.queryByText("Caps Lock is on")).not.toBeInTheDocument();
  });

  it("disables the toggle with the field", () => {
    render(<PasswordInput aria-label="Password" disabled />);
    expect(screen.getByRole("button", { name: "Show password" })).toBeDisabled();
  });
});

describe("checkPassword", () => {
  it("rates by the share of rules met, in any script", () => {
    expect(checkPassword("")).toEqual({ met: [], level: 0, valid: false });
    expect(checkPassword("abc").level).toBe(0);
    expect(checkPassword("Abc").level).toBe(1);
    expect(checkPassword("Abc1").level).toBe(2);
    expect(checkPassword("Abc1!").level).toBe(3);
    expect(checkPassword("Correct-Horse-7")).toMatchObject({ level: 4, valid: true });
    // Ge'ez letters have no case; digits and symbols still count.
    expect(checkPassword("ሰላም፣ዓለም-2026-ዛሬ").met).toEqual(["length", "number", "symbol"]);
  });
});

describe("PasswordStrength", () => {
  it("names the level in the meter and marks each rule", () => {
    const { rerender } = render(<PasswordStrength value="" />);
    const meter = screen.getByRole("progressbar", { name: "Password strength" });
    expect(meter).toHaveAttribute("aria-valuetext", "Start typing a password");

    rerender(<PasswordStrength value="Abc1" />);
    expect(meter).toHaveAttribute("aria-valuetext", "Fair");
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Not yet: At least 12 characters",
      "Done: Upper- and lowercase letters",
      "Done: A number",
      "Not yet: A symbol, such as ! or #",
    ]);
  });

  it("takes custom rules and labels, and can hide the checklist", () => {
    render(
      <PasswordStrength
        value="12345678"
        rules={[{ id: "eight", label: "8 or more", test: (value) => value.length >= 8 }]}
        showRules={false}
        labels={{ meter: "Strength", levels: ["0", "1", "2", "3", "Excellent"] }}
      />,
    );
    expect(screen.getByRole("progressbar", { name: "Strength" })).toHaveAttribute(
      "aria-valuetext",
      "Excellent",
    );
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
