import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/field.js";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "./input-group.js";

describe("InputGroup", () => {
  it("renders the parts with their slots, sizes and alignment", () => {
    render(
      <InputGroup size="lg" className="max-w-sm" data-testid="group">
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Website" />
        <InputGroupAddon align="inline-end" data-testid="suffix">
          <InputGroupText>.et</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    );
    const group = screen.getByTestId("group");
    expect(group).toHaveAttribute("data-slot", "input-group");
    expect(group).toHaveAttribute("data-size", "lg");
    expect(group).toHaveClass("max-w-sm", "w-full");
    expect(screen.getByTestId("suffix")).toHaveAttribute("data-align", "inline-end");
    expect(screen.getByText("https://")).toHaveAttribute("data-slot", "input-group-text");
    const input = screen.getByRole("textbox", { name: "Website" });
    expect(input).toHaveAttribute("data-slot", "input-group-control");
    expect(input).toHaveAttribute("type", "text");
  });

  it("focuses the control when an addon's empty area is clicked, but not from its buttons", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(
      <InputGroup>
        <InputGroupAddon data-testid="prefix">
          <InputGroupText>ETB</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={onCopy}>Copy</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    await user.click(screen.getByText("ETB"));
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveFocus();

    const copy = screen.getByRole("button", { name: "Copy" });
    await user.click(copy);
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(copy).toHaveFocus();
    expect(copy).toHaveAttribute("data-slot", "input-group-button");
    expect(copy).toHaveAttribute("type", "button");
  });

  it("is wired to a surrounding Field and marks invalid values", () => {
    render(
      <Field error="Enter a price above 0.">
        <FieldLabel>Price</FieldLabel>
        <InputGroup>
          <InputGroupInput inputMode="decimal" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>ETB</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Before VAT.</FieldDescription>
        <FieldError />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Price" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Before VAT. Enter a price above 0.");
  });

  it("types into a textarea with a block-end toolbar", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(
      <InputGroup>
        <InputGroupTextarea aria-label="Message" autoResize invalid={false} />
        <InputGroupAddon align="block-end">
          <InputGroupButton variant="primary" size="icon-sm" aria-label="Send" onClick={onSend}>
            →
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    const textarea = screen.getByRole("textbox", { name: "Message" });
    expect(textarea).toHaveAttribute("data-slot", "input-group-control");
    expect(textarea).not.toHaveAttribute("aria-invalid");
    expect(textarea).toHaveClass("field-sizing-content");
    await user.type(textarea, "Selam!");
    expect(textarea).toHaveValue("Selam!");

    await user.keyboard("{Tab}");
    expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("does not focus a disabled control from an addon", async () => {
    const user = userEvent.setup();
    render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>@</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Handle" disabled />
      </InputGroup>,
    );
    await user.click(screen.getByText("@"));
    expect(screen.getByRole("textbox", { name: "Handle" })).toBeDisabled();
    expect(document.body).toHaveFocus();
  });
});
