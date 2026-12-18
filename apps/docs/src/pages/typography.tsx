import { useTheme } from "@tibeb-ui/themes";
import { InlineCode } from "../components/code-block.js";
import { DocPage, Section } from "../components/doc-page.js";

const scale = [
  { utility: "text-xs", factor: 0.75 },
  { utility: "text-sm", factor: 0.875 },
  { utility: "text-base", factor: 1 },
  { utility: "text-lg", factor: 1.125 },
  { utility: "text-xl", factor: 1.25 },
  { utility: "text-2xl", factor: 1.5 },
  { utility: "text-3xl", factor: 1.875 },
  { utility: "text-4xl", factor: 2.25 },
];

/** Pixels for a CSS length at the browser's default 16px root size. */
function toPixels(length: string): number {
  const value = Number.parseFloat(length);
  return length.endsWith("px") ? value : value * 16;
}

export function TypographyPage() {
  const { theme } = useTheme();
  const { typography } = theme;

  const families = [
    {
      label: "Body",
      utility: "font-sans",
      variable: "--tb-font-sans",
      value: typography.fontFamily,
    },
    {
      label: "Headings",
      utility: "font-heading",
      variable: "--tb-font-heading",
      value: typography.headingFontFamily,
    },
    {
      label: "Code",
      utility: "font-mono",
      variable: "--tb-font-mono",
      value: typography.monoFontFamily,
    },
  ];

  return (
    <DocPage
      eyebrow="Foundations"
      title="Typography"
      description="Font families, the type scale, weights, letter spacing and line height come from the theme. Fallback stacks include Ethiopic-capable fonts so Amharic text renders everywhere."
    >
      <Section title="Font families">
        <div className="grid gap-3">
          {families.map((family) => (
            <div
              key={family.label}
              className="min-w-0 rounded-xl border bg-surface p-5 text-surface-foreground"
            >
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium">{family.label}</p>
                <p className="text-xs text-muted-foreground">
                  <InlineCode>{family.utility}</InlineCode> ·{" "}
                  <InlineCode>{family.variable}</InlineCode>
                </p>
              </div>
              <p className={`${family.utility} text-2xl`}>
                Craftsmanship meets technology · <span lang="am">ጥበብ ከቴክኖሎጂ ጋር</span>
              </p>
              <p className="mt-2 truncate font-mono text-xs text-muted-foreground">
                {family.value}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Type scale"
        description={
          <>
            Every size scales from the base size, <InlineCode>{typography.fontSize}</InlineCode> (
            {toPixels(typography.fontSize)} px). Set <InlineCode>typography.fontSize</InlineCode> to
            make the whole interface larger or smaller without changing spacing.
          </>
        }
      >
        <ul className="divide-y rounded-xl border bg-surface text-surface-foreground">
          {scale.map(({ utility, factor }) => (
            <li
              key={utility}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-3"
            >
              <span className={`${utility} min-w-0 truncate`}>
                Abyssinia Coffee · <span lang="am">አቢሲኒያ ቡና</span>
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                <InlineCode>{utility}</InlineCode> ×{factor} ·{" "}
                {+(toPixels(typography.fontSize) * factor).toFixed(1)} px
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Headings"
        description={
          <>
            Headings use weight {typography.headingWeight} and letter spacing{" "}
            {typography.headingLetterSpacing} in the {theme.label} theme.
          </>
        }
      >
        <div className="space-y-4 rounded-xl border bg-surface p-6 text-surface-foreground">
          <p className="font-heading text-4xl [font-weight:var(--tb-heading-weight)] tracking-[var(--tb-heading-tracking)]">
            Display heading
          </p>
          <p className="font-heading text-3xl [font-weight:var(--tb-heading-weight)] tracking-[var(--tb-heading-tracking)]">
            Page title
          </p>
          <p className="font-heading text-2xl [font-weight:var(--tb-heading-weight)] tracking-[var(--tb-heading-tracking)]">
            Section heading
          </p>
          <p className="font-heading text-lg [font-weight:var(--tb-heading-weight)] tracking-[var(--tb-heading-tracking)]">
            Card title
          </p>
        </div>
      </Section>

      <Section title="Body text">
        <div className="space-y-3 rounded-xl border bg-surface p-6 text-surface-foreground">
          <p className="max-w-content">
            Body copy uses weight {typography.fontWeight}, letter spacing {typography.letterSpacing}{" "}
            and a line height of {typography.lineHeight} for comfortable reading. Keep lines near 65
            characters with <InlineCode>max-w-content</InlineCode>.
          </p>
          <p className="max-w-content text-sm text-muted-foreground">
            Secondary text uses <InlineCode>text-muted-foreground</InlineCode>, which meets AA
            contrast on the background, surfaces and muted fills.
          </p>
          <p lang="am" className="max-w-content">
            ጥበብ ዘመናዊ፣ ውብ እና ሊሰፋ የሚችል የድር መተግበሪያዎችን በፍጥነት ለመገንባት የተዘጋጀ የፊት-ገጽ ምህንድስና መሠረት ነው።
          </p>
        </div>
      </Section>
    </DocPage>
  );
}
