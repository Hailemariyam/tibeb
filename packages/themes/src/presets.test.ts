import { describe, expect, it } from "vitest";
import { parseColor } from "./color.js";
import { checkThemeContrast } from "./contrast.js";
import { createTheme } from "./create-theme.js";
import { colorTokens } from "./css.js";
import { themePresetNames, themePresets } from "./presets.js";

describe("theme presets", () => {
  it("ships the neutral default and the ten presets named in the product specification", () => {
    expect(themePresetNames).toHaveLength(11);
    expect(themePresetNames[0]).toBe("neutral");
    for (const name of themePresetNames) {
      expect(themePresets[name].name).toBe(name);
    }
  });

  it.each(themePresetNames)("%s defines every color token with a parseable value", (name) => {
    for (const mode of ["light", "dark"] as const) {
      for (const token of colorTokens) {
        const value = themePresets[name][mode].colors[token];
        expect(parseColor(value), `${name} ${mode} ${token} = ${value}`).not.toBeNull();
      }
    }
  });

  // The accessibility gate: every preset must meet WCAG 2.2 AA for every token pairing that
  // TIBEB components use, in both light and dark mode.
  it.each(themePresetNames)("%s meets WCAG 2.2 AA contrast in light and dark mode", (name) => {
    const failures = checkThemeContrast(createTheme({ preset: name }))
      .filter((result) => result.passes !== true)
      .map(
        (r) =>
          `${r.mode}: ${r.foreground} on ${r.background} = ${r.ratio?.toFixed(2)} (needs ${r.minimum})`,
      );
    expect(failures).toEqual([]);
  });
});
