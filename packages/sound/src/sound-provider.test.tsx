import { act, render, renderHook, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SoundEngine } from "./engine.js";
import { SoundProvider, useSound, type SoundProviderProps } from "./sound-provider.js";

function mockEngine() {
  return {
    play: vi.fn(),
    setVolume: vi.fn(),
    setSounds: vi.fn(),
    supported: true,
  } satisfies SoundEngine;
}

function wrapper(props: Omit<SoundProviderProps, "children">) {
  return ({ children }: { children: ReactNode }) => (
    <SoundProvider {...props}>{children}</SoundProvider>
  );
}

afterEach(() => window.localStorage.clear());

describe("useSound", () => {
  it("is silent and unavailable outside a provider", () => {
    const { result } = renderHook(() => useSound());
    expect(result.current.available).toBe(false);
    expect(result.current.enabled).toBe(false);
    expect(() => result.current.play("success")).not.toThrow();
  });

  it("plays through the engine when enabled", () => {
    const engine = mockEngine();
    const { result } = renderHook(() => useSound(), { wrapper: wrapper({ engine }) });
    expect(result.current.enabled).toBe(true);
    result.current.play("success");
    expect(engine.play).toHaveBeenCalledWith("success");
  });

  it("stays quiet when muted, but still plays an explicit preview", () => {
    const engine = mockEngine();
    const { result } = renderHook(() => useSound(), { wrapper: wrapper({ engine }) });
    act(() => result.current.setEnabled(false));
    result.current.play("success");
    expect(engine.play).not.toHaveBeenCalled();
    result.current.preview("success");
    expect(engine.play).toHaveBeenCalledWith("success");
  });

  it("can turn off interaction sounds while keeping feedback sounds", () => {
    const engine = mockEngine();
    const { result } = renderHook(() => useSound(), {
      wrapper: wrapper({ engine, interactions: false }),
    });
    result.current.play("tap");
    result.current.play("toggleOn");
    result.current.play("error");
    expect(engine.play.mock.calls).toEqual([["error"]]);
  });

  it("remembers the user's choice across providers", () => {
    const first = renderHook(() => useSound(), { wrapper: wrapper({ engine: mockEngine() }) });
    act(() => first.result.current.setEnabled(false));
    expect(window.localStorage.getItem("tibeb-sound")).toBe("off");
    first.unmount();

    const second = renderHook(() => useSound(), { wrapper: wrapper({ engine: mockEngine() }) });
    expect(second.result.current.enabled).toBe(false);
  });

  it("does not save when storageKey is null, and respects defaultEnabled", () => {
    const { result } = renderHook(() => useSound(), {
      wrapper: wrapper({ engine: mockEngine(), storageKey: null, defaultEnabled: false }),
    });
    expect(result.current.enabled).toBe(false);
    act(() => result.current.setEnabled(true));
    expect(result.current.enabled).toBe(true);
    expect(window.localStorage.getItem("tibeb-sound")).toBeNull();
  });

  it("can be controlled", async () => {
    const user = userEvent.setup();
    const onEnabledChange = vi.fn();
    function Toggle() {
      const { enabled, setEnabled } = useSound();
      return (
        <button type="button" onClick={() => setEnabled(!enabled)}>
          {enabled ? "Sound on" : "Sound off"}
        </button>
      );
    }
    render(
      <SoundProvider engine={mockEngine()} enabled={false} onEnabledChange={onEnabledChange}>
        <Toggle />
      </SoundProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Sound off" }));
    expect(onEnabledChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Sound off" })).toBeInTheDocument();
  });

  it("passes volume and sound changes to the engine", () => {
    const engine = mockEngine();
    const sounds = { tap: "/tap.mp3" };
    renderHook(() => useSound(), { wrapper: wrapper({ engine, volume: 0.2, sounds }) });
    expect(engine.setVolume).toHaveBeenCalledWith(0.2);
    expect(engine.setSounds).toHaveBeenCalledWith(sounds);
  });
});
