import {
  IconButton,
  KbdShortcut,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@tibeb-ui/ui";
import { Bold, Italic, Link2, List, Redo2, Underline, Undo2 } from "lucide-react";

const groups = [
  [
    { label: "Undo", icon: Undo2, shortcut: "mod+z" },
    { label: "Redo", icon: Redo2, shortcut: "mod+shift+z" },
  ],
  [
    { label: "Bold", icon: Bold, shortcut: "mod+b" },
    { label: "Italic", icon: Italic, shortcut: "mod+i" },
    { label: "Underline", icon: Underline, shortcut: "mod+u" },
  ],
  [
    { label: "Bulleted list", icon: List },
    { label: "Insert link", icon: Link2, shortcut: "mod+k" },
  ],
];

export default function TooltipToolbar() {
  return (
    // One provider for the row: once a tooltip shows, the next opens without a delay.
    <TooltipProvider>
      <div
        role="group"
        aria-label="Formatting"
        className="flex flex-wrap items-center gap-1 rounded-lg border bg-surface p-1 shadow-xs"
      >
        {groups.map((group, index) => (
          <div key={index} className="flex items-center gap-1">
            {index > 0 ? <Separator orientation="vertical" className="mx-1 h-5" /> : null}
            {group.map(({ label, icon: Icon, shortcut }) => (
              <Tooltip key={label}>
                <TooltipTrigger asChild>
                  <IconButton label={label} size="sm">
                    <Icon />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent className="flex items-center gap-2">
                  {label}
                  {shortcut ? <KbdShortcut shortcut={shortcut} /> : null}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        ))}
      </div>
    </TooltipProvider>
  );
}
