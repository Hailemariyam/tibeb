import { useTheme } from "@tibeb-ui/themes";
import { InlineCode } from "../components/code-block.js";
import { DocPage, Section } from "../components/doc-page.js";

const radii = [
  { utility: "rounded-xs", factor: "× 0.25" },
  { utility: "rounded-sm", factor: "× 0.5" },
  { utility: "rounded-md", factor: "× 0.75" },
  { utility: "rounded-lg", factor: "× 1 (base)" },
  { utility: "rounded-xl", factor: "× 1.5" },
  { utility: "rounded-2xl", factor: "× 2" },
];

const shadows = ["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg", "shadow-xl"];

export function ShapePage() {
  const { theme, resolvedMode } = useTheme();

  return (
    <DocPage
      eyebrow="Foundations"
      title="Shape & elevation"
      description={
        <>
          One base radius drives the whole radius scale, and each preset chooses an elevation style.
          Current base radius: <InlineCode>{theme.shape.radius}</InlineCode> (
          {theme.shape.radiusName}).
        </>
      }
    >
      <Section
        title="Radius scale"
        description="Change the radius in the Customize menu to see every corner update."
      >
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {radii.map(({ utility, factor }) => (
            <li key={utility} className="space-y-2">
              <div
                className={`${utility} h-20 border border-primary/40 bg-primary-soft shadow-xs`}
              />
              <p className="text-sm">
                <InlineCode>{utility}</InlineCode>{" "}
                <span className="text-muted-foreground">{factor}</span>
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Border width"
        description={
          <>
            Every <InlineCode>border</InlineCode> and divider uses{" "}
            <InlineCode>{theme.shape.borderWidth}</InlineCode> from{" "}
            <InlineCode>appearance.borderWidth</InlineCode>. Explicit widths such as{" "}
            <InlineCode>border-2</InlineCode> stay as written.
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border bg-surface p-4 text-sm">Card outline</div>
          <div className="grid h-control-md content-center rounded-md border border-input bg-surface px-3 text-sm text-muted-foreground">
            Input outline
          </div>
          <ul className="divide-y rounded-lg border bg-surface text-sm">
            <li className="px-4 py-2">Dividers</li>
            <li className="px-4 py-2">between rows</li>
          </ul>
        </div>
      </Section>

      <Section
        title="Elevation"
        description={`Shadows for ${resolvedMode} mode. Dark mode uses stronger shadows for the same perceived depth.`}
      >
        <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {shadows.map((utility) => (
            <li key={utility} className="space-y-2">
              <div className={`${utility} h-20 rounded-lg border bg-surface`} />
              <p className="text-sm">
                <InlineCode>{utility}</InlineCode>
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </DocPage>
  );
}
