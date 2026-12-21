import { Toggle } from "@tibeb-ui/ui";
import { Pin, Star } from "lucide-react";

const sizes = ["sm", "md", "lg"] as const;

export default function ToggleVariants() {
  return (
    <div className="grid w-full max-w-md gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-8 font-mono text-xs text-muted-foreground">{size}</span>
          <Toggle size={size} aria-label="Pin to top" defaultPressed={size === "md"}>
            <Pin aria-hidden="true" />
          </Toggle>
          <Toggle size={size} variant="outline" aria-label="Pin to top">
            <Pin aria-hidden="true" />
          </Toggle>
          <Toggle size={size} variant="outline" defaultPressed={size === "lg"}>
            <Star aria-hidden="true" />
            Starred
          </Toggle>
          <Toggle size={size} variant="outline" disabled>
            Archived
          </Toggle>
        </div>
      ))}
    </div>
  );
}
