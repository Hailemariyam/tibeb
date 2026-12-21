import { render, renderHook, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  formatShortcut,
  matchesShortcut,
  shortcutKeys,
  useKeyboardShortcut,
} from "./use-keyboard-shortcut.js";

function key(init: KeyboardEventInit) {
  return new KeyboardEvent("keydown", init);
}

describe("matchesShortcut", () => {
  it("maps mod to Meta on Apple and Ctrl elsewhere", () => {
    expect(matchesShortcut(key({ key: "k", metaKey: true }), "mod+k", true)).toBe(true);
    expect(matchesShortcut(key({ key: "k", ctrlKey: true }), "mod+k", true)).toBe(false);
    expect(matchesShortcut(key({ key: "k", ctrlKey: true }), "mod+k", false)).toBe(true);
    expect(matchesShortcut(key({ key: "K", ctrlKey: true, shiftKey: true }), "mod+k", false)).toBe(
      false,
    );
  });

  it("accepts symbols produced with Shift and named keys", () => {
    expect(matchesShortcut(key({ key: "?", shiftKey: true }), "?", false)).toBe(true);
    expect(matchesShortcut(key({ key: "Escape" }), "escape", false)).toBe(true);
    expect(matchesShortcut(key({ key: " " }), "space", false)).toBe(true);
    expect(matchesShortcut(key({ key: "/", altKey: true }), "/", false)).toBe(false);
  });
});

describe("formatShortcut", () => {
  it("formats for the platform", () => {
    expect(formatShortcut("mod+k", true)).toBe("⌘K");
    expect(formatShortcut("mod+k", false)).toBe("Ctrl+K");
    expect(formatShortcut("mod+shift+p", true)).toBe("⇧⌘P");
    expect(formatShortcut("alt+space", false)).toBe("Alt+Space");
  });
});

describe("shortcutKeys", () => {
  it("lists one key per keycap in platform order, each with a spoken name", () => {
    expect(shortcutKeys("mod+shift+p", true)).toEqual([
      { label: "⇧", name: "Shift" },
      { label: "⌘", name: "Command" },
      { label: "P", name: "P" },
    ]);
    expect(shortcutKeys("mod+shift+p", false)).toEqual([
      { label: "Ctrl", name: "Control" },
      { label: "Shift", name: "Shift" },
      { label: "P", name: "P" },
    ]);
    expect(shortcutKeys("ctrl+alt+delete", true).map((key) => key.name)).toEqual([
      "Control",
      "Option",
      "Delete",
    ]);
    expect(shortcutKeys("/", false)).toEqual([{ label: "/", name: "/" }]);
  });
});

describe("useKeyboardShortcut", () => {
  it("calls the latest handler for a modified shortcut, even in inputs", async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ handler }) => useKeyboardShortcut("ctrl+k", handler), {
      initialProps: { handler: first },
    });
    rerender({ handler: second });
    render(<input aria-label="Search" />);
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("{Control>}k{/Control}");
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });

  it("ignores plain keys while typing unless allowed", async () => {
    const user = userEvent.setup();
    const onSlash = vi.fn();
    renderHook(() => useKeyboardShortcut("/", onSlash));
    render(<input aria-label="Name" />);
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("/");
    expect(onSlash).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox")).toHaveValue("/");

    (document.activeElement as HTMLElement).blur();
    await user.keyboard("/");
    expect(onSlash).toHaveBeenCalledOnce();
  });

  it("does nothing when disabled or while an input method is composing", () => {
    const handler = vi.fn();
    const { rerender } = renderHook(
      ({ enabled }) => useKeyboardShortcut("ctrl+k", handler, { enabled }),
      {
        initialProps: { enabled: false },
      },
    );
    document.dispatchEvent(key({ key: "k", ctrlKey: true }));
    expect(handler).not.toHaveBeenCalled();

    rerender({ enabled: true });
    document.dispatchEvent(key({ key: "k", ctrlKey: true, isComposing: true }));
    expect(handler).not.toHaveBeenCalled();
    document.dispatchEvent(key({ key: "k", ctrlKey: true }));
    expect(handler).toHaveBeenCalledOnce();
  });
});
