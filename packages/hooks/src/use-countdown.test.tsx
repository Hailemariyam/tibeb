import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown, useNow } from "./use-countdown.js";
import { useOnlineStatus } from "./use-online-status.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useCountdown", () => {
  it("counts down by the second and stops at zero", () => {
    const { result } = renderHook(() => useCountdown());
    expect(result.current).toMatchObject({ remaining: 0, active: false });

    act(() => result.current.start(3));
    expect(result.current).toMatchObject({ remaining: 3, active: true });
    act(() => void vi.advanceTimersByTime(1000));
    expect(result.current.remaining).toBe(2);
    act(() => void vi.advanceTimersByTime(2000));
    expect(result.current).toMatchObject({ remaining: 0, active: false });
    act(() => void vi.advanceTimersByTime(5000));
    expect(result.current.remaining).toBe(0);
  });

  it("starts from an initial value, restarts and stops", () => {
    const { result } = renderHook(() => useCountdown(30));
    act(() => void vi.advanceTimersByTime(10_000));
    expect(result.current.remaining).toBe(20);
    act(() => result.current.start(45));
    expect(result.current.remaining).toBe(45);
    act(() => result.current.stop());
    expect(result.current).toMatchObject({ remaining: 0, active: false });
  });
});

describe("useNow", () => {
  it("refreshes on the interval", () => {
    vi.setSystemTime(new Date("2026-12-15T09:00:00Z"));
    const { result } = renderHook(() => useNow(60_000));
    expect(result.current).toBe(Date.parse("2026-12-15T09:00:00Z"));
    act(() => void vi.advanceTimersByTime(60_000));
    expect(result.current).toBe(Date.parse("2026-12-15T09:01:00Z"));
  });
});

describe("useOnlineStatus", () => {
  it("follows the online and offline events", () => {
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current).toBe(true);

    onLine.mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event("offline")));
    expect(result.current).toBe(false);

    onLine.mockReturnValue(true);
    act(() => void window.dispatchEvent(new Event("online")));
    expect(result.current).toBe(true);
  });
});
