import {
  createTheme,
  themePresetNames,
  themePresets,
  ThemeScope,
  useTheme,
  type ThemePresetName,
} from "@tibeb/themes";
import { Badge, Button } from "@tibeb/ui";
import { Check } from "lucide-react";
import { useMemo } from "react";
import { CodeBlock, InlineCode } from "../components/code-block.js";
import { DocPage, Prose, Section } from "../components/doc-page.js";
import { useDocsTheme } from "../docs-theme.js";

function PresetCard({ name }: { name: ThemePresetName }) {
  const { resolvedMode } = useTheme();
  const { settings, update } = useDocsTheme();
  const theme = useMemo(() => createTheme({ preset: name }), [name]);
  const preset = themePresets[name];
  const active = settings.preset === name;

  return (
    <ThemeScope
      theme={theme}
      mode={resolvedMode}
      className="flex flex-col gap-4 rounded-xl border bg-background bg-(image:--tb-background-image) p-5"
    >
      <div className="space-y-1">
        <h3 className="text-base">{preset.label}</h3>
        <p className="text-sm text-muted-foreground">{preset.description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-surface p-3 text-surface-foreground backdrop-surface">
        <Button size="sm">Primary</Button>
        <Button size="sm" variant="outline">
          Outline
        </Button>
        <Badge tone="success">Paid</Badge>
        <Badge tone="warning" appearance="outline">
          Due
        </Badge>
      </div>
      <Button
        variant={active ? "soft" : "ghost"}
        size="sm"
        className="self-start"
        aria-pressed={active}
        startIcon={active ? <Check /> : undefined}
        onClick={() => update({ preset: name })}
      >
        {active ? "Active preset" : `Use ${preset.label}`}
      </Button>
    </ThemeScope>
  );
}

export function ThemingPage() {
  const { settings } = useDocsTheme();
  const { mode } = useTheme();

  const appearance = [
    `    mode: "${mode}",`,
    settings.radius !== "preset" ? `    radius: "${settings.radius}",` : null,
    settings.density !== "preset" ? `    density: "${settings.density}",` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const generated = `import { createTheme } from "@tibeb/themes";

export const theme = createTheme({
  preset: "${settings.preset}",
  appearance: {
${appearance}
  },
});`;

  return (
    <DocPage
      eyebrow="Getting started"
      title="Theming"
      description="Change the look of an entire application from one configuration object. Components only read semantic tokens, never hard-coded colors."
    >
      <Section
        title="Create a theme"
        description="Start from a preset and override what your brand needs. Anything you leave out comes from the preset."
      >
        <CodeBlock
          label="Theme configuration"
          code={`import { createTheme } from "@tibeb/themes";

export const myTheme = createTheme({
  preset: "modern-saas",
  appearance: { mode: "light", radius: "medium", density: "comfortable" },
  colors: {
    primary: "#2563EB",
    secondary: "#64748B",
    background: "#F8FAFC",
    foreground: "#0F172A",
    surface: "#FFFFFF",
    border: "#E2E8F0",
  },
  typography: { fontFamily: "Inter" },
});`}
        />
        <Prose>
          <ul className="list-disc space-y-2 ps-6">
            <li>
              Missing foregrounds are derived for you: override <InlineCode>primary</InlineCode> and
              TIBEB picks the most readable <InlineCode>primaryForeground</InlineCode>.
            </li>
            <li>
              Brand colors (primary, secondary, accent and status colors) carry into dark mode
              unless <InlineCode>darkColors</InlineCode> overrides them. Surface colors do not.
            </li>
            <li>
              Run <InlineCode>checkThemeContrast(theme)</InlineCode> to audit a custom theme against
              WCAG 2.2 AA. The Colors page shows the live audit for the active theme.
            </li>
          </ul>
        </Prose>
      </Section>

      <Section
        title="Presets"
        description="Ten starting points. Each preview below is rendered with its own theme through ThemeScope."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {themePresetNames.map((name) => (
            <PresetCard key={name} name={name} />
          ))}
        </div>
      </Section>

      <Section
        title="Your current configuration"
        description="Mirrors the Customize menu and the mode toggle in the header."
      >
        <CodeBlock label="Generated theme configuration" code={generated} />
      </Section>

      <Section title="Light, dark and system modes">
        <CodeBlock
          label="Mode switching"
          code={`import { useTheme } from "@tibeb/themes";

function ModeSwitch() {
  const { mode, resolvedMode, setMode } = useTheme();
  return (
    <button onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}>
      {mode === "system" ? "Following the system" : \`\${mode} mode\`}
    </button>
  );
}`}
        />
        <Prose>
          <p>
            <InlineCode>ThemeProvider</InlineCode> stores the preference in{" "}
            <InlineCode>localStorage</InlineCode>, follows the operating system in{" "}
            <InlineCode>system</InlineCode> mode, keeps other tabs in sync and toggles the{" "}
            <InlineCode>dark</InlineCode> class on <InlineCode>{"<html>"}</InlineCode>.
          </p>
        </Prose>
      </Section>

      <Section title="Scoped themes">
        <CodeBlock
          label="ThemeScope"
          code={`import { createTheme, ThemeScope } from "@tibeb/themes";

const kitchenDisplay = createTheme({ preset: "dashboard" });

<ThemeScope theme={kitchenDisplay} mode="dark" className="bg-background p-6">
  {/* Everything in here uses the dashboard preset in dark mode. */}
</ThemeScope>`}
        />
      </Section>

      <Section title="Safety">
        <Prose>
          <p>
            Theme values are written into a <InlineCode>{"<style>"}</InlineCode> element, so TIBEB
            rejects any value that could close a declaration or the element (for example{" "}
            <InlineCode>;</InlineCode>, <InlineCode>{"}"}</InlineCode> or{" "}
            <InlineCode>{"<"}</InlineCode>). Theme configuration loaded from a database cannot
            inject CSS or markup.
          </p>
        </Prose>
      </Section>
    </DocPage>
  );
}
