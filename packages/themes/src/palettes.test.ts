import { describe, expect, it } from "vitest";
import { checkThemeContrast, contrastRequirements } from "./contrast.js";
import { createTheme } from "./create-theme.js";
import { hasPalette, paletteColorScheme, paletteTokens, themePaletteNames } from "./palettes.js";

/** A reading mode and a pure-black display mode, as an app might define them. */
const sepiaAndMidnight = createTheme({
  customModes: {
    sepia: {
      base: "light",
      colors: {
        background: "#F5EEDC",
        foreground: "#33291A",
        surface: "#FBF7EC",
        muted: "#EBE1C9",
        mutedForeground: "#5F5036",
        border: "#DDD0B3",
        input: "#8A7754",
        primary: "#8A4B14",
        // The default red reads at only 4.2:1 on this background; the audit catches that.
        destructive: "#A3261A",
      },
    },
    midnight: {
      base: "dark",
      colors: {
        background: "#000000",
        foreground: "#E5E7EB",
        surface: "#0B0B0F",
        muted: "#17171D",
        mutedForeground: "#A1A1AA",
        border: "#27272F",
        input: "#6B6B78",
      },
    },
  },
});

describe("palettes", () => {
  it("lists light, dark and custom modes and resolves their color scheme", () => {
    expect(themePaletteNames(sepiaAndMidnight)).toEqual(["light", "dark", "sepia", "midnight"]);
    expect(paletteColorScheme(sepiaAndMidnight, "sepia")).toBe("light");
    expect(paletteColorScheme(sepiaAndMidnight, "midnight")).toBe("dark");
    expect(paletteTokens(sepiaAndMidnight, "dark")).toBe(sepiaAndMidnight.dark);
    expect(hasPalette(sepiaAndMidnight, "sepia")).toBe(true);
    expect(hasPalette(sepiaAndMidnight, "toString")).toBe(false);
    expect(() => paletteTokens(sepiaAndMidnight, "constructor")).toThrow(/no mode named/);
  });

  it("audits custom modes alongside light and dark", () => {
    const results = checkThemeContrast(sepiaAndMidnight);
    expect(results).toHaveLength(contrastRequirements.length * 4);
    const failures = results.filter((result) => result.passes === false);
    expect(failures).toEqual([]);
    expect(results.filter((result) => result.mode === "sepia")).toHaveLength(
      contrastRequirements.length,
    );
  });
});
