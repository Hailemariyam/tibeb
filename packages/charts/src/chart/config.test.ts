import { describe, expect, it } from "vitest";
import { chartColor, hasNegative, maxValue, niceTicks, resolveSeries } from "./config.js";

describe("chart config", () => {
  it("assigns colors by config position, not by data", () => {
    expect(
      resolveSeries({
        addis: { label: "Addis Ababa" },
        bahirDar: { label: "Bahir Dar", color: 6 },
        hawassa: { label: "Hawassa", type: "line" },
      }),
    ).toEqual([
      { key: "addis", label: "Addis Ababa", color: "var(--tb-chart-1)", type: "bar" },
      { key: "bahirDar", label: "Bahir Dar", color: "var(--tb-chart-6)", type: "bar" },
      { key: "hawassa", label: "Hawassa", color: "var(--tb-chart-3)", type: "line" },
    ]);
  });

  it("passes CSS colors through", () => {
    expect(chartColor("var(--tb-muted-foreground)")).toBe("var(--tb-muted-foreground)");
  });

  it("refuses a ninth series without a color instead of reusing one", () => {
    const config = Object.fromEntries(
      Array.from({ length: 9 }, (_, index) => [`s${index}`, { label: `Series ${index}` }]),
    );
    expect(() => resolveSeries(config)).toThrow(/Fold the smallest series/);
  });

  it("finds the largest value, summing stacks", () => {
    const data = [
      { month: "Jan", card: 4200, mobile: 9100 },
      { month: "Feb", card: -5300, mobile: 7600 },
    ];
    expect(maxValue(data, ["card", "mobile"])).toBe(9100);
    expect(maxValue(data, ["card", "mobile"], true)).toBe(13_300);
  });

  it("makes round ticks from zero", () => {
    expect(niceTicks(1_284)).toEqual([0, 500, 1_000, 1_500]);
    expect(niceTicks(3_475_000)).toEqual([0, 1_000_000, 2_000_000, 3_000_000, 4_000_000]);
    expect(niceTicks(6_210_000)).toEqual([0, 2_500_000, 5_000_000, 7_500_000]);
    expect(niceTicks(482)).toEqual([0, 100, 200, 300, 400, 500]);
    expect(niceTicks(11_290_000)).toEqual([0, 2e6, 4e6, 6e6, 8e6, 10e6, 12e6]);
    expect(niceTicks(9.2)).toEqual([0, 2.5, 5, 7.5, 10]);
    expect(niceTicks(0)).toEqual([0, 1]);
  });

  it("spots negative values", () => {
    expect(hasNegative([{ a: 1 }, { a: -2 }], ["a"])).toBe(true);
    expect(hasNegative([{ a: 1, b: "x" }], ["a", "b"])).toBe(false);
  });
});
