import { Field, FieldLabel } from "@tibeb-ui/ui";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker, ColorPickerPanel } from "./color-picker.js";
import { describeColor, hexToHsv, hsvToHex, normalizeHex } from "./color.js";

describe("color helpers", () => {
  it("normalizes hex input", () => {
    expect(normalizeHex("#1D5FD1")).toBe("#1d5fd1");
    expect(normalizeHex("15d")).toBe("#1155dd");
    expect(normalizeHex("#1d5fd1ff")).toBe("#1d5fd1");
    expect(normalizeHex("#1d5fd180")).toBe("#1d5fd180");
    expect(normalizeHex("blue")).toBeNull();
    expect(normalizeHex("#12345")).toBeNull();
  });

  it("converts between hex and HSV both ways", () => {
    for (const hex of ["#1d5fd1", "#00b894", "#f2a600", "#000000", "#ffffff", "#808080"]) {
      const hsv = hexToHsv(hex);
      expect(hsv).not.toBeNull();
      expect(hsvToHex(hsv!)).toBe(hex);
    }
    expect(hexToHsv("#ff0000")).toEqual({ h: 0, s: 100, v: 100, a: 1 });
    expect(hsvToHex({ h: 120, s: 100, v: 100, a: 0.5 })).toBe("#00ff0080");
  });

  it("describes colors in words", () => {
    expect(describeColor(hexToHsv("#1d5fd1")!)).toBe("vivid blue");
    expect(describeColor(hexToHsv("#0b3d2e")!)).toBe("dark green");
    expect(describeColor(hexToHsv("#f5f5f5")!)).toBe("white");
    expect(describeColor({ h: 30, s: 90, v: 95, a: 0.4 })).toBe("vivid orange, 40% opaque");
  });
});

describe("ColorPickerPanel", () => {
  it("moves saturation and brightness with the arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ColorPickerPanel defaultValue="#808080" onValueChange={onValueChange} />);
    const saturation = screen.getByRole("slider", { name: "Saturation" });
    expect(saturation).toHaveAttribute("aria-valuetext", "0%, gray");
    saturation.focus();
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(saturation).toHaveValue("10");
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("slider", { name: "Brightness" })).toHaveValue("51");
    // #808080 is 50.2% bright; one step up is 51.2%.
    expect(onValueChange).toHaveBeenLastCalledWith("#837575");
  });

  it("keeps the hue when the color becomes gray", () => {
    render(<ColorPickerPanel defaultValue="#1d5fd1" />);
    const hue = screen.getByRole("slider", { name: "Hue" });
    expect(hue).toHaveValue("218");
    fireEvent.change(screen.getByRole("slider", { name: "Saturation" }), {
      target: { value: "0" },
    });
    expect(hue).toHaveValue("218");
    expect(hue).toHaveAttribute("aria-valuetext", expect.stringMatching(/^218 degrees/));
  });

  it("accepts a typed hex value on Enter and rejects others", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ColorPickerPanel defaultValue="#1d5fd1" onValueChange={onValueChange} />);
    const hex = screen.getByRole("textbox", { name: "Hex" });
    expect(hex).toHaveValue("#1D5FD1");
    await user.clear(hex);
    await user.type(hex, "0a8a5c{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("#0a8a5c");
    await user.clear(hex);
    await user.type(hex, "green{Enter}");
    expect(hex).toHaveAttribute("aria-invalid", "true");
    expect(hex).toHaveAccessibleDescription("Enter a hex color like #1D5FD1.");
    await user.tab();
    expect(hex).toHaveValue("#0A8A5C");
  });

  it("offers an opacity slider with alpha", () => {
    const onValueChange = vi.fn();
    render(<ColorPickerPanel defaultValue="#1d5fd1" alpha onValueChange={onValueChange} />);
    fireEvent.change(screen.getByRole("slider", { name: "Opacity" }), {
      target: { value: "50" },
    });
    expect(onValueChange).toHaveBeenLastCalledWith("#1d5fd180");
  });

  it("picks a swatch, marking it pressed", async () => {
    const user = userEvent.setup();
    render(
      <ColorPickerPanel
        defaultValue="#1d5fd1"
        swatches={[{ value: "#0a8a5c", label: "Forest" }, "#f2a600"]}
      />,
    );
    const group = screen.getByRole("group", { name: "Suggested colors" });
    const forest = within(group).getByRole("button", { name: "Forest, #0A8A5C" });
    expect(forest).toHaveAttribute("aria-pressed", "false");
    await user.click(forest);
    expect(forest).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: /^vivid .*#F2A600$/ })).toBeInTheDocument();
  });
});

describe("ColorPicker", () => {
  it("shows the color in a Field and submits it", async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Brand">
        <Field>
          <FieldLabel>Brand color</FieldLabel>
          <ColorPicker name="brand" defaultValue="#1d5fd1" swatches={["#0a8a5c"]} />
        </Field>
      </form>,
    );
    const trigger = screen.getByRole("combobox", { name: "Brand color" });
    expect(trigger).toHaveTextContent("#1d5fd1, vivid blue");
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Brand color" });
    expect(within(dialog).getByRole("slider", { name: "Saturation" })).toHaveFocus();
    await user.click(within(dialog).getByRole("button", { name: /#0A8A5C$/ }));
    expect(trigger).toHaveTextContent("#0a8a5c");
    const form = screen.getByRole("form", { name: "Brand" }) as HTMLFormElement;
    expect(new FormData(form).get("brand")).toBe("#0a8a5c");
  });

  it("shows the placeholder without a color", () => {
    render(<ColorPicker aria-label="Accent" />);
    expect(screen.getByRole("combobox", { name: "Accent" })).toHaveTextContent("Pick a color");
  });
});
