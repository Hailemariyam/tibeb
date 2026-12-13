import { AspectRatio as AspectRatioPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/**
 * Keeps its content at a fixed width-to-height ratio, for media and embeds:
 * `<AspectRatio ratio={16 / 9}><img … className="size-full object-cover" /></AspectRatio>`.
 */
export function AspectRatio(props: ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />;
}
