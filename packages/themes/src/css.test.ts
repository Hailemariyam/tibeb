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

  it("writes a computed hover shade for every tone", () => {
    const light = themeToCssVariables(theme, "light");
    for (const tone of [
      "primary",
      "secondary",
      "accent",
      "success",
      "warning",
      "destructive",
      "info",
    ]) {
      expect(light[`--tb-${tone}-hover`]).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(light["--tb-primary-hover"]).not.toBe(light["--tb-primary"]?.toLowerCase());
  });

  it("omits the hover shade when a fill cannot be analyzed", () => {
    const custom = createTheme({ colors: { primary: "var(--brand)", primaryForeground: "#fff" } });
    expect(themeToCssVariables(custom, "light")["--tb-primary-hover"]).toBeUndefined();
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

  it("writes type scale, body text and border width variables", () => {
    const custom = createTheme({
      appearance: { borderWidth: "2px" },
      typography: { fontSize: "0.9375rem", fontWeight: 300, letterSpacing: "0.01em" },
    });
    const vars = themeToCssVariables(custom, "light");
    expect(vars["--tb-font-size"]).toBe("0.9375rem");
    expect(vars["--tb-font-weight"]).toBe("300");
    expect(vars["--tb-letter-spacing"]).toBe("0.01em");
    expect(vars["--tb-border-width"]).toBe("2px");
  });

  it("serializes custom modes to data-mode blocks with their base color scheme", () => {
    const custom = createTheme({
      customModes: { sepia: { base: "light", colors: { background: "#F5EEDC" } } },
    });
    const css = themeToCss(custom);
    expect(css).toContain(
      ':root[data-mode="sepia"], :root [data-mode="sepia"] {\n  --tb-background: #F5EEDC;',
    );
    // The custom block comes last, so it wins over the light and dark blocks.
    expect(css.indexOf('[data-mode="sepia"]')).toBeGreaterThan(css.indexOf(":root.dark"));
    expect(css.trimEnd().endsWith("color-scheme: light;\n}")).toBe(true);
    expect(themeToCssVariables(custom, "sepia")["--tb-background"]).toBe("#F5EEDC");
    expect(() => themeToCssVariables(custom, "dusk")).toThrow(/no mode named "dusk"/);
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
