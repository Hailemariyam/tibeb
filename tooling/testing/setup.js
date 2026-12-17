import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach } from "vitest";

// findBy* and waitFor give up after 1 s by default. Under `pnpm check` every package's suite
// runs at once, and a lazily imported module (the editor, for example) can take longer to load.
configure({ asyncUtilTimeout: 5_000 });

afterEach(() => {
  cleanup();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
  document.documentElement.removeAttribute("data-theme");
  window.localStorage.clear();
});

// jsdom does not implement matchMedia. Provide an inert default that individual
// tests can replace with `vi.stubGlobal("matchMedia", ...)`.
if (typeof window.matchMedia !== "function") {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

// Browser APIs that Radix primitives use and jsdom lacks. They only need to exist; layout
// is not measured in jsdom.
if (typeof window.ResizeObserver !== "function") {
  class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, "ResizeObserver", {
    configurable: true,
    writable: true,
    value: ResizeObserver,
  });
}

if (typeof Element.prototype.scrollIntoView !== "function") {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}

// input-otp checks for password manager badges with elementFromPoint, which jsdom lacks.
if (typeof document.elementFromPoint !== "function") {
  document.elementFromPoint = function elementFromPoint() {
    return null;
  };
}
