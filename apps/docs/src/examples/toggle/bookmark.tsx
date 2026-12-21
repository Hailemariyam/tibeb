import { Toggle } from "@tibeb-ui/ui";
import { Bookmark, Heart, MapPin } from "lucide-react";
import { useState } from "react";

export default function ToggleBookmark() {
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(true);
  const likes = 41 + (liked ? 1 : 0);

  return (
    <article className="w-full max-w-sm rounded-xl border bg-surface p-4 shadow-xs">
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin aria-hidden="true" className="size-3.5" />
        Piassa, Addis Ababa
      </p>
      <h3 className="mt-1 font-semibold">Buna Bet café</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Single-origin pour-overs, fresh dabo and a quiet upstairs room. From 85 ETB.
      </p>
      <div className="mt-4 flex items-center gap-2">
        <Toggle variant="outline" size="sm" pressed={saved} onPressedChange={setSaved}>
          <Bookmark aria-hidden="true" className={saved ? "fill-current" : undefined} />
          {saved ? "Saved" : "Save"}
        </Toggle>
        <Toggle size="sm" pressed={liked} onPressedChange={setLiked}>
          <Heart aria-hidden="true" className={liked ? "fill-current" : undefined} />
          Like
          <span className="font-normal tabular-nums">{likes}</span>
        </Toggle>
      </div>
    </article>
  );
}
