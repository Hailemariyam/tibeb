import { createTheme, ThemeScope, type ThemePaletteName } from "@tibeb-ui/themes";
import { Badge, Button } from "@tibeb-ui/ui";
import { BookOpen, Bookmark } from "lucide-react";
import { useState } from "react";

// A reading app: sepia for long articles, midnight (pure black) for phones at night.
const readingTheme = createTheme({
  preset: "minimal",
  customModes: {
    sepia: {
      base: "light",
      colors: {
        background: "#F5EEDC",
        foreground: "#33291A",
        surface: "#FBF7EC",
        muted: "#EBE1C9",
        mutedForeground: "#5F5036",
        border: "#DDD0B3",
        input: "#8A7754",
        primary: "#8A4B14",
        destructive: "#A3261A",
      },
    },
    midnight: {
      base: "dark",
      colors: {
        background: "#000000",
        foreground: "#E5E7EB",
        surface: "#0B0B0F",
        muted: "#17171D",
        mutedForeground: "#A1A1AA",
        border: "#27272F",
        input: "#6B6B78",
      },
    },
  },
});

const modes: { value: ThemePaletteName; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "sepia", label: "Sepia" },
  { value: "midnight", label: "Midnight" },
];

export default function CustomModes() {
  const [mode, setMode] = useState<ThemePaletteName>("sepia");

  return (
    <div className="grid w-full max-w-xl gap-4">
      <div role="group" aria-label="Reading mode" className="flex flex-wrap gap-2">
        {modes.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={mode === option.value ? "soft" : "ghost"}
            aria-pressed={mode === option.value}
            onClick={() => setMode(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <ThemeScope
        theme={readingTheme}
        mode={mode}
        className="grid gap-4 rounded-xl border bg-background p-6"
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen aria-hidden="true" className="size-4" />
          <span>8 minute read</span>
          <Badge tone="primary" appearance="soft" size="sm">
            Culture
          </Badge>
        </div>
        <h3 className="text-2xl">The three rounds of the coffee ceremony</h3>
        <p className="leading-relaxed">
          Abol, tona and baraka: the first cup is the strongest, brewed from freshly roasted beans
          ground by hand. Guests stay for all three rounds, and the conversation lasts as long as
          the coffee does.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm">Continue reading</Button>
          <Button size="sm" variant="outline" startIcon={<Bookmark />}>
            Save for later
          </Button>
        </div>
      </ThemeScope>
    </div>
  );
}
