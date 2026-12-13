import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Input, inputVariants } from "./input.js";

describe("Input", () => {
  it("renders a text input by default", () => {
    render(<Input aria-label="Search" />);
    const input = screen.getByRole("textbox", { name: "Search" });
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("data-slot", "input");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("accepts typing when uncontrolled", async () => {
    const user = userEvent.setup();
    render(<Input aria-label="City" defaultValue="Addis" />);
    const input = screen.getByRole("textbox");
    await user.type(input, " Ababa");
    expect(input).toHaveValue("Addis Ababa");
  });

  it("works as a controlled input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <Input
          aria-label="Code"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setValue(event.target.value.toUpperCase());
          }}
        />
      );
    }
    render(<Controlled />);
    await user.type(screen.getByRole("textbox"), "et");
    expect(screen.getByRole("textbox")).toHaveValue("ET");
    expect(onChange).toHaveBeenLastCalledWith("Et");
  });

  it("marks invalid values for assistive technology", () => {
    render(<Input aria-label="Phone" invalid aria-describedby="phone-error" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "phone-error");
  });

  it("separates the visual size from the native size attribute", () => {
    render(<Input aria-label="PIN" size="lg" htmlSize={6} className="w-40" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("size", "6");
    expect(input).toHaveClass("h-control-lg", "w-40");
    expect(input).not.toHaveClass("w-full");
  });

  it("can be disabled", () => {
    render(<Input aria-label="Locked" disabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("exposes its classes for other elements", () => {
    expect(inputVariants({ size: "sm" })).toContain("h-control-sm");
  });
});
