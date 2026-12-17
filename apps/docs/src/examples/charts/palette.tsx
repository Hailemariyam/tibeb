const slots = [
  { slot: 1, hue: "Blue" },
  { slot: 2, hue: "Orange" },
  { slot: 3, hue: "Aqua" },
  { slot: 4, hue: "Yellow" },
  { slot: 5, hue: "Magenta" },
  { slot: 6, hue: "Green" },
  { slot: 7, hue: "Violet" },
  { slot: 8, hue: "Red" },
];

export default function ChartPalette() {
  return (
    <ol className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
      {slots.map(({ slot, hue }) => (
        <li key={slot} className="flex items-center gap-3 rounded-lg border bg-surface p-3">
          <span
            aria-hidden="true"
            className="size-8 shrink-0 rounded-md"
            style={{ backgroundColor: `var(--tb-chart-${slot})` }}
          />
          <span className="grid text-sm">
            <span className="font-medium">{hue}</span>
            <code className="font-mono text-xs text-muted-foreground">--tb-chart-{slot}</code>
          </span>
        </li>
      ))}
    </ol>
  );
}
