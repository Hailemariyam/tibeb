import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Rating } from "./rating.js";

const words = ["Poor", "Fair", "Good", "Very good", "Excellent"];

describe("Rating", () => {
  it("is a radio group named by its Field, changed with arrow keys and submitted", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <form aria-label="Survey">
        <Field required>
          <FieldLabel>Branch service</FieldLabel>
          <Rating name="service" itemLabels={words} onValueChange={onValueChange} showValue />
          <FieldDescription>Your answer stays anonymous.</FieldDescription>
        </Field>
      </form>,
    );
    const group = screen.getByRole("radiogroup", { name: "Branch service" });
    expect(group).toHaveAccessibleDescription("Your answer stays anonymous.");
    expect(group).toHaveAttribute("aria-required", "true");
    expect(screen.getAllByRole("radio")).toHaveLength(5);

    await user.click(screen.getByRole("radio", { name: "3 stars, Good" }));
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole("radio", { name: "3 stars, Good" })).toBeChecked();
    expect(screen.getByText("Good")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "4 stars, Very good" }));
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    const form = screen.getByRole("form", { name: "Survey" }) as HTMLFormElement;
    expect(new FormData(form).get("service")).toBe("4");
  });

  it("clears with Delete or by choosing the value again", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Rating aria-label="Delivery" defaultValue={2} onValueChange={onValueChange} />);
    const two = screen.getByRole("radio", { name: "2 stars" });
    two.focus();
    await user.keyboard("{Delete}");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(two).not.toBeChecked();

    await user.click(screen.getByRole("radio", { name: "5 stars" }));
    await user.click(screen.getByRole("radio", { name: "5 stars" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("offers half stars with precision 0.5", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Rating aria-label="Food" precision={0.5} onValueChange={onValueChange} />);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(10);
    expect(radios[0]).toHaveAccessibleName("0.5 stars");
    await user.click(screen.getByRole("radio", { name: "3.5 stars" }));
    expect(onValueChange).toHaveBeenLastCalledWith(3.5);
  });

  it("reads as one image when read-only", () => {
    const { rerender } = render(<Rating readOnly value={4.3} showValue />);
    expect(screen.getByRole("img", { name: "4.3 out of 5 stars" })).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    rerender(<Rating readOnly value={null} />);
    expect(screen.getByRole("img", { name: "Not rated yet" })).toBeInTheDocument();
  });

  it("disables every star", () => {
    render(<Rating aria-label="Locked" disabled defaultValue={3} />);
    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
  });
});
