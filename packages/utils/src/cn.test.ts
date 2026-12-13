import { describe, expect, it } from "vitest";
import { cn } from "./cn.js";

describe("cn", () => {
  it("joins truthy class values and drops falsy ones", () => {
    expect(cn("a", false, null, undefined, 0, "b", { c: true, d: false }, ["e"])).toBe("a b c e");
  });

  it("lets later Tailwind utilities override earlier conflicting ones", () => {
    expect(cn("px-4 py-2", "px-6")).toBe("py-2 px-6");
    expect(cn("bg-primary text-sm", "bg-destructive")).toBe("text-sm bg-destructive");
  });

  it("understands TIBEB spacing tokens", () => {
    expect(cn("h-control-md", "h-12")).toBe("h-12");
    expect(cn("h-10", "h-control-lg")).toBe("h-control-lg");
    expect(cn("p-card", "p-2")).toBe("p-2");
    expect(cn("w-sidebar", "w-sidebar-collapsed")).toBe("w-sidebar-collapsed");
  });

  it("keeps font family and font weight utilities independent", () => {
    expect(cn("font-heading", "font-semibold")).toBe("font-heading font-semibold");
    expect(cn("font-sans", "font-heading")).toBe("font-heading");
  });

  it("treats semantic text colors and font sizes as different groups", () => {
    expect(cn("text-sm text-primary-foreground", "text-muted-foreground")).toBe(
      "text-sm text-muted-foreground",
    );
  });
});
