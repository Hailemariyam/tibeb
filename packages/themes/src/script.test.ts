import { afterEach, describe, expect, it, vi } from "vitest";
import { getThemeScript } from "./script.js";

function run(script: string) {
  // Executing the generated script is the point of these tests.
  new Function(script)();
}

function stubPrefersDark(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches, media: query }));
}

afterEach(() => {
  document.documentElement.className = "";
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

  it("escapes configuration so it cannot close the script element", () => {
    const script = getThemeScript({ storageKey: "</script><script>alert(1)//" });
    expect(script).not.toContain("</script>");
  });
});
