import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable.js";

/**
 * jsdom does not lay anything out, so give the group, its panels and the handle the positions
 * a 1000px-wide row would have. `start` is the panel that is on the left of the screen.
 */
function mockRowLayout(start = "a", end = "b") {
  const boxes: Record<string, { left: number; width: number }> = {
    [start]: { left: 0, width: 300 },
    [end]: { left: 301, width: 699 },
  };
  const box = (element: HTMLElement) => {
    if (element.hasAttribute("data-group")) return { left: 0, width: 1000 };
    if (element.getAttribute("role") === "separator") return { left: 300, width: 1 };
    return boxes[element.id] ?? { left: 0, width: 0 };
  };
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    const { left, width } = box(this);
    return DOMRect.fromRect({ x: left, y: 0, width, height: 400 });
  });
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return box(this).left;
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return box(this).width;
  });
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(400);
}

function Panes(props: { autoSaveId?: string; storage?: Storage }) {
  return (
    <ResizablePanelGroup className="h-96 rounded-lg" defaultLayout={{ a: 30, b: 70 }} {...props}>
      <ResizablePanel id="a" minSize="10%">
        Folders
      </ResizablePanel>
      <ResizableHandle aria-label="Resize folders" />
      <ResizablePanel id="b">Messages</ResizablePanel>
    </ResizablePanelGroup>
  );
}

describe("Resizable", () => {
  it("renders a focusable separator that names and resizes the panel before it", async () => {
    const user = userEvent.setup();
    mockRowLayout();
    const { container } = render(<Panes />);
    const group = container.firstElementChild as HTMLElement;
    expect(group).toHaveAttribute("data-slot", "resizable-panel-group");
    expect(group).toHaveClass("h-96", "rounded-lg", "w-full");
    expect(group).not.toHaveClass("h-full");
    // The library's inline 100% height would beat the h-96 class.
    expect(group.style.height).toBe("");
    expect(container.querySelectorAll("[data-slot=resizable-panel]")).toHaveLength(2);

    const handle = screen.getByRole("separator", { name: "Resize folders" });
    expect(handle).toHaveAttribute("data-slot", "resizable-handle");
    expect(handle).toHaveAttribute("aria-orientation", "vertical");
    expect(handle).toHaveAttribute("aria-controls", "a");
    expect(handle).toHaveAttribute("aria-valuenow", "30");

    await user.tab();
    expect(handle).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(handle).toHaveAttribute("aria-valuenow", "35");
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(handle).toHaveAttribute("aria-valuenow", "25");
    await user.keyboard("{Home}");
    expect(handle).toHaveAttribute("aria-valuenow", "10");
  });

  it("stacks panels vertically, also with the direction alias, and shows a grip", () => {
    const { container, rerender } = render(
      <ResizablePanelGroup orientation="vertical">
        <ResizablePanel id="editor">Editor</ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize terminal" />
        <ResizablePanel id="terminal">Terminal</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = screen.getByRole("separator", { name: "Resize terminal" });
    expect(container.firstElementChild).toHaveAttribute("data-orientation", "vertical");
    expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    const grip = handle.querySelector("[data-slot=resizable-handle-grip]");
    expect(grip?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(grip?.querySelector("svg")).toHaveClass("lucide-grip-horizontal");

    rerender(
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel id="editor">Editor</ResizablePanel>
        <ResizableHandle aria-label="Resize terminal" />
        <ResizablePanel id="terminal">Terminal</ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-orientation", "vertical");
  });

  it("restores a saved layout with autoSaveId and saves the new one after a resize", async () => {
    const user = userEvent.setup();
    mockRowLayout();
    const saved: Record<string, string> = {
      "react-resizable-panels:mail": JSON.stringify({ a: 40, b: 60 }),
    };
    const storage = {
      getItem: vi.fn((key: string) => saved[key] ?? null),
      setItem: vi.fn((key: string, value: string) => {
        saved[key] = value;
      }),
    } as unknown as Storage;
    render(<Panes autoSaveId="mail" storage={storage} />);
    const handle = screen.getByRole("separator", { name: "Resize folders" });
    expect(handle).toHaveAttribute("aria-valuenow", "40");

    handle.focus();
    await user.keyboard("{ArrowRight}");
    expect(JSON.parse(saved["react-resizable-panels:mail"]!)).toEqual({ a: 45, b: 55 });
  });

  it("points aria-controls at the panel it measures when the row runs right to left", () => {
    // In a right-to-left row the first panel in the source is on the right of the screen.
    mockRowLayout("b", "a");
    render(
      <div dir="rtl">
        <Panes />
      </div>,
    );
    expect(screen.getByRole("separator", { name: "Resize folders" })).toHaveAttribute(
      "aria-controls",
      "b",
    );
  });
});
