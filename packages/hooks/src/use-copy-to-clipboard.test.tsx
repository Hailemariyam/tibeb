import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCopyToClipboard } from "./use-copy-to-clipboard.js";

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
}

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "clipboard");
});

describe("useCopyToClipboard", () => {
  it("copies text and resets the copied flag after the timeout", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    const { result } = renderHook(() => useCopyToClipboard({ resetAfter: 1000 }));

    await act(async () => {
      expect(await result.current.copy("hello")).toBe(true);
    });
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(result.current.copied).toBe(true);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.copied).toBe(false);
  });

  it("exposes the error when copying fails", async () => {
    stubClipboard(() => Promise.reject(new Error("denied")));
    const { result } = renderHook(() => useCopyToClipboard());

    await act(async () => {
      expect(await result.current.copy("x")).toBe(false);
    });
    expect(result.current.copied).toBe(false);
    expect(result.current.error?.message).toBe("denied");
  });
});
