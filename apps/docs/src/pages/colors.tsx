import type { ResolvedThemeMode, ThemeColorToken } from "@tibeb-ui/core";
import { checkThemeContrast, colorTokens, colorVar, useTheme } from "@tibeb-ui/themes";
import { Badge } from "@tibeb-ui/ui";
import { InlineCode } from "../components/code-block.js";
import { DocPage, Prose, Section } from "../components/doc-page.js";
import { ScrollRegion } from "../components/scroll-region.js";

const groups: { title: string; tokens: ThemeColorToken[] }[] = [
  {
    title: "Surfaces",
    tokens: [
      "background",
      "foreground",
      "surface",
      "surfaceForeground",
      "muted",
      "mutedForeground",
    ],
  },
  {
    title: "Brand",
    tokens: [
      "primary",
      "primaryForeground",
      "secondary",
      "secondaryForeground",
      "accent",
      "accentForeground",
    ],
  },
  {
    title: "Status",
    tokens: [
      "success",
      "successForeground",
      "warning",
      "warningForeground",
      "destructive",
      "destructiveForeground",
      "info",
      "infoForeground",
    ],
  },
  { title: "Lines and focus", tokens: ["border", "input", "ring"] },
];

function utilityName(token: ThemeColorToken): string {
  return colorVar(token).replace("--tb-", "");
}

function Swatch({ token, value }: { token: ThemeColorToken; value: string }) {
  return (
    <li className="overflow-hidden rounded-lg border bg-surface text-surface-foreground">
      <div className="h-16 border-b" style={{ background: `var(${colorVar(token)})` }} />
      <div className="space-y-0.5 p-3 text-sm">
        <p className="font-medium">{utilityName(token)}</p>
        <p className="font-mono text-xs text-muted-foreground">{value}</p>
      </div>
    </li>
  );
}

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
  const colors = theme[resolvedMode].colors;

  return (
    <DocPage
      eyebrow="Foundations"
      title="Colors"
      description={
        <>
          Semantic color roles. Use them through Tailwind utilities such as{" "}
          <InlineCode>bg-primary</InlineCode> and <InlineCode>text-muted-foreground</InlineCode>, or
          as CSS variables such as <InlineCode>var(--tb-primary)</InlineCode>.
        </>
      }
    >
      {groups.map((group) => (
        <Section key={group.title} title={group.title}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {group.tokens.map((token) => (
              <Swatch key={token} token={token} value={colors[token]} />
            ))}
          </ul>
        </Section>
      ))}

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
          {colorTokens.length} color tokens are defined for both light and dark mode.
        </p>
      </Section>
    </DocPage>
  );
}
