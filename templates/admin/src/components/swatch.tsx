import { cn } from "@tibeb-ui/utils";
import type { Collection } from "../data/types.js";

const motif: Record<Collection, string> = {
  Coffee: "radial-gradient(circle at 30% 30%, oklch(1 0 0 / 0.35), transparent 45%)",
  Textiles: "repeating-linear-gradient(135deg, oklch(1 0 0 / 0.16) 0 6px, transparent 6px 14px)",
  Jewelry: "radial-gradient(circle at 70% 25%, oklch(1 0 0 / 0.55), transparent 30%)",
  Leather: "linear-gradient(160deg, oklch(1 0 0 / 0.2), transparent 55%)",
  Home: "repeating-radial-gradient(circle at 50% 120%, oklch(1 0 0 / 0.14) 0 4px, transparent 4px 12px)",
};

/**
 * A product's color study, standing in for a photo: the product's own hue with a motif for its
 * collection. Product colors are content, like a photo, not interface colors.
 */
export function ProductSwatch({
  hue,
  collection,
  className,
}: {
  hue: number;
  collection: Collection;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("block shrink-0 overflow-hidden rounded-md ring-1 ring-border", className)}
      style={{
        backgroundImage: `${motif[collection]}, linear-gradient(135deg, oklch(0.72 0.11 ${String(hue)}), oklch(0.42 0.09 ${String(hue + 18)}))`,
      }}
    />
  );
}
