import { describe, expect, it } from "vitest";
import { checkThemeContrast, contrastRequirements } from "./contrast.js";
import { createTheme } from "./create-theme.js";

describe("checkThemeContrast", () => {
  it("reports every requirement for both modes", () => {
    const results = checkThemeContrast(createTheme());
    expect(results).toHaveLength(contrastRequirements.length * 2);
  });

  it("flags failing pairs", () => {
    // Amber-500 is a popular warning color but too light for white text.
    const theme = createTheme({ colors: { warning: "#F59E0B", warningForeground: "#FFFFFF" } });
    const failure = checkThemeContrast(theme).find(
      (r) => r.mode === "light" && r.foreground === "warningForeground",
    );
    expect(failure?.passes).toBe(false);
    expect(failure?.ratio).toBeLessThan(4.5);
  });

  it("reports unknown when a color cannot be analyzed", () => {
    const theme = createTheme({
      colors: { accent: "oklch(0.6 0.2 300)", accentForeground: "#fff" },
    });
    const result = checkThemeContrast(theme).find(
      (r) => r.mode === "light" && r.foreground === "accentForeground",
    );
    expect(result?.ratio).toBeNull();
    expect(result?.passes).toBeNull();
  });
});
