import { afterEach, describe, expect, it, vi } from "vitest";
import { createTheme } from "./create-theme.js";
import { getThemeScript, isThemeMode } from "./script.js";

function run(script: string) {
  // Executing the generated script is the point of these tests.
  new Function(script)();
}

function stubPrefersDark(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches, media: query }));
}

afterEach(() => {
  document.documentElement.className = "";
  document.documentElement.removeAttribute("data-mode");
  localStorage.clear();
});

const withModes = createTheme({
  customModes: {
    sepia: { base: "light", colors: { background: "#F5EEDC" } },
    midnight: { base: "dark", colors: { background: "#000000" } },
  },
});

describe("getThemeScript", () => {
  it("applies the stored mode before React loads", () => {
    stubPrefersDark(false);
    localStorage.setItem("tibeb-theme-mode", "dark");
    run(getThemeScript());
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("falls back to the default mode and resolves system preference", () => {
    stubPrefersDark(true);
    run(getThemeScript({ defaultMode: "system" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    stubPrefersDark(true);
    run(getThemeScript({ defaultMode: "light" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("ignores invalid stored values", () => {
    stubPrefersDark(false);
    localStorage.setItem("tibeb-theme-mode", "purple");
    run(getThemeScript({ defaultMode: "dark" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("applies a stored custom mode with its base color scheme", () => {
    stubPrefersDark(false);
    localStorage.setItem("tibeb-theme-mode", "midnight");
    run(getThemeScript({ theme: withModes }));
    const root = document.documentElement;
    expect(root.classList.contains("dark")).toBe(true);
    expect(root.style.colorScheme).toBe("dark");
    expect(root.dataset.mode).toBe("midnight");
  });

  it("ignores custom modes the theme does not define and inherited names", () => {
    stubPrefersDark(false);
    localStorage.setItem("tibeb-theme-mode", "midnight");
    run(getThemeScript({ defaultMode: "light" }));
    expect(document.documentElement.dataset.mode).toBe("light");
    localStorage.setItem("tibeb-theme-mode", "constructor");
    run(getThemeScript({ theme: withModes, defaultMode: "sepia" }));
    expect(document.documentElement.dataset.mode).toBe("sepia");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("validates modes, custom names included", () => {
    expect(isThemeMode("sepia")).toBe(false);
    expect(isThemeMode("sepia", ["sepia"])).toBe(true);
    expect(() => getThemeScript({ defaultMode: "sepia" })).toThrow(/Invalid default mode/);
  });

  it("escapes configuration so it cannot close the script element", () => {
    const script = getThemeScript({ storageKey: "</script><script>alert(1)//" });
    expect(script).not.toContain("</script>");
  });
});
