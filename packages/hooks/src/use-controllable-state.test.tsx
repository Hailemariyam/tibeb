import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useControllableState } from "./use-controllable-state.js";

describe("useControllableState", () => {
  it("manages its own state when uncontrolled", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));

    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("supports functional updates that chain within one event", () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 0 }));
    act(() => {
      result.current[1]((n) => n + 1);
      result.current[1]((n) => n + 1);
    });
    expect(result.current[0]).toBe(2);
  });

  it("only reports changes when controlled and follows the parent value", () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: "a", onChange }),
      { initialProps: { value: "x" } },
    );

    act(() => result.current[1]("y"));
    expect(onChange).toHaveBeenCalledWith("y");
    expect(result.current[0]).toBe("x");

    // The parent rejected "y"; asking for it again must still be reported.
    act(() => result.current[1]("y"));
    expect(onChange).toHaveBeenCalledTimes(2);

    rerender({ value: "y" });
    expect(result.current[0]).toBe("y");
  });

  it("does not report a change when the value is unchanged", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: "same", onChange }));
    act(() => result.current[1]("same"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps a stable setter identity", () => {
    const { result, rerender } = renderHook(() => useControllableState({ defaultValue: 0 }));
    const first = result.current[1];
    rerender();
    expect(result.current[1]).toBe(first);
  });
});
