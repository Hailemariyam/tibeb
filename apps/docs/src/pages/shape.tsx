import { useTheme } from "@tibeb/themes";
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
              <div className={`${utility} h-20 border-2 border-primary bg-primary-soft`} />
              <p className="text-sm">
                <InlineCode>{utility}</InlineCode>{" "}
                <span className="text-muted-foreground">{factor}</span>
              </p>
            </li>
          ))}
        </ul>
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
