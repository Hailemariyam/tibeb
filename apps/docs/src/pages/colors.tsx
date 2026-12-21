import type { ResolvedThemeMode, ThemeColorToken } from "@tibeb-ui/core";
import chartStyles from "@tibeb-ui/charts/styles.css?raw";
import { checkThemeContrast, colorTokens, useTheme } from "@tibeb-ui/themes";
import { Badge } from "@tibeb-ui/ui";
import { InlineCode } from "../components/code-block.js";
import { kebabCase, parseChartPalette } from "../components/color-formats.js";
import {
  PaletteFormatProvider,
  PaletteGrid,
  type PaletteSwatch,
} from "../components/color-palette.js";
import { DocPage, Prose, Section } from "../components/doc-page.js";
import { ScrollRegion } from "../components/scroll-region.js";

const groups: {
  title: string;
  description: string;
  tokens: [token: ThemeColorToken, usage: string][];
}[] = [
  {
    title: "Surfaces",
    description:
      "The page, raised panels and quiet fills, each with the text color that sits on it.",
    tokens: [
      ["background", "The page behind everything."],
      ["foreground", "Body text on the page."],
      ["surface", "Cards, popovers, menus and dialogs."],
      ["surfaceForeground", "Text on surfaces."],
      ["muted", "Hover fills, tracks and inactive tabs."],
      ["mutedForeground", "Secondary text and captions."],
    ],
  },
  {
    title: "Brand",
    description: "The colors that carry the product: main actions, secondary actions and accents.",
    tokens: [
      ["primary", "Main buttons, links and selection."],
      ["primaryForeground", "Text and icons on primary."],
      ["secondary", "Secondary buttons and badges."],
      ["secondaryForeground", "Text on secondary."],
      ["accent", "Highlights and brand moments."],
      ["accentForeground", "Text on accent."],
    ],
  },
  {
    title: "Status",
    description: "Reserved for state. Always pair them with an icon or words, never color alone.",
    tokens: [
      ["success", "Done, saved, healthy."],
      ["successForeground", "Text on success."],
      ["warning", "Needs attention soon."],
      ["warningForeground", "Text on warning."],
      ["destructive", "Errors and actions that delete."],
      ["destructiveForeground", "Text on destructive."],
      ["info", "Neutral notices and tips."],
      ["infoForeground", "Text on info."],
    ],
  },
  {
    title: "Lines and focus",
    description: "Hairlines that divide, outlines that must be seen, and the focus ring.",
    tokens: [
      ["border", "Dividers and card outlines."],
      ["input", "Form control outlines, 3:1 on the page."],
      ["ring", "The keyboard focus ring."],
    ],
  },
];

const chartHues = ["Blue", "Orange", "Aqua", "Yellow", "Magenta", "Green", "Violet", "Red"];

/** The chart colors, read from the charts stylesheet so this page never drifts from it. */
const chartSwatches: PaletteSwatch[] = parseChartPalette(chartStyles).map((values, index) => ({
  name: `chart-${index + 1}`,
  usage: `${chartHues[index] ?? "Series"}, series ${index + 1}.`,
  ...values,
}));

function ContrastTable({ mode }: { mode: ResolvedThemeMode }) {
  const { theme } = useTheme();
  const results = checkThemeContrast(theme).filter((r) => r.mode === mode);
  const passing = results.filter((r) => r.passes).length;

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm">
        <Badge tone={passing === results.length ? "success" : "warning"}>
          {passing} / {results.length} pass
        </Badge>
        <span className="text-muted-foreground">
          {theme.label}, {mode} mode
        </span>
      </p>
      <ScrollRegion label={`Contrast audit, ${mode} mode`} className="max-h-[32rem]">
        <table className="w-full min-w-[36rem] text-sm">
          <caption className="sr-only">WCAG contrast audit for {mode} mode</caption>
          <thead className="sticky top-0 bg-muted">
            <tr>
              <th scope="col" className="px-4 py-2.5 text-start font-medium">
                Pair
              </th>
              <th scope="col" className="px-4 py-2.5 text-start font-medium">
                Used for
              </th>
              <th scope="col" className="px-4 py-2.5 text-end font-medium">
                Ratio
              </th>
              <th scope="col" className="px-4 py-2.5 text-start font-medium">
                Result
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr
                key={`${r.foreground}-${r.background}-${r.canvas ?? "page"}`}
                className="border-t"
              >
                <th scope="row" className="px-4 py-2.5 text-start font-mono text-xs font-normal">
                  {r.foreground} / {r.background}
                </th>
                <td className="px-4 py-2.5">{r.usage}</td>
                <td className="px-4 py-2.5 text-end tabular-nums">
                  {r.ratio === null ? "n/a" : `${r.ratio.toFixed(2)}:1`}
                </td>
                <td className="px-4 py-2.5">
                  {r.passes === null ? (
                    <Badge>Unknown</Badge>
                  ) : r.passes ? (
                    <Badge tone="success">AA ≥ {r.minimum}</Badge>
                  ) : (
                    <Badge tone="destructive">Fails {r.minimum}</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </div>
  );
}

export function ColorsPage() {
  const { theme, resolvedMode } = useTheme();

  return (
    <DocPage
      eyebrow="Foundations"
      title="Colors"
      description={
        <>
          Semantic color roles. Use them through Tailwind utilities such as{" "}
          <InlineCode>bg-primary</InlineCode> and <InlineCode>text-muted-foreground</InlineCode>, or
          as CSS variables such as <InlineCode>var(--tb-primary)</InlineCode>. Select any swatch to
          copy it as a variable, a Tailwind class, hex or OKLCH.
        </>
      }
    >
      <PaletteFormatProvider>
        {groups.map((group) => (
          <Section key={group.title} title={group.title} description={group.description}>
            <PaletteGrid
              swatches={group.tokens.map(([token, usage]) => ({
                name: kebabCase(token),
                usage,
                light: theme.light.colors[token],
                dark: theme.dark.colors[token],
              }))}
            />
          </Section>
        ))}
        <Section
          title="Charts"
          description="Eight categorical colors for data, from @tibeb-ui/charts. Dark mode uses its own steps of the same hues."
        >
          <PaletteGrid swatches={chartSwatches} />
        </Section>
      </PaletteFormatProvider>

      <Section
        title="Soft and emphasis tones"
        description={
          <>
            Each brand and status role has a translucent <InlineCode>-soft</InlineCode> fill and an{" "}
            <InlineCode>-emphasis</InlineCode> text color that keeps AA contrast on that fill. For
            hover states, <InlineCode>-hover</InlineCode> shifts a solid fill away from its text
            color and <InlineCode>-soft-hover</InlineCode> deepens the tint, so hovering never
            lowers contrast.
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {(
            ["primary", "secondary", "accent", "success", "warning", "destructive", "info"] as const
          ).map((tone) => (
            <Badge key={tone} tone={tone} size="lg">
              bg-{tone}-soft · text-{tone}-emphasis
            </Badge>
          ))}
        </div>
      </Section>

      <Section
        title="Accessibility audit"
        description="Live WCAG 2.2 AA check of every token pairing TIBEB components rely on: 4.5:1 for text, 3:1 for control outlines and focus rings. The same audit runs in CI for every preset."
      >
        <ContrastTable mode={resolvedMode} />
        <Prose>
          <p className="text-sm text-muted-foreground">
            Translucent surfaces are measured after compositing over the page background. Colors in
            formats the audit cannot parse (for example <InlineCode>oklch()</InlineCode>) are
            reported as unknown rather than guessed.
          </p>
        </Prose>
      </Section>

      <Section title="All tokens">
        <p className="max-w-content text-sm text-muted-foreground">
          {colorTokens.length} theme color tokens and {chartSwatches.length} chart colors are
          defined for both light and dark mode.
        </p>
      </Section>
    </DocPage>
  );
}
