import { describe, expect, it } from "vitest";
import { contrastRatio } from "./color.js";
import { createTheme } from "./create-theme.js";
import { themePresets } from "./presets.js";

describe("createTheme", () => {
  it("defaults to the Modern SaaS preset in system mode", () => {
    const theme = createTheme();
    expect(theme.name).toBe("modern-saas");
    expect(theme.defaultMode).toBe("system");
    expect(theme.light.colors).toEqual(themePresets["modern-saas"].light.colors);
    expect(theme.shape).toEqual({ radius: "0.5rem", radiusName: "medium", borderWidth: "1px" });
    expect(theme.typography).toMatchObject({ fontSize: "1rem", fontWeight: 400 });
    expect(theme.customModes).toEqual({});
    expect(theme.density.density).toBe("comfortable");
  });

  it("accepts the configuration shape from the product specification", () => {
    const theme = createTheme({
      preset: "modern-saas",
      appearance: { mode: "light", radius: "medium", density: "comfortable" },
      colors: {
        primary: "#2563EB",
        secondary: "#64748B",
        background: "#F8FAFC",
        foreground: "#0F172A",
        surface: "#FFFFFF",
        border: "#E2E8F0",
        success: "#16A34A",
        warning: "#D97706",
        destructive: "#DC2626",
      },
      typography: { fontFamily: "Inter" },
    });
    expect(theme.defaultMode).toBe("light");
    expect(theme.light.colors.secondary).toBe("#64748B");
    expect(theme.typography.fontFamily.startsWith('"Inter", ')).toBe(true);
  });

  it("derives a readable foreground for overridden fills", () => {
    const theme = createTheme({ colors: { primary: "#FACC15" } });
    expect(theme.light.colors.primaryForeground).toBe(theme.light.colors.foreground);
    expect(
      contrastRatio(theme.light.colors.primaryForeground, theme.light.colors.primary),
    ).toBeGreaterThanOrEqual(4.5);

    const blue = createTheme({ colors: { primary: "#1D4ED8" } });
    expect(blue.light.colors.primaryForeground).toBe("#FFFFFF");
  });

  it("keeps explicit foregrounds and makes the focus ring follow the primary color", () => {
    const theme = createTheme({ colors: { primary: "#0F766E", primaryForeground: "#F0FDFA" } });
    expect(theme.light.colors.primaryForeground).toBe("#F0FDFA");
    expect(theme.light.colors.ring).toBe("#0F766E");
  });

  it("carries brand colors into dark mode, lightened to stay readable, but not surface colors", () => {
    const theme = createTheme({
      colors: { primary: "#7C3AED", warning: "#FBBF24", background: "#FFFFF0" },
    });
    const dark = theme.dark.colors;
    expect(dark.background).toBe(themePresets["modern-saas"].dark.colors.background);
    // Violet-600 is too dark for links on the dark page, so it is lightened just enough.
    expect(contrastRatio("#7C3AED", dark.background)).toBeLessThan(4.5);
    expect(dark.primary).not.toBe("#7C3AED");
    expect(contrastRatio(dark.primary, dark.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(dark.primary, dark.background)).toBeLessThan(7);
    // A color that already reads well is kept as it is.
    expect(dark.warning).toBe("#FBBF24");
    expect(theme.light.colors.primary).toBe("#7C3AED");
  });

  it("lets darkColors override carried brand colors", () => {
    const theme = createTheme({
      colors: { primary: "#7C3AED" },
      darkColors: { primary: "#C4B5FD" },
    });
    expect(theme.dark.colors.primary).toBe("#C4B5FD");
    expect(theme.dark.colors.primaryForeground).toBe(theme.dark.colors.background);
  });

  it("resolves radius presets and validates custom lengths", () => {
    expect(createTheme({ appearance: { radius: "none" } }).shape.radius).toBe("0px");
    expect(createTheme({ appearance: { radius: "10px" } }).shape).toEqual({
      radius: "10px",
      radiusName: "custom",
      borderWidth: "1px",
    });
    expect(() => createTheme({ appearance: { radius: "huge" } })).toThrow(/Invalid radius/);
    expect(() => createTheme({ appearance: { radius: "toString" } })).toThrow(/Invalid radius/);
  });

  it("applies density and elevation", () => {
    const compact = createTheme({ appearance: { density: "compact", elevation: "flat" } });
    expect(compact.density.controlHeightMd).toBe("2rem");
    expect(compact.light.shadows.sm).toBe("none");
    const spacious = createTheme({ appearance: { density: "spacious" } });
    expect(spacious.density.cardPadding).toBe("2rem");
  });

  it("uses complete font stacks unchanged", () => {
    const theme = createTheme({ typography: { fontFamily: "Georgia, serif" } });
    expect(theme.typography.fontFamily).toBe("Georgia, serif");
    expect(theme.typography.headingFontFamily).toBe("Georgia, serif");
  });

  it("sets the type scale, body text and border width, and validates them", () => {
    const theme = createTheme({
      appearance: { borderWidth: "2px" },
      typography: { fontSize: "0.9375rem", fontWeight: 300, letterSpacing: "0.01em" },
    });
    expect(theme.shape.borderWidth).toBe("2px");
    expect(theme.typography).toMatchObject({
      fontSize: "0.9375rem",
      fontWeight: 300,
      letterSpacing: "0.01em",
    });
    expect(createTheme({ typography: { headingLetterSpacing: "-0.03em" } })).toBeTruthy();
    expect(() => createTheme({ typography: { fontSize: "large" } })).toThrow(/font size/);
    expect(() => createTheme({ typography: { fontWeight: 450.5 } })).toThrow(/font weight/);
    expect(() => createTheme({ typography: { letterSpacing: "1px;}" } })).toThrow(/spacing/);
    expect(() => createTheme({ appearance: { borderWidth: "thick" } })).toThrow(/border width/);
  });

  it("builds custom modes from the finished base palette", () => {
    const theme = createTheme({
      colors: { primary: "#0F766E" },
      customModes: {
        sepia: { base: "light", colors: { background: "#F4ECD8", surface: "#FBF6EA" } },
        "kitchen-display": {
          label: "Kitchen display",
          base: "dark",
          colors: { primary: "#FDE047" },
        },
      },
      appearance: { mode: "sepia" },
    });
    expect(theme.defaultMode).toBe("sepia");
    const sepia = theme.customModes.sepia;
    expect(sepia?.label).toBe("Sepia");
    expect(sepia?.base).toBe("light");
    expect(sepia?.colors.background).toBe("#F4ECD8");
    // Unchanged roles come from the finished light palette, brand override included.
    expect(sepia?.colors.primary).toBe("#0F766E");
    expect(sepia?.colors.foreground).toBe(theme.light.colors.foreground);
    expect(sepia?.shadows).toEqual(theme.light.shadows);

    const kitchen = theme.customModes["kitchen-display"];
    expect(kitchen?.label).toBe("Kitchen display");
    expect(kitchen?.colors.background).toBe(theme.dark.colors.background);
    // A light yellow fill gets dark text, and the focus ring follows the new primary.
    expect(contrastRatio(kitchen?.colors.primaryForeground ?? "", "#FDE047")).toBeGreaterThan(4.5);
    expect(kitchen?.colors.ring).toBe("#FDE047");
  });

  it("rejects reserved or unsafe custom mode names and unknown default modes", () => {
    expect(() => createTheme({ customModes: { dark: { base: "dark" } } })).toThrow(/mode name/);
    expect(() => createTheme({ customModes: { 'x"]{': { base: "light" } } })).toThrow(/mode name/);
    expect(() =>
      // @ts-expect-error -- verifying the runtime guard
      createTheme({ customModes: { dim: { base: "dusk" } } }),
    ).toThrow(/base/);
    expect(() => createTheme({ appearance: { mode: "sepia" } })).toThrow(/default mode/);
  });

  it("rejects unknown presets", () => {
    // @ts-expect-error -- verifying the runtime guard
    expect(() => createTheme({ preset: "nope" })).toThrow(/Unknown theme preset/);
  });
});
