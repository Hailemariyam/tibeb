import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState, type ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/field.js";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "./native-select.js";

function Regions(props: ComponentProps<typeof NativeSelect>) {
  return (
    <NativeSelect {...props}>
      <NativeSelectOption value="">Choose a region</NativeSelectOption>
      <NativeSelectOptGroup label="Chartered cities">
        <NativeSelectOption value="addis-ababa">Addis Ababa</NativeSelectOption>
        <NativeSelectOption value="dire-dawa">Dire Dawa</NativeSelectOption>
      </NativeSelectOptGroup>
      <NativeSelectOptGroup label="Regions">
        <NativeSelectOption value="sidama">Sidama</NativeSelectOption>
        <NativeSelectOption value="tigray">Tigray</NativeSelectOption>
      </NativeSelectOptGroup>
    </NativeSelect>
  );
}

describe("NativeSelect", () => {
  it("renders a native select with option groups, slots and a decorative chevron", () => {
    render(<Regions aria-label="Region" size="sm" className="w-48" selectClassName="font-mono" />);
    const select = screen.getByRole("combobox", { name: "Region" });
    expect(select.tagName).toBe("SELECT");
    expect(select).toHaveAttribute("data-slot", "native-select");
    expect(select).toHaveAttribute("data-size", "sm");
    expect(select).toHaveClass("h-control-sm", "appearance-none", "font-mono");
    const wrapper = select.parentElement as HTMLElement;
    expect(wrapper).toHaveAttribute("data-slot", "native-select-wrapper");
    expect(wrapper).toHaveClass("w-48");
    expect(wrapper).not.toHaveClass("w-full");
    const icon = wrapper.querySelector("[data-slot=native-select-icon]");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon).toHaveClass("pointer-events-none");
    expect(screen.getByRole("group", { name: "Regions" })).toHaveAttribute(
      "data-slot",
      "native-select-optgroup",
    );
  });

  it("changes its value uncontrolled and calls onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Regions aria-label="Region" defaultValue="" onChange={onChange} />);
    const select = screen.getByRole("combobox", { name: "Region" });
    await user.selectOptions(select, "Sidama");
    expect(select).toHaveValue("sidama");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("option", { name: "Sidama" })).toHaveProperty("selected", true);
  });

  it("follows a controlled value", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [region, setRegion] = useState("addis-ababa");
      return (
        <>
          <Regions
            aria-label="Region"
            value={region}
            onChange={(event) => setRegion(event.target.value)}
          />
          <output>{region}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.selectOptions(screen.getByRole("combobox"), "dire-dawa");
    expect(screen.getByRole("status")).toHaveTextContent("dire-dawa");
  });

  it("is wired to a surrounding Field and submits with a form", () => {
    render(
      <form aria-label="Delivery">
        <Field error="Choose where to deliver." required>
          <FieldLabel>Region</FieldLabel>
          <Regions name="region" defaultValue="" />
          <FieldDescription>We deliver to every region.</FieldDescription>
          <FieldError />
        </Field>
      </form>,
    );
    const select = screen.getByRole("combobox", { name: /Region/ });
    expect(select).toBeRequired();
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription(
      "We deliver to every region. Choose where to deliver.",
    );
    const form = screen.getByRole("form", { name: "Delivery" }) as HTMLFormElement;
    expect(new FormData(form).get("region")).toBe("");
  });

  it("can be disabled and marked invalid without a Field", () => {
    render(<Regions aria-label="Region" disabled invalid />);
    const select = screen.getByRole("combobox", { name: "Region" });
    expect(select).toBeDisabled();
    expect(select).toHaveAttribute("aria-invalid", "true");
  });
});
