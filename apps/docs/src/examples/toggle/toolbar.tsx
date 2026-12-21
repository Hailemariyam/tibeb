import { Toggle, Tooltip, TooltipContent, TooltipTrigger } from "@tibeb-ui/ui";
import { Bold, Italic, Strikethrough, Underline, type LucideIcon } from "lucide-react";
import { useState } from "react";

type Mark = "bold" | "italic" | "underline" | "strike";

const marks: { mark: Mark; label: string; icon: LucideIcon; style: string }[] = [
  { mark: "bold", label: "Bold", icon: Bold, style: "font-semibold" },
  { mark: "italic", label: "Italic", icon: Italic, style: "italic" },
  { mark: "underline", label: "Underline", icon: Underline, style: "underline" },
  { mark: "strike", label: "Strikethrough", icon: Strikethrough, style: "line-through" },
];

export default function ToggleToolbar() {
  const [active, setActive] = useState<Record<Mark, boolean>>({
    bold: true,
    italic: false,
    underline: false,
    strike: false,
  });
  const preview = marks
    .filter(({ mark }) => active[mark])
    .map(({ style }) => style)
    .join(" ");

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-surface shadow-xs">
      <div
        role="group"
        aria-label="Text formatting"
        className="flex items-center gap-1 border-b bg-muted/40 p-1.5"
      >
        {marks.map(({ mark, label, icon: Icon }) => (
          <Tooltip key={mark}>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                aria-label={label}
                pressed={active[mark]}
                onPressedChange={(pressed) => setActive((marks) => ({ ...marks, [mark]: pressed }))}
              >
                <Icon aria-hidden="true" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
        <span className="ms-auto pe-2 text-xs text-muted-foreground">Note · Hawassa roastery</span>
      </div>
      <p className={`p-4 text-sm leading-6 ${preview}`}>
        The Sidama cupping moves to Thursday at 10:00. Bring your tasting notes and two cups each.
      </p>
    </div>
  );
}
