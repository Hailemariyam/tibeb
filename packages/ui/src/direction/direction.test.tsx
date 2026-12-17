import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Slider } from "../slider/slider.js";
import { DirectionProvider, DirectionScope, useDirection } from "./direction.js";

function ShowDirection() {
  return <output aria-label="direction">{useDirection()}</output>;
}

describe("DirectionProvider", () => {
  it("sets dir on <html>, shares the direction and restores the previous value", () => {
    document.documentElement.setAttribute("dir", "ltr");
    const { rerender, unmount } = render(
      <DirectionProvider dir="rtl">
        <ShowDirection />
      </DirectionProvider>,
    );
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(screen.getByLabelText("direction")).toHaveTextContent("rtl");

    rerender(
      <DirectionProvider dir="rtl" applyToDocument={false}>
        <ShowDirection />
      </DirectionProvider>,
    );
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
    unmount();
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
    document.documentElement.removeAttribute("dir");
  });

  it("defaults to left-to-right outside a provider", () => {
    render(<ShowDirection />);
    expect(screen.getByLabelText("direction")).toHaveTextContent("ltr");
  });

  it("reverses horizontal arrow keys for Radix-based controls", async () => {
    const user = userEvent.setup();
    render(
      <DirectionProvider dir="rtl">
        <Slider aria-label="Discount" defaultValue={[50]} step={5} />
      </DirectionProvider>,
    );
    const thumb = screen.getByRole("slider", { name: "Discount" });
    await user.tab();
    // In right-to-left layouts the slider starts on the right, so ArrowLeft increases.
    await user.keyboard("{ArrowLeft}");
    expect(thumb).toHaveAttribute("aria-valuenow", "55");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "45");
  });
});

describe("DirectionScope", () => {
  it("gives a region its own direction without touching <html>", () => {
    render(
      <DirectionScope dir="rtl" data-testid="scope" lang="ar">
        <ShowDirection />
      </DirectionScope>,
    );
    expect(screen.getByTestId("scope")).toHaveAttribute("dir", "rtl");
    expect(screen.getByLabelText("direction")).toHaveTextContent("rtl");
    expect(document.documentElement).not.toHaveAttribute("dir");
  });
});
