import {
  Button,
  IconButton,
  Kbd,
  KbdShortcut,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@tibeb-ui/ui";
import { Bold, Italic, Redo2, Undo2 } from "lucide-react";

const tools = [
  { label: "Undo", icon: Undo2, shortcut: "mod+z" },
  { label: "Redo", icon: Redo2, shortcut: "mod+shift+z" },
  { label: "Bold", icon: Bold, shortcut: "mod+b" },
  { label: "Italic", icon: Italic, shortcut: "mod+i" },
];

export default function KbdTooltipButton() {
  return (
    <div className="grid justify-items-center gap-6">
      <TooltipProvider>
        <div role="group" aria-label="Editing" className="flex gap-1 rounded-lg border p-1">
          {tools.map(({ label, icon: Icon, shortcut }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <IconButton label={label} size="sm">
                  <Icon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent className="flex items-center gap-2">
                {label}
                <KbdShortcut shortcut={shortcut} />
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="outline" aria-keyshortcuts="Escape">
          Cancel <Kbd aria-hidden="true">Esc</Kbd>
        </Button>
        <Button variant="secondary" aria-keyshortcuts="Control+S Meta+S">
          Save draft <KbdShortcut shortcut="mod+s" aria-hidden="true" />
        </Button>
        <Button aria-keyshortcuts="Control+Enter Meta+Enter">
          Publish <KbdShortcut shortcut="mod+enter" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
