import { SoundProvider } from "@tibeb-ui/sound";
import { Field, FieldLabel } from "@tibeb-ui/ui";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { ComboboxOption } from "../combobox/combobox.js";
import { MultiSelect } from "./multi-select.js";

const regions: ComboboxOption[] = [
  { value: "addis-ababa", label: "Addis Ababa" },
  { value: "amhara", label: "Amhara" },
  { value: "oromia", label: "Oromia" },
  { value: "sidama", label: "Sidama" },
  { value: "tigray", label: "Tigray" },
];

describe("MultiSelect", () => {
  it("toggles options, keeps the list open and reads the choice as one value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field>
        <FieldLabel>Delivery regions</FieldLabel>
        <MultiSelect options={regions} onValueChange={onValueChange} locale="en-US" />
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: "Delivery regions" });
    expect(trigger).toHaveTextContent("Select options");
    await user.click(trigger);

    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    await user.click(screen.getByRole("option", { name: "Oromia" }));
    await user.click(screen.getByRole("option", { name: "Amhara" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["oromia", "amhara"]);
    expect(screen.getByRole("option", { name: "Oromia" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("option", { name: "Sidama" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: "Oromia" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["amhara"]);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveTextContent("Amhara");
  });

  it("shows chips up to maxChips and joins every label for screen readers", () => {
    render(
      <MultiSelect
        aria-label="Delivery regions"
        options={regions}
        defaultValue={["tigray", "addis-ababa", "sidama"]}
        maxChips={2}
        locale="en-US"
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Delivery regions" });
    expect(trigger).toHaveTextContent("Tigray, Addis Ababa, and Sidama");
    const chips = trigger.querySelectorAll("[data-slot=badge]");
    expect([...chips].map((chip) => chip.textContent)).toEqual([
      "Tigray",
      "Addis Ababa",
      "+1 more",
    ]);
    expect(chips[0]?.parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("disables the rest once maxSelected is reached", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect
        aria-label="Delivery regions"
        options={regions}
        defaultValue={["amhara"]}
        maxSelected={2}
      />,
    );
    await user.click(screen.getByRole("combobox", { name: "Delivery regions" }));
    await user.click(screen.getByRole("option", { name: "Sidama" }));
    expect(screen.getByRole("option", { name: "Tigray" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "Amhara" })).toHaveAttribute(
      "aria-disabled",
      "false",
    );
    expect(screen.getByText("You can choose up to 2.")).toBeInTheDocument();
  });

  it("counts the choices in the footer, with a translatable label", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect
        aria-label="Delivery regions"
        options={regions}
        defaultValue={["amhara"]}
        maxSelected={3}
        labels={{ selected: (count, max) => `${count}/${max} ተመርጧል` }}
      />,
    );
    await user.click(screen.getByRole("combobox", { name: "Delivery regions" }));
    expect(screen.getByText("1/3 ተመርጧል")).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "Sidama" }));
    expect(screen.getByText("2/3 ተመርጧል")).toHaveAttribute("aria-live", "polite");
  });

  it("clears everything and keeps focus in the list", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState(["amhara", "oromia"]);
      return (
        <form aria-label="Filters">
          <MultiSelect
            aria-label="Delivery regions"
            name="regions"
            options={regions}
            value={value}
            onValueChange={setValue}
          />
        </form>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole("form", { name: "Filters" })).toHaveFormValues({
      regions: ["amhara", "oromia"],
    });
    await user.click(screen.getByRole("combobox", { name: "Delivery regions" }));
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.queryByRole("button", { name: "Clear all" })).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search…")).toHaveFocus();
    expect(screen.getByRole("form", { name: "Filters" })).toHaveFormValues({});
  });

  it("plays toggle sounds for choosing and removing", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <MultiSelect aria-label="Delivery regions" options={regions} />
      </SoundProvider>,
    );
    await user.click(screen.getByRole("combobox", { name: "Delivery regions" }));
    await user.click(screen.getByRole("option", { name: "Sidama" }));
    await user.click(screen.getByRole("option", { name: "Sidama" }));
    expect(engine.play.mock.calls).toEqual([["open"], ["toggleOn"], ["toggleOff"]]);
  });
});
