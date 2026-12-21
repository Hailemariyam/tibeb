import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "../checkbox/checkbox.js";
import { Input } from "../input/input.js";
import { RadioGroup, RadioGroupItem } from "../radio-group/radio-group.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select/select.js";
import { Slider } from "../slider/slider.js";
import { Switch } from "../switch/switch.js";
import { Textarea } from "../textarea/textarea.js";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./field.js";

describe("Field", () => {
  it("wires label, description and error to an Input", () => {
    render(
      <Field error="Enter an email like name@company.example" required>
        <FieldLabel>Work email</FieldLabel>
        <Input type="email" />
        <FieldDescription>We send invoices here.</FieldDescription>
        <FieldError />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Work email" });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "We send invoices here. Enter an email like name@company.example",
    );
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("only references messages that are rendered", () => {
    const { rerender } = render(
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <Textarea />
        <FieldError />
      </Field>,
    );
    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textarea).not.toHaveAttribute("aria-describedby");
    expect(textarea).not.toHaveAttribute("aria-invalid");
    expect(document.querySelector("[data-slot=field-error]")).toBeNull();

    rerender(
      <Field error="Keep notes under 500 characters">
        <FieldLabel>Notes</FieldLabel>
        <Textarea />
        <FieldError />
      </Field>,
    );
    expect(textarea).toHaveAccessibleDescription("Keep notes under 500 characters");
  });

  it("uses a custom control id and lets explicit props win", () => {
    render(
      <Field controlId="custom-id" disabled error="Required">
        <FieldLabel>Code</FieldLabel>
        <Input disabled={false} aria-describedby="external" />
        <FieldError />
        <p id="external">Six digits</p>
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Code" });
    expect(input).toHaveAttribute("id", "custom-id");
    expect(input).toBeEnabled();
    expect(input).toHaveAccessibleDescription("Six digits Required");
  });

  it("disables the control and keeps typing working otherwise", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Field disabled>
        <FieldLabel>City</FieldLabel>
        <Input />
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "City" })).toBeDisabled();
    rerender(
      <Field>
        <FieldLabel>City</FieldLabel>
        <Input />
      </Field>,
    );
    await user.type(screen.getByRole("textbox", { name: "City" }), "Hawassa");
    expect(screen.getByRole("textbox")).toHaveValue("Hawassa");
  });

  it("works with checkboxes and switches in horizontal layout", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Field orientation="horizontal" data-testid="terms">
          <Checkbox />
          <FieldLabel>Accept the merchant agreement</FieldLabel>
        </Field>
        <Field orientation="horizontal" error="Turn on two-factor authentication">
          <Switch />
          <FieldLabel>Two-factor authentication</FieldLabel>
          <FieldError />
        </Field>
      </>,
    );
    expect(screen.getByTestId("terms")).toHaveClass("grid-cols-[auto_1fr]");
    await user.click(screen.getByText("Accept the merchant agreement"));
    expect(screen.getByRole("checkbox", { name: "Accept the merchant agreement" })).toBeChecked();
    const toggle = screen.getByRole("switch", { name: "Two-factor authentication" });
    expect(toggle).toHaveAttribute("aria-invalid", "true");
    expect(toggle).toHaveAccessibleDescription("Turn on two-factor authentication");
  });

  it("names radio groups and sliders through the label id", () => {
    render(
      <>
        <Field>
          <FieldLabel>Delivery speed</FieldLabel>
          <RadioGroup defaultValue="standard">
            <RadioGroupItem value="standard" aria-label="Standard" />
          </RadioGroup>
        </Field>
        <Field>
          <FieldLabel>Discount</FieldLabel>
          <Slider defaultValue={[10]} />
          <FieldDescription>Applied before tax.</FieldDescription>
        </Field>
      </>,
    );
    expect(screen.getByRole("radiogroup", { name: "Delivery speed" })).toBeInTheDocument();
    const thumb = screen.getByRole("slider", { name: "Discount" });
    expect(thumb).toHaveAccessibleDescription("Applied before tax.");
  });

  it("marks a required select trigger with aria-required", () => {
    render(
      <Field required error="Choose a warehouse">
        <FieldLabel>Warehouse</FieldLabel>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bole">Bole</SelectItem>
          </SelectContent>
        </Select>
        <FieldError />
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: "Warehouse" });
    expect(trigger).toHaveAttribute("aria-required", "true");
    expect(trigger).not.toHaveAttribute("required");
    expect(trigger).toHaveAccessibleDescription("Choose a warehouse");
  });

  it("wires custom controls with FieldControl", () => {
    function Rating(props: { id?: string; "aria-describedby"?: string }) {
      return <div role="slider" aria-valuenow={3} tabIndex={0} {...props} />;
    }
    render(
      <Field>
        <FieldLabel>Rating</FieldLabel>
        <FieldControl>
          <Rating />
        </FieldControl>
        <FieldDescription>From 1 to 5 stars.</FieldDescription>
      </Field>,
    );
    const control = screen.getByRole("slider");
    expect(control).toHaveAttribute("id", screen.getByText("Rating").getAttribute("for"));
    expect(control).toHaveAccessibleDescription("From 1 to 5 stars.");
  });

  it("updates when the error changes", async () => {
    const user = userEvent.setup();
    function Live() {
      const [value, setValue] = useState("");
      return (
        <Field error={value.length > 0 && value.length < 3 ? "Use at least 3 characters" : null}>
          <FieldLabel>Name</FieldLabel>
          <Input value={value} onChange={(event) => setValue(event.target.value)} />
          <FieldError />
        </Field>
      );
    }
    render(<Live />);
    const input = screen.getByRole("textbox", { name: "Name" });
    await user.type(input, "Ab");
    expect(input).toHaveAttribute("aria-invalid", "true");
    await user.type(input, "e");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByText("Use at least 3 characters")).not.toBeInTheDocument();
  });

  it("groups fields under a legend and disables them together", () => {
    render(
      <FieldSet disabled aria-describedby="hint">
        <FieldLegend>Delivery address</FieldLegend>
        <FieldDescription id="hint">Inside Addis Ababa only.</FieldDescription>
        <FieldGroup className="extra">
          <Field>
            <FieldLabel>Street</FieldLabel>
            <Input />
          </Field>
          <Field>
            <FieldLabel>Woreda</FieldLabel>
            <Input />
          </Field>
        </FieldGroup>
      </FieldSet>,
    );
    const group = screen.getByRole("group", { name: "Delivery address" });
    expect(group).toHaveAccessibleDescription("Inside Addis Ababa only.");
    expect(group).toHaveAttribute("data-slot", "field-set");
    expect(screen.getByRole("textbox", { name: "Street" })).toBeDisabled();
    expect(screen.getByRole("textbox", { name: "Woreda" })).toBeDisabled();
    expect(screen.getByText("Delivery address")).toHaveAttribute("data-variant", "legend");
    const fields = screen
      .getByRole("textbox", { name: "Street" })
      .closest("[data-slot=field-group]");
    expect(fields).toHaveClass("extra", "@container/field-group");
  });
});
