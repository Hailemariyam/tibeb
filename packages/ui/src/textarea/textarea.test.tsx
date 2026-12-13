import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Textarea } from "./textarea.js";

describe("Textarea", () => {
  it("renders a multi-line text field that accepts typing", async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Delivery notes" />);
    const textarea = screen.getByRole("textbox", { name: "Delivery notes" });
    expect(textarea.tagName).toBe("TEXTAREA");
    await user.type(textarea, "Gate 2{Enter}Ring twice");
    expect(textarea).toHaveValue("Gate 2\nRing twice");
  });

  it("resizes vertically by default and grows with content when autoResize is set", () => {
    const { rerender } = render(<Textarea aria-label="Bio" />);
    expect(screen.getByRole("textbox")).toHaveClass("resize-y");
    rerender(<Textarea aria-label="Bio" autoResize />);
    expect(screen.getByRole("textbox")).toHaveClass("field-sizing-content", "resize-none");
  });

  it("marks invalid values", () => {
    render(<Textarea aria-label="Reason" invalid />);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });
});
