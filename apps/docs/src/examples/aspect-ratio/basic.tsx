import { AspectRatio } from "@tibeb-ui/ui";

export default function AspectRatioExample() {
  return (
    <div className="grid w-full max-w-lg gap-4 sm:grid-cols-[2fr_1fr]">
      <AspectRatio ratio={16 / 9}>
        <div className="grid size-full place-items-center rounded-lg border bg-muted text-sm text-muted-foreground">
          16 : 9 — product video
        </div>
      </AspectRatio>
      <AspectRatio ratio={1}>
        <div className="grid size-full place-items-center rounded-lg border bg-muted text-sm text-muted-foreground">
          1 : 1 — thumbnail
        </div>
      </AspectRatio>
    </div>
  );
}
