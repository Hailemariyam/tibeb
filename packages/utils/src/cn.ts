import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Spacing keys added by `@tibeb-ui/themes/tailwind.css` (for example `h-control-md`, `p-card`).
 * Registering them lets `cn` resolve conflicts such as `h-control-md` vs `h-12` correctly.
 */
const TIBEB_SPACING = [
  "control-sm",
  "control-md",
  "control-lg",
  "card",
  "gutter",
  "section",
  "sidebar",
  "sidebar-collapsed",
  "header",
];

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: TIBEB_SPACING,
      container: ["content", "page"],
      font: ["heading"],
    },
  },
});

export type { ClassValue };

/**
 * Join class names and resolve Tailwind CSS conflicts so later classes win.
 *
 * @example cn("px-4 text-sm", isLarge && "px-6") // "text-sm px-6"
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
