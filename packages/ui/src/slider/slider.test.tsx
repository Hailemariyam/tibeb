import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "./slider.js";

describe("Slider", () => {
  it("labels its thumb and changes value with the keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Slider aria-label="Volume" defaultValue={[40]} step={10} onValueChange={onValueChange} />,
    );
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("aria-valuenow", "40");
    expect(thumb).toHaveAttribute("aria-valuemin", "0");
    expect(thumb).toHaveAttribute("aria-valuemax", "100");

    await user.tab();
    expect(thumb).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    await user.keyboard("{End}");
    expect(thumb).toHaveAttribute("aria-valuenow", "100");
    expect(onValueChange).toHaveBeenLastCalledWith([100]);
  });

  it("renders one labelled thumb per value for ranges", () => {
    render(
      <Slider
        defaultValue={[500, 2500]}
        min={0}
        max={5000}
        thumbLabels={["Minimum price", "Maximum price"]}
      />,
    );
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toHaveAccessibleName("Minimum price");
    expect(thumbs[1]).toHaveAccessibleName("Maximum price");
    expect(thumbs[1]).toHaveAttribute("aria-valuenow", "2500");
  });

  it("applies aria-labelledby to a single thumb", () => {
    render(
      <>
        <span id="brightness">Brightness</span>
        <Slider aria-labelledby="brightness" defaultValue={[70]} />
      </>,
    );
    expect(screen.getByRole("slider", { name: "Brightness" })).toBeInTheDocument();
  });

  it("does not respond when disabled", async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Locked" defaultValue={[20]} disabled />);
    const thumb = screen.getByRole("slider");
    await user.click(thumb);
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "20");
  });

  it("describes each thumb's value with getValueText as it changes", async () => {
    const user = userEvent.setup();
    render(
      <Slider
        defaultValue={[1000, 4000]}
        max={5000}
        step={500}
        thumbLabels={["Minimum price", "Maximum price"]}
        getValueText={(value) => `ETB ${value.toLocaleString("en")}`}
      />,
    );
    const [low, high] = screen.getAllByRole("slider");
    expect(low).toHaveAttribute("aria-valuetext", "ETB 1,000");
    expect(high).toHaveAttribute("aria-valuetext", "ETB 4,000");
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(low).toHaveAttribute("aria-valuetext", "ETB 1,500");
  });
});
