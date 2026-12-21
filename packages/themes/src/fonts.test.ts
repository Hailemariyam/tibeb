import { describe, expect, it } from "vitest";
import { MONO_FALLBACK, SANS_FALLBACK, fontStack } from "./fonts.js";

describe("fontStack", () => {
  it("accepts the family under its own name and as a self-hosted variable font", () => {
    expect(fontStack("Geist")).toBe(`"Geist", "Geist Variable", ${SANS_FALLBACK}`);
    expect(fontStack("Geist Mono", MONO_FALLBACK)).toBe(
      `"Geist Mono", "Geist Mono Variable", ${MONO_FALLBACK}`,
    );
  });

  it("leaves variable, quoted, generic and complete stacks alone", () => {
    expect(fontStack("Inter Variable")).toBe(`"Inter Variable", ${SANS_FALLBACK}`);
    expect(fontStack('"My Font"')).toBe(`"My Font", ${SANS_FALLBACK}`);
    expect(fontStack("ui-sans-serif")).toBe(`ui-sans-serif, ${SANS_FALLBACK}`);
    expect(fontStack("Inter, sans-serif")).toBe("Inter, sans-serif");
  });

  it("keeps an Ethiopic-capable font in the fallback", () => {
    expect(SANS_FALLBACK).toContain('"Noto Sans Ethiopic"');
    expect(SANS_FALLBACK).toContain('"Noto Sans Ethiopic Variable"');
    expect(SANS_FALLBACK).toContain('"Noto Sans Arabic"');
  });
});
