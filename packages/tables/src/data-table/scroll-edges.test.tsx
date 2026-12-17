import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useScrollEdges } from "./scroll-edges.js";

function Box() {
  const [ref, edges] = useScrollEdges<HTMLDivElement>();
  return (
    <div ref={ref} data-testid="box" data-start={edges.start} data-end={edges.end}>
      <table />
    </div>
  );
}

let scrollLeft = 0;

beforeEach(() => {
  // jsdom has no layout: a 600px box over 1,000px of content.
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
  vi.spyOn(Element.prototype, "scrollLeft", "get").mockImplementation(() => scrollLeft);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private callback: () => void) {}
      observe() {
        this.callback();
      }
      disconnect() {}
    },
  );
});

afterEach(() => {
  scrollLeft = 0;
  vi.unstubAllGlobals();
});

describe("useScrollEdges", () => {
  it("marks the edges that hide content as the box scrolls", () => {
    render(<Box />);
    const box = screen.getByTestId("box");
    expect(box).toHaveAttribute("data-start", "false");
    expect(box).toHaveAttribute("data-end", "true");

    scrollLeft = 200;
    act(() => void fireEvent.scroll(box));
    expect(box).toHaveAttribute("data-start", "true");
    expect(box).toHaveAttribute("data-end", "true");

    scrollLeft = 400;
    act(() => void fireEvent.scroll(box));
    expect(box).toHaveAttribute("data-start", "true");
    expect(box).toHaveAttribute("data-end", "false");
  });

  it("measures from the start edge in right-to-left layouts", () => {
    render(<Box />);
    const box = screen.getByTestId("box");
    // RTL scrollLeft runs from 0 down to minus the hidden width.
    scrollLeft = -400;
    act(() => void fireEvent.scroll(box));
    expect(box).toHaveAttribute("data-start", "true");
    expect(box).toHaveAttribute("data-end", "false");
  });
});
