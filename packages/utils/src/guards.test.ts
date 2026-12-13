import { describe, expect, it } from "vitest";
import { assertNever, clamp, invariant, isDefined } from "./guards.js";

describe("guards", () => {
  it("filters out null and undefined but keeps other falsy values", () => {
    expect([0, "", false, null, undefined, "a"].filter(isDefined)).toEqual([0, "", false, "a"]);
  });

  it("throws a prefixed error when an invariant fails", () => {
    expect(() => invariant(false, "boom")).toThrow("[tibeb] boom");
    expect(() => invariant(1, "never")).not.toThrow();
  });

  it("reports unexpected values in exhaustiveness checks", () => {
    expect(() => assertNever("x" as never)).toThrow('Unexpected value: "x"');
  });

  it("clamps numbers to a range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});
