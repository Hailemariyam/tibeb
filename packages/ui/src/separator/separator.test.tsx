import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Separator } from "./separator.js";

describe("Separator", () => {
  it("is decorative by default", () => {
    render(<Separator data-testid="line" />);
    const line = screen.getByTestId("line");
    expect(line).toHaveAttribute("role", "none");
    expect(line).toHaveClass("bg-border");
  });

  it("is announced when it divides meaningful sections", () => {
    render(<Separator decorative={false} orientation="vertical" />);
    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator).toHaveAttribute("data-orientation", "vertical");
  });
});
