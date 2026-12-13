import { describe, expect, it } from "vitest";
import { createTheme } from "./create-theme.js";
import { colorVar, themeToCss, themeToCssVariables } from "./css.js";

describe("CSS generation", () => {
  const theme = createTheme();

  it("names color variables in kebab case", () => {
    expect(colorVar("primaryForeground")).toBe("--tb-primary-foreground");
    expect(colorVar("background")).toBe("--tb-background");
  });

  it("produces every variable for a mode", () => {
    const vars = themeToCssVariables(theme, "dark");
    expect(vars["--tb-primary"]).toBe(theme.dark.colors.primary);
    expect(vars["--tb-radius"]).toBe("0.5rem");
    expect(vars["--tb-control-md"]).toBe("2.25rem");
    expect(vars["--tb-shadow-sm"]).toContain("rgb(0 0 0");
    expect(vars["--tb-surface-filter"]).toBe("none");
  });

  it("serializes light values to the root and dark values to the dark class", () => {
    const css = themeToCss(theme);
    expect(css).toContain(":root {\n  --tb-font-sans:");
    expect(css).toContain(
      `:root, :root .light {\n  --tb-background: ${theme.light.colors.background};`,
    );
    expect(css).toContain(
      `:root.dark, :root .dark {\n  --tb-background: ${theme.dark.colors.background};`,
    );
    expect(css).toContain("color-scheme: dark;");
  });

  it("can scope a theme to a selector", () => {
    const css = themeToCss(theme, { selector: '[data-theme="brand"]' });
    expect(css).toContain('[data-theme="brand"].dark, [data-theme="brand"] .dark {');
  });

  it("rejects values that could inject CSS", () => {
    const hostile = createTheme({ colors: { primary: "red; } body { display: none" } });
    expect(() => themeToCss(hostile)).toThrow(/Unsafe value/);
    const markup = createTheme({ typography: { fontFamily: "</style><script>alert(1)</script>" } });
    expect(() => themeToCss(markup)).toThrow(/Unsafe value/);
  });
});
