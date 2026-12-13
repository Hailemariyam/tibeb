import { describe, expect, it } from "vitest";
import {
  compositeOver,
  contrastRatio,
  formatHex,
  parseColor,
  readableForeground,
  relativeLuminance,
} from "./color.js";

describe("parseColor", () => {
  it.each([
    ["#fff", { r: 255, g: 255, b: 255, a: 1 }],
    ["#FFFFFF80", { r: 255, g: 255, b: 255, a: 128 / 255 }],
    ["#2563eb", { r: 37, g: 99, b: 235, a: 1 }],
    ["rgb(37, 99, 235)", { r: 37, g: 99, b: 235, a: 1 }],
    ["rgb(37 99 235 / 0.5)", { r: 37, g: 99, b: 235, a: 0.5 }],
    ["rgba(37,99,235,50%)", { r: 37, g: 99, b: 235, a: 0.5 }],
    ["white", { r: 255, g: 255, b: 255, a: 1 }],
    ["transparent", { r: 0, g: 0, b: 0, a: 0 }],
  ])("parses %s", (input, expected) => {
    expect(parseColor(input)).toEqual(expected);
  });

  it.each(["oklch(0.6 0.2 250)", "#12", "#ggg", "rgb(1, 2)", "blue-ish"])(
    "returns null for unsupported input %s",
    (input) => {
      expect(parseColor(input)).toBeNull();
    },
  );

  it("round-trips through formatHex", () => {
    expect(formatHex(parseColor("#2563EB")!)).toBe("#2563eb");
    expect(formatHex(parseColor("#ffffff80")!)).toBe("#ffffff80");
  });
});

describe("contrast", () => {
  it("matches the WCAG reference values", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#fff", "#fff")).toBeCloseTo(1, 5);
    // #767676 on white is the classic 4.54:1 AA threshold example.
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
    expect(relativeLuminance(parseColor("#fff")!)).toBeCloseTo(1, 5);
  });

  it("composites translucent backgrounds over the backdrop", () => {
    const overWhite = contrastRatio("#000000", "#00000080", "#ffffff")!;
    const overBlack = contrastRatio("#000000", "#00000080", "#000000")!;
    expect(overWhite).toBeGreaterThan(overBlack);
    expect(compositeOver(parseColor("#00000080")!, parseColor("#ffffff")!).r).toBeCloseTo(127, 0);
  });

  it("returns null when a color cannot be analyzed", () => {
    expect(contrastRatio("oklch(0.5 0.1 200)", "#fff")).toBeNull();
  });

  it("picks the most readable foreground", () => {
    expect(readableForeground("#2563EB", ["#FFFFFF", "#0F172A"])).toBe("#FFFFFF");
    expect(readableForeground("#FBBF24", ["#FFFFFF", "#0F172A"])).toBe("#0F172A");
  });
});
