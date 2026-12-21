import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Kbd, KbdGroup, KbdShortcut } from "./kbd.js";

function onApplePlatform() {
  vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Kbd", () => {
  it("renders native kbd elements with slots and merged classes", () => {
    render(
      <KbdGroup className="group-class">
        <Kbd className="mine">Ctrl</Kbd>
        <Kbd>B</Kbd>
      </KbdGroup>,
    );
    const key = screen.getByText("Ctrl");
    expect(key.tagName).toBe("KBD");
    expect(key).toHaveAttribute("data-slot", "kbd");
    expect(key).toHaveClass("mine", "bg-muted");
    expect(key.parentElement?.tagName).toBe("KBD");
    expect(key.parentElement).toHaveAttribute("data-slot", "kbd-group");
    expect(key.parentElement).toHaveClass("group-class");
  });
});

describe("KbdShortcut", () => {
  it("shows Ctrl outside Apple platforms and spells the keys out", () => {
    render(<KbdShortcut shortcut="mod+shift+p" data-testid="shortcut" />);
    const shortcut = screen.getByTestId("shortcut");
    expect(shortcut).toHaveAttribute("data-slot", "kbd-shortcut");
    expect(shortcut).toHaveTextContent("Control Shift P");
    expect(screen.getByText("Ctrl")).toHaveAttribute("aria-hidden", "true");
    expect(shortcut.querySelectorAll("[data-slot=kbd]")).toHaveLength(3);
  });

  it("shows Apple symbols with hidden glyphs and spoken names on Apple platforms", () => {
    onApplePlatform();
    render(<KbdShortcut shortcut="mod+k" data-testid="shortcut" />);
    expect(screen.getByText("⌘")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Command")).toHaveClass("sr-only");
    expect(screen.getByTestId("shortcut")).toHaveTextContent("⌘Command K");
  });

  it("renders the non-Apple form on the server unless the platform is given", () => {
    onApplePlatform();
    const html = renderToString(<KbdShortcut shortcut="mod+k" />);
    expect(html).toContain("Ctrl");
    expect(html).not.toContain("⌘");
    expect(renderToString(<KbdShortcut shortcut="mod+k" platform="apple" />)).toContain("⌘");
  });
});
