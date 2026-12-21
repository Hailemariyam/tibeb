import { Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OTPInput, REGEXP_ONLY_DIGITS_AND_CHARS } from "./otp-input.js";

describe("OTPInput", () => {
  it("is one labelled text field wired to the Field", () => {
    render(
      <Field required error="Enter the 6-digit code">
        <FieldLabel>Verification code</FieldLabel>
        <OTPInput />
        <FieldDescription>Sent by SMS to +251 91 *** 4412.</FieldDescription>
        <FieldError />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Verification code" });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("maxlength", "6");
    expect(input).toHaveAccessibleDescription(
      "Sent by SMS to +251 91 *** 4412. Enter the 6-digit code",
    );
    const slots = document.querySelectorAll("[data-slot=otp-slot]");
    expect(slots).toHaveLength(6);
    expect(slots[0]).toHaveClass("border-destructive");
  });

  it("accepts digits only and calls onComplete when every slot is filled", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const onValueChange = vi.fn();
    render(
      <OTPInput
        aria-label="Code"
        length={4}
        onValueChange={onValueChange}
        onComplete={onComplete}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Code" });
    await user.click(input);
    await user.keyboard("1a2");
    expect(input).toHaveValue("12");
    expect(onComplete).not.toHaveBeenCalled();
    await user.keyboard("34");
    expect(input).toHaveValue("1234");
    expect(onValueChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenCalledWith("1234");
    const slots = document.querySelectorAll("[data-slot=otp-slot]");
    expect([...slots].map((slot) => slot.textContent)).toEqual(["1", "2", "3", "4"]);
  });

  it("splits slots into visual groups and supports other patterns", async () => {
    const user = userEvent.setup();
    render(
      <OTPInput aria-label="Voucher" groups={[3, 3]} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} />,
    );
    expect(document.querySelectorAll("[data-slot=otp-group]")).toHaveLength(2);
    const input = screen.getByRole("textbox", { name: "Voucher" });
    expect(input).toHaveAttribute("inputmode", "text");
    await user.click(input);
    await user.keyboard("AB12CD");
    expect(input).toHaveValue("AB12CD");
  });

  it("can be disabled by its Field", () => {
    render(
      <Field disabled>
        <FieldLabel>Code</FieldLabel>
        <OTPInput />
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "Code" })).toBeDisabled();
  });

  it("draws every box in the error color when invalid", () => {
    render(<OTPInput aria-label="Code" length={4} invalid />);
    const slots = document.querySelectorAll("[data-slot=otp-slot]");
    expect(slots).toHaveLength(4);
    for (const slot of slots) {
      expect(slot).toHaveClass("border-destructive");
      expect(slot).not.toHaveClass("border-input");
    }
  });
});
