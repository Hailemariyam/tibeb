import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Label } from "../label/label.js";
import { RadioGroup, RadioGroupItem } from "./radio-group.js";

function Plans(props: { onValueChange?: (value: string) => void; value?: string }) {
  return (
    <RadioGroup aria-label="Plan" defaultValue="starter" {...props}>
      {["starter", "growth", "enterprise"].map((plan) => (
        <div key={plan} className="flex items-center gap-2">
          <RadioGroupItem id={plan} value={plan} />
          <Label htmlFor={plan}>{plan}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}

describe("RadioGroup", () => {
  it("renders a named radio group with one checked option", () => {
    render(<Plans />);
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "starter" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "growth" })).not.toBeChecked();
  });

  it("moves and selects with the arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Plans onValueChange={onValueChange} />);

    await user.tab();
    expect(screen.getByRole("radio", { name: "starter" })).toHaveFocus();
    // Radix selects the option that receives focus while an arrow key is held down, and moves
    // focus asynchronously, so hold the key the way a real key press would.
    await user.keyboard("{ArrowDown>}");
    await waitFor(() => expect(screen.getByRole("radio", { name: "growth" })).toBeChecked());
    await user.keyboard("{/ArrowDown}");
    expect(screen.getByRole("radio", { name: "growth" })).toHaveFocus();
    expect(onValueChange).toHaveBeenCalledWith("growth");
  });

  it("follows a controlled value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Plans value="enterprise" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("radio", { name: "starter" }));
    expect(onValueChange).toHaveBeenCalledWith("starter");
    expect(screen.getByRole("radio", { name: "enterprise" })).toBeChecked();
  });

  it("lays out horizontally when asked", () => {
    render(
      <RadioGroup aria-label="Size" orientation="horizontal">
        <RadioGroupItem value="s" aria-label="Small" />
      </RadioGroup>,
    );
    const group = screen.getByRole("radiogroup");
    expect(group).toHaveClass("flex");
    expect(group).toHaveAttribute("aria-orientation", "horizontal");
  });
});
