import { useCopyToClipboard } from "@tibeb-ui/hooks";
import { toast } from "@tibeb-ui/feedback";
import { SegmentedControl } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Copy } from "lucide-react";
import { createContext, use, useState, type ReactNode } from "react";
import { formatColor, isModeIndependent, type ColorFormat } from "./color-formats.js";

export interface PaletteSwatch {
  /** The token without its prefix, e.g. "primary-foreground" for `--tb-primary-foreground`. */
  name: string;
  /** What the token is for, in a few words. */
  usage: string;
  light: string;
  dark: string;
}

const formats: { value: ColorFormat; label: string }[] = [
  { value: "variable", label: "CSS variable" },
  { value: "tailwind", label: "Tailwind" },
  { value: "hex", label: "Hex" },
  { value: "oklch", label: "OKLCH" },
];

const FormatContext = createContext<ColorFormat>("variable");

/**
 * The copy-format switch for the swatches inside it. It sticks under the site header while the
 * palette scrolls, so the format stays in reach.
 */
export function PaletteFormatProvider({ children }: { children: ReactNode }) {
  const [format, setFormat] = useState<ColorFormat>("variable");
  return (
    <FormatContext value={format}>
      {/* Headings land below the sticky switch when the table of contents scrolls to them. */}
      <div className="space-y-14 [&_h2]:scroll-mt-36">
        <div className="sticky top-[calc(var(--tb-header-height)+0.75rem)] z-10 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-background/85 p-2 ps-3 shadow-xs backdrop-blur-md">
          <span id="palette-format" className="text-sm font-medium max-sm:sr-only">
            Copy as
          </span>
          <SegmentedControl
            size="sm"
            aria-labelledby="palette-format"
            options={formats}
            value={format}
            onValueChange={setFormat}
          />
          <span className="text-xs text-muted-foreground max-sm:hidden">
            Select a swatch to copy it. Light mode on the left, dark on the right.
          </span>
        </div>
        {children}
      </div>
    </FormatContext>
  );
}

/** A grid of token swatches, light and dark side by side. */
export function PaletteGrid({ swatches }: { swatches: PaletteSwatch[] }) {
  return (
    <div className="@container">
      <ul className="grid gap-3 @xl:grid-cols-2">
        {swatches.map((swatch) => (
          <SwatchCard key={swatch.name} swatch={swatch} />
        ))}
      </ul>
    </div>
  );
}

function SwatchCard({ swatch }: { swatch: PaletteSwatch }) {
  const format = use(FormatContext);
  const { copy } = useCopyToClipboard();

  const copyValue = async (value: string, mode?: "light" | "dark") => {
    const done = await copy(value);
    // One toast at a time: a new copy replaces the last confirmation.
    if (done) {
      toast.success(`Copied ${value}`, {
        id: "palette-copy",
        description: mode ? `${swatch.name}, ${mode} mode` : swatch.name,
        duration: 2500,
      });
    } else {
      toast.error("Could not copy", {
        id: "palette-copy",
        description: "The browser blocked the clipboard. Select the value and copy it instead.",
      });
    }
  };

  const shared = isModeIndependent(format);
  const value = formatColor(swatch.name, swatch.light, format);

  return (
    <li className="grid gap-2.5 rounded-xl border bg-surface p-2 text-surface-foreground shadow-xs">
      {shared ? (
        <button type="button" className={swatchButton} onClick={() => void copyValue(value)}>
          <span className="sr-only">Copy {swatch.name} as </span>
          <span aria-hidden="true" className="grid grid-cols-2 gap-x-1.5 gap-y-1.5">
            <Chip color={swatch.light} />
            <Chip color={swatch.dark} />
            <span className="px-1 text-xs text-muted-foreground">Light</span>
            <span className="px-1 text-xs text-muted-foreground">Dark</span>
          </span>
          <Caption value={value} />
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-1.5">
          {(["light", "dark"] as const).map((mode) => {
            const modeValue = formatColor(swatch.name, swatch[mode], format);
            return (
              <button
                key={mode}
                type="button"
                className={swatchButton}
                onClick={() => void copyValue(modeValue, mode)}
              >
                <span className="sr-only">Copy {swatch.name}, </span>
                <Chip color={swatch[mode]} />
                <span className="px-1 text-xs text-muted-foreground capitalize">
                  {mode}
                  <span className="sr-only">: </span>
                </span>
                <Caption value={modeValue} />
              </button>
            );
          })}
        </div>
      )}
      <div className="grid gap-0.5 px-1 pb-1">
        <p className="text-sm font-medium">{swatch.name}</p>
        <p className="text-xs text-muted-foreground">{swatch.usage}</p>
      </div>
    </li>
  );
}

const swatchButton = cn(
  "group/swatch grid min-w-0 cursor-copy gap-1.5 rounded-lg p-1 text-start",
  "transition-colors duration-150 hover:bg-muted motion-reduce:transition-none",
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
);

function Chip({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      // The chip shows the real color, also when forced colors would replace backgrounds.
      className="block h-16 rounded-md ring-1 ring-border ring-inset forced-color-adjust-none"
      style={{ background: color }}
    />
  );
}

function Caption({ value }: { value: string }) {
  return (
    <span className="flex min-w-0 items-start gap-1.5 px-1">
      <span className="font-mono text-xs [overflow-wrap:anywhere]">{value}</span>
      <Copy
        aria-hidden="true"
        className="ms-auto mt-px size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover/swatch:opacity-100 group-focus-visible/swatch:opacity-100 motion-reduce:transition-none"
      />
    </span>
  );
}
