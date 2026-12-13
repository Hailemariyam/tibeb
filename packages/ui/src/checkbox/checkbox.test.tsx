import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Label } from "../label/label.js";
import { Checkbox } from "./checkbox.js";

describe("Checkbox", () => {
  it("toggles with a click on its label and with Space", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <>
        <Checkbox id="terms" onCheckedChange={onCheckedChange} />
        <Label htmlFor="terms">Accept terms</Label>
      </>,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(checkbox).not.toBeChecked();

    await user.click(screen.getByText("Accept terms"));
    expect(checkbox).toBeChecked();

    await user.keyboard(" ");
    expect(checkbox).not.toBeChecked();
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("supports the controlled pattern", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <>
          <Checkbox
            aria-label="Email me"
            checked={checked}
            onCheckedChange={(v) => setChecked(v === true)}
          />
          <output>{checked ? "subscribed" : "not subscribed"}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole("checkbox"));
    expect(screen.getByText("subscribed")).toBeInTheDocument();
  });

  it("reports the indeterminate state as mixed", () => {
    render(<Checkbox aria-label="Select all" checked="indeterminate" />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute("aria-checked", "mixed");
    expect(checkbox).toHaveAttribute("data-state", "indeterminate");
  });

  it("marks invalid choices and can be disabled", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Consent" invalid disabled />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("submits its value with a form", () => {
    render(
      <form aria-label="Preferences">
        <Checkbox name="newsletter" value="yes" defaultChecked aria-label="Newsletter" />
      </form>,
    );
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(new FormData(form).get("newsletter")).toBe("yes");
  });
});
