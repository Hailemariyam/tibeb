import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { ScrollArea, ScrollBar } from "./scroll-area.js";

describe("ScrollArea", () => {
  it("puts a focusable, named region in the tab order", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <ScrollArea aria-label="Release notes" className="h-72 custom-root">
          <p>Version 0.3 adds an accordion.</p>
        </ScrollArea>
      </>,
    );
    const region = screen.getByRole("region", { name: "Release notes" });
    expect(region).toHaveAttribute("data-slot", "scroll-area-viewport");
    expect(region).toHaveTextContent("Version 0.3 adds an accordion.");
    expect(region.closest("[data-slot=scroll-area]")).toHaveClass("h-72", "custom-root");

    screen.getByRole("button", { name: "Before" }).focus();
    await user.tab();
    expect(region).toHaveFocus();
  });

  it("can be named by a visible heading, and stays a plain focusable box without a name", () => {
    const { rerender } = render(
      <>
        <h2 id="tags">Tags</h2>
        <ScrollArea aria-labelledby="tags">
          <p>coffee</p>
        </ScrollArea>
      </>,
    );
    expect(screen.getByRole("region", { name: "Tags" })).toHaveAttribute("tabindex", "0");

    rerender(
      <ScrollArea tabIndex={-1}>
        <p>coffee</p>
      </ScrollArea>,
    );
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    const viewport = screen.getByText("coffee").closest("[data-slot=scroll-area-viewport]");
    expect(viewport).toHaveAttribute("tabindex", "-1");
  });

  it("forwards viewport classes and ref, and renders the scrollbars its orientation needs", () => {
    const viewportRef = createRef<HTMLDivElement>();
    const { container, rerender } = render(
      <ScrollArea
        type="always"
        orientation="both"
        aria-label="Gallery"
        viewportClassName="custom-viewport"
        viewportRef={viewportRef}
      >
        <div>Artworks</div>
      </ScrollArea>,
    );
    const region = screen.getByRole("region", { name: "Gallery" });
    expect(viewportRef.current).toBe(region);
    expect(region).toHaveClass("custom-viewport", "focus-visible:outline-ring");
    const orientations = () =>
      [...container.querySelectorAll("[data-slot=scroll-area-scrollbar]")].map((bar) =>
        bar.getAttribute("data-orientation"),
      );
    expect(orientations()).toEqual(["vertical", "horizontal"]);

    rerender(
      <ScrollArea type="always" orientation="horizontal" aria-label="Gallery">
        <div>Artworks</div>
      </ScrollArea>,
    );
    expect(orientations()).toEqual(["horizontal"]);
  });

  it("accepts an extra ScrollBar as a child, shadcn style", () => {
    const { container } = render(
      <ScrollArea type="always" aria-label="Gallery">
        <div>Artworks</div>
        <ScrollBar orientation="horizontal" className="custom-bar" />
      </ScrollArea>,
    );
    const bars = container.querySelectorAll("[data-slot=scroll-area-scrollbar]");
    expect(bars).toHaveLength(2);
    expect(container.querySelector(".custom-bar")).toHaveAttribute(
      "data-orientation",
      "horizontal",
    );
  });
});
