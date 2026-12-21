import { Button, ButtonGroup, IconButton } from "@tibeb-ui/ui";
import { ArrowDown, ArrowUp, LocateFixed, Minus, Plus } from "lucide-react";

export default function ButtonGroupVertical() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="relative h-44 w-64 overflow-hidden rounded-xl border bg-muted">
        <svg aria-hidden="true" viewBox="0 0 256 176" className="size-full text-border">
          <path
            d="M-10 120 C 60 90, 90 150, 160 110 S 240 60, 270 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
          />
          <path d="M70 -10 L 110 190" fill="none" stroke="currentColor" strokeWidth="6" />
        </svg>
        <span className="absolute start-3 top-3 rounded-md bg-surface px-2 py-1 text-xs font-medium shadow-xs">
          Bole, Addis Ababa
        </span>
        <div className="absolute end-3 bottom-3 flex flex-col gap-2">
          <ButtonGroup orientation="vertical" aria-label="Zoom">
            <IconButton label="Zoom in" variant="outline" size="sm">
              <Plus />
            </IconButton>
            <IconButton label="Zoom out" variant="outline" size="sm">
              <Minus />
            </IconButton>
          </ButtonGroup>
          <IconButton label="Show my location" variant="outline" size="sm">
            <LocateFixed />
          </IconButton>
        </div>
      </div>

      <ButtonGroup orientation="vertical" aria-label="Reorder Teff flour, 5 kg">
        <Button variant="outline" size="sm" startIcon={<ArrowUp />}>
          Move up
        </Button>
        <Button variant="outline" size="sm" startIcon={<ArrowDown />}>
          Move down
        </Button>
      </ButtonGroup>
    </div>
  );
}
