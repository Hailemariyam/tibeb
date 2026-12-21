import { formatShortcut } from "@tibeb-ui/hooks";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@tibeb-ui/overlays";
import { cn } from "@tibeb-ui/utils";
import { Copy, Crop, Download, ImageIcon, Trash2 } from "lucide-react";
import { useState } from "react";

const ratios = { wide: "aspect-video", classic: "aspect-[4/3]", square: "aspect-square" };

export default function ContextMenuPhoto() {
  const [caption, setCaption] = useState(true);
  const [ratio, setRatio] = useState<keyof typeof ratios>("wide");
  const [last, setLast] = useState("Right-click the photo, or focus it and press Shift+F10.");

  return (
    <div className="grid w-full max-w-sm gap-3">
      <ContextMenu>
        <ContextMenuTrigger asChild>
          {/* Focusable, so the Menu key and Shift+F10 open the menu from the keyboard. */}
          <div
            // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- opens the menu with Shift+F10
            tabIndex={0}
            role="group"
            aria-label="Jebena photo, with actions in a context menu"
            className="overflow-hidden rounded-lg border bg-surface shadow-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <img
              src="gallery/jebena.svg"
              alt="A clay jebena coffee pot beside small cups"
              className={cn("w-full object-cover", ratios[ratio])}
            />
            {caption ? (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                Hand-thrown jebena, Hawassa workshop
              </p>
            ) : null}
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-56">
          <ContextMenuItem onSelect={() => setLast("Copied the photo.")}>
            <Copy aria-hidden="true" /> Copy photo
            <ContextMenuShortcut aria-hidden="true">{formatShortcut("mod+c")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={() => setLast("Downloading jebena.svg.")}>
            <Download aria-hidden="true" /> Download
          </ContextMenuItem>
          <ContextMenuItem onSelect={() => setLast("Set as the album cover.")}>
            <ImageIcon aria-hidden="true" /> Set as cover
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked={caption} onCheckedChange={setCaption}>
            Show caption
          </ContextMenuCheckboxItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Crop aria-hidden="true" /> Crop
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuRadioGroup
                value={ratio}
                onValueChange={(value) => setRatio(value as keyof typeof ratios)}
              >
                <ContextMenuRadioItem value="wide">Wide, 16:9</ContextMenuRadioItem>
                <ContextMenuRadioItem value="classic">Classic, 4:3</ContextMenuRadioItem>
                <ContextMenuRadioItem value="square">Square, 1:1</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onSelect={() => setLast("Moved to the trash.")}>
            <Trash2 aria-hidden="true" /> Delete photo
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p role="status" className="text-sm text-muted-foreground">
        {last}
      </p>
    </div>
  );
}
