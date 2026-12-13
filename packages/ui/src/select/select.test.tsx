import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Label } from "../label/label.js";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./select.js";

function RegionSelect(props: {
  onValueChange?: (value: string) => void;
  defaultValue?: string;
  invalid?: boolean;
}) {
  const { invalid, ...rootProps } = props;
  return (
    <>
      <Label htmlFor="region">Region</Label>
      <Select name="region" {...rootProps}>
        <SelectTrigger id="region" invalid={invalid}>
          <SelectValue placeholder="Choose a region" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Ethiopia</SelectLabel>
            <SelectItem value="addis-ababa">Addis Ababa</SelectItem>
            <SelectItem value="amhara">Amhara</SelectItem>
            <SelectItem value="oromia" disabled>
              Oromia
            </SelectItem>
            <SelectItem value="sidama">Sidama</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </>
  );
}

describe("Select", () => {
  it("shows the placeholder and is named by its label", () => {
    render(<RegionSelect />);
    const trigger = screen.getByRole("combobox", { name: "Region" });
    expect(trigger).toHaveTextContent("Choose a region");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("data-placeholder");
  });

  it("opens with the keyboard and selects an option", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RegionSelect onValueChange={onValueChange} />);

    await user.tab();
    await user.keyboard("{Enter}");
    const listbox = await screen.findByRole("listbox");
    expect(listbox).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Oromia" })).toHaveAttribute("aria-disabled", "true");

    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("amhara");
    const trigger = screen.getByRole("combobox", { name: "Region" });
    expect(trigger).toHaveTextContent("Amhara");
    expect(trigger).toHaveFocus();
  });

  it("skips disabled options", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RegionSelect defaultValue="amhara" onValueChange={onValueChange} />);
    await user.tab();
    await user.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("sidama");
  });

  it("marks the trigger invalid", () => {
    render(<RegionSelect invalid />);
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");
  });

  it("submits the selected value with a form", () => {
    render(
      <form aria-label="Address">
        <RegionSelect defaultValue="sidama" />
      </form>,
    );
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(new FormData(form).get("region")).toBe("sidama");
  });
});
