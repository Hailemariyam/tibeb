import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useDisclosure } from "./use-disclosure.js";

describe("useDisclosure", () => {
  it("opens, closes and toggles", () => {
    const onOpenChange = vi.fn();
    const { result } = renderHook(() => useDisclosure({ onOpenChange }));

    expect(result.current.open).toBe(false);
    act(() => result.current.onOpen());
    expect(result.current.open).toBe(true);
    act(() => result.current.onToggle());
    expect(result.current.open).toBe(false);
    act(() => result.current.setOpen(true));
    act(() => result.current.onClose());
    expect(result.current.open).toBe(false);
    expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false, true, false]);
  });

  it("respects defaultOpen and controlled open", () => {
    expect(renderHook(() => useDisclosure({ defaultOpen: true })).result.current.open).toBe(true);

    const { result } = renderHook(() => useDisclosure({ open: false }));
    act(() => result.current.onOpen());
    expect(result.current.open).toBe(false);
  });
});
