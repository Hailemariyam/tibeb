import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useScrollSpy } from "./use-scroll-spy.js";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let callback: Callback = () => {};
const observe = vi.fn();
const disconnect = vi.fn();

beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(next: Callback) {
        callback = next;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  observe.mockClear();
  disconnect.mockClear();
});

function Spy({ ids }: { ids: string[] }) {
  const active = useScrollSpy(ids);
  return (
    <div>
      {ids.map((id) => (
        <h2 key={id} id={id}>
          {id}
        </h2>
      ))}
      <output>{active ?? "none"}</output>
    </div>
  );
}

function entry(id: string, isIntersecting: boolean): Partial<IntersectionObserverEntry> {
  return { target: document.getElementById(id)!, isIntersecting };
}

describe("useScrollSpy", () => {
  it("follows the first heading in the reading band and keeps it between headings", () => {
    render(<Spy ids={["intro", "data", "rights"]} />);
    expect(observe).toHaveBeenCalledTimes(3);
    expect(screen.getByRole("status")).toHaveTextContent("none");

    act(() => callback([entry("intro", true)]));
    expect(screen.getByRole("status")).toHaveTextContent("intro");

    act(() => callback([entry("data", true), entry("rights", true)]));
    expect(screen.getByRole("status")).toHaveTextContent("intro");

    act(() => callback([entry("intro", false)]));
    expect(screen.getByRole("status")).toHaveTextContent("data");

    // Nothing in the band: the last heading passed stays current.
    act(() => callback([entry("data", false), entry("rights", false)]));
    expect(screen.getByRole("status")).toHaveTextContent("data");
  });

  it("reconnects only when the ids change", () => {
    const { rerender, unmount } = render(<Spy ids={["a", "b"]} />);
    rerender(<Spy ids={["a", "b"]} />);
    expect(disconnect).not.toHaveBeenCalled();
    rerender(<Spy ids={["a", "c"]} />);
    expect(disconnect).toHaveBeenCalledTimes(1);
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(2);
  });
});
