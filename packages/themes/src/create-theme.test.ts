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
    expect(theme.shape).toEqual({ radius: "0.5rem", radiusName: "medium" });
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

  it("carries brand colors into dark mode but not surface colors", () => {
    const theme = createTheme({ colors: { primary: "#7C3AED", background: "#FFFFF0" } });
    expect(theme.dark.colors.primary).toBe("#7C3AED");
    expect(theme.dark.colors.background).toBe(themePresets["modern-saas"].dark.colors.background);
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

  it("rejects unknown presets", () => {
    // @ts-expect-error -- verifying the runtime guard
    expect(() => createTheme({ preset: "nope" })).toThrow(/Unknown theme preset/);
  });
});
