import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "../input/input.js";
import { Label } from "./label.js";

describe("Label", () => {
  it("names the control it points at", () => {
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <Input id="email" />
      </>,
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "email");
  });

  it("shows a required marker that is hidden from assistive technology", () => {
    render(
      <>
        <Label htmlFor="name" required>
          Full name
        </Label>
        <Input id="name" required />
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Full name" });
    expect(input).toBeRequired();
    const marker = screen.getByText("*");
    expect(marker).toHaveAttribute("aria-hidden", "true");
  });

  it("merges custom classes", () => {
    render(<Label className="text-base">Notes</Label>);
    const label = screen.getByText("Notes");
    expect(label).toHaveClass("text-base", "font-medium");
    expect(label).not.toHaveClass("text-sm");
    expect(label).toHaveAttribute("data-slot", "label");
  });
});
