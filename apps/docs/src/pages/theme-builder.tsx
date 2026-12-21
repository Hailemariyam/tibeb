import type { ResolvedThemeMode } from "@tibeb-ui/core";
import { Alert, AlertDescription, AlertTitle, toast } from "@tibeb-ui/feedback";
import { ColorPicker, type ColorSwatch } from "@tibeb-ui/forms";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";
import { useConfirm } from "@tibeb-ui/overlays";
import {
  checkThemeContrast,
  createTheme,
  themePresetNames,
  themePresets,
  themeToCss,
  ThemeScope,
  useTheme,
  type Theme,
} from "@tibeb-ui/themes";
import {
  Badge,
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Label,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@tibeb-ui/ui";
import { Check, RotateCcw } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { CodeBlock, InlineCode } from "../components/code-block.js";
import { DocPage, Prose, Section } from "../components/doc-page.js";
import { ScrollRegion } from "../components/scroll-region.js";
import { useDocsTheme } from "../docs-theme.js";
import {
  brandRoles,
  DEFAULT_SETTINGS,
  fontChoices,
  fontSizes,
  themeCode,
  toThemeOptions,
  type BrandRole,
  type DocsThemeSettings,
} from "../theme-config.js";

const roleLabels: Record<BrandRole, { label: string; description: string }> = {
  primary: { label: "Primary", description: "Main actions, links, focus rings and selection." },
  secondary: { label: "Secondary", description: "Supporting actions." },
  accent: { label: "Accent", description: "Highlights and promotional badges." },
  success: { label: "Success", description: "Paid, delivered and saved states." },
  warning: { label: "Warning", description: "Due dates and states that need attention." },
  destructive: { label: "Destructive", description: "Errors and actions that delete." },
  info: { label: "Info", description: "Neutral notices and tips." },
};

// Colors from Ethiopian crafts and landscapes; each is a realistic brand starting point.
const swatches: ColorSwatch[] = [
  { value: "#1D5FD1", label: "Abay blue" },
  { value: "#0A7D4F", label: "Enset green" },
  { value: "#0F766E", label: "Tana teal" },
  { value: "#B4231A", label: "Meskel red" },
  { value: "#B45309", label: "Adey amber" },
  { value: "#6A4CE2", label: "Jacaranda purple" },
  { value: "#3F3A36", label: "Coffee brown" },
  { value: "#9D174D", label: "Kemis magenta" },
];

type Choice<T extends string> = { value: T; label: string };

function SelectSetting<T extends string>({
  label,
  description,
  value,
  options,
  onChange,
}: {
  label: string;
  description?: string;
  value: T;
  options: Choice<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger size="sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  );
}

function ColorSetting({
  role,
  value,
  presetValue,
  onChange,
}: {
  role: BrandRole;
  value: string | undefined;
  presetValue: string;
  onChange: (value: string | undefined) => void;
}) {
  const { label, description } = roleLabels[role];
  return (
    <Field>
      <div className="flex min-h-control-sm items-center justify-between gap-2">
        <FieldLabel>{label}</FieldLabel>
        {value ? (
          <Button
            variant="ghost"
            size="sm"
            startIcon={<RotateCcw />}
            aria-label={`Use the preset ${label.toLowerCase()} color`}
            onClick={() => onChange(undefined)}
          >
            Preset
          </Button>
        ) : null}
      </div>
      <ColorPicker
        value={value ?? presetValue}
        swatches={swatches}
        onValueChange={(next) => onChange(next ?? undefined)}
      />
      <FieldDescription>{description}</FieldDescription>
    </Field>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-4 border-t pt-5 first:border-t-0 first:pt-0">
      <legend className="float-start mb-1 w-full font-heading text-base font-semibold">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

/** A slice of a real screen, so every token shows up in context. */
function PreviewApp() {
  const id = useId();
  return (
    <div className="grid gap-4 bg-background bg-(image:--tb-background-image) p-4 text-foreground sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm text-muted-foreground">Invoice for Abyssinia Coffee</p>
          <h3 className="text-xl">INV-2026-0142</h3>
        </div>
        <Badge tone="warning" appearance="soft">
          Due in 5 days
        </Badge>
      </div>
      <div className="grid gap-4 rounded-lg border bg-surface p-card text-surface-foreground shadow-sm backdrop-surface">
        <Field>
          <FieldLabel>Billing email</FieldLabel>
          <Input type="email" defaultValue="finance@abyssinia-coffee.example" />
          <FieldDescription>Receipts and reminders go to this address.</FieldDescription>
        </Field>
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor={`${id}-reminders`}>Send payment reminders</Label>
          <Switch id={`${id}-reminders`} defaultChecked />
        </div>
        <div className="grid gap-1.5">
          <div className="flex flex-wrap justify-between gap-x-4 text-sm">
            <span id={`${id}-collected`}>Collected</span>
            <span className="text-muted-foreground tabular-nums">ETB 31,525 of 48,500</span>
          </div>
          <Progress value={65} aria-labelledby={`${id}-collected`} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button>Send invoice</Button>
          <Button variant="outline">Save draft</Button>
          <Button variant="soft">Preview PDF</Button>
          <Button variant="destructive">Void</Button>
        </div>
      </div>
      <Alert tone="info">
        <AlertTitle>Reminder scheduled</AlertTitle>
        <AlertDescription>Abyssinia Coffee gets a reminder on 20 December.</AlertDescription>
      </Alert>
      <div className="flex flex-wrap gap-2">
        <Badge tone="success" appearance="soft">
          Paid · 12
        </Badge>
        <Badge tone="destructive" appearance="soft">
          Overdue · 2
        </Badge>
        <Badge tone="accent">Wholesale</Badge>
        <Badge tone="secondary" appearance="outline">
          Net 30
        </Badge>
      </div>
    </div>
  );
}

function ContrastSummary({ theme }: { theme: Theme }) {
  const results = useMemo(() => checkThemeContrast(theme), [theme]);
  const failures = results.filter((result) => result.passes === false);
  const measured = results.filter((result) => result.passes !== null).length;
  return (
    <div className="grid gap-3">
      <p role="status" className="flex items-center gap-2 text-sm font-medium">
        {failures.length === 0 ? (
          <>
            <Badge tone="success" appearance="soft">
              Pass
            </Badge>
            All {measured} contrast checks pass WCAG 2.2 AA in light and dark mode.
          </>
        ) : (
          <>
            <Badge tone="destructive" appearance="soft">
              {failures.length} {failures.length === 1 ? "failure" : "failures"}
            </Badge>
            {failures.length} of {measured} contrast checks fail WCAG 2.2 AA.
          </>
        )}
      </p>
      {failures.length > 0 ? (
        <ScrollRegion label="Failing contrast checks" className="max-h-72 rounded-lg border">
          <table className="w-full text-start text-sm">
            <caption className="sr-only">Contrast checks that fail WCAG 2.2 AA</caption>
            <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 text-start font-medium">
                  Where
                </th>
                <th scope="col" className="px-3 py-2 text-start font-medium">
                  Mode
                </th>
                <th scope="col" className="px-3 py-2 text-end font-medium">
                  Ratio
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {failures.map((failure) => (
                <tr key={`${failure.mode}-${failure.foreground}-${failure.background}`}>
                  <td className="px-3 py-2">
                    {failure.usage}
                    <span className="block text-xs text-muted-foreground">
                      {failure.foreground} on {failure.background}
                    </span>
                  </td>
                  <td className="px-3 py-2 capitalize">{failure.mode}</td>
                  <td className="px-3 py-2 text-end tabular-nums">
                    {failure.ratio?.toFixed(2)}:1
                    <span className="block text-xs text-muted-foreground">
                      needs {failure.minimum}:1
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      ) : null}
    </div>
  );
}

const sameTheme = (a: DocsThemeSettings, b: DocsThemeSettings) =>
  JSON.stringify({ ...a, dir: "ltr" }) === JSON.stringify({ ...b, dir: "ltr" });

export function ThemeBuilderPage() {
  const { settings, update } = useDocsTheme();
  const { resolvedMode } = useTheme();
  const confirm = useConfirm();
  const [draft, setDraft] = useState<DocsThemeSettings>(settings);
  const [previewMode, setPreviewMode] = useState<ResolvedThemeMode>(resolvedMode);
  const change = (patch: Partial<DocsThemeSettings>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const theme = useMemo(
    () =>
      createTheme({
        ...toThemeOptions(draft),
        name: "brand",
        label: "Your brand",
      }),
    [draft],
  );
  const presetTheme = useMemo(() => createTheme({ preset: draft.preset }), [draft.preset]);
  const preset = themePresets[draft.preset];
  const applied = sameTheme(draft, settings);

  const apply = async () => {
    const failures = checkThemeContrast(theme).filter((result) => result.passes === false);
    if (failures.length > 0) {
      const confirmed = await confirm({
        title: "Apply a theme that fails contrast checks?",
        description: `${failures.length} text or control colors are below WCAG 2.2 AA. Some people will not be able to read parts of this site.`,
        confirmLabel: "Apply anyway",
        tone: "destructive",
      });
      if (!confirmed) return;
    }
    update({ ...draft, dir: settings.dir });
    toast.success("Theme applied to the documentation site", {
      description: "Every page now uses it. Reset it from the Customize menu.",
    });
  };

  return (
    <DocPage
      eyebrow="Getting started"
      title="Theme builder"
      description="Brand a whole application from one configuration. Pick colors, type and shape, watch the contrast audit as you go, then copy the code or apply the theme to this site."
    >
      <Section
        title="Build your theme"
        description="The preview is rendered with your theme through ThemeScope. No component is edited: every change is a CSS variable."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={apply} disabled={applied} startIcon={applied ? <Check /> : undefined}>
            {applied ? "Applied to this site" : "Apply to this site"}
          </Button>
          <Button
            variant="outline"
            startIcon={<RotateCcw />}
            onClick={() => setDraft({ ...DEFAULT_SETTINGS, preset: draft.preset })}
          >
            Reset to {preset.label}
          </Button>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="grid gap-6">
            <Group title="Starting point">
              <SelectSetting
                label="Preset"
                description={preset.description}
                value={draft.preset}
                options={themePresetNames.map((name) => ({
                  value: name,
                  label: themePresets[name].label,
                }))}
                onChange={(value) => change({ preset: value })}
              />
            </Group>

            <Group title="Brand colors">
              {brandRoles.slice(0, 3).map((role) => (
                <ColorSetting
                  key={role}
                  role={role}
                  value={draft.colors[role]}
                  presetValue={presetTheme.light.colors[role]}
                  onChange={(value) => {
                    const colors = { ...draft.colors };
                    if (value) colors[role] = value.toUpperCase();
                    else delete colors[role];
                    change({ colors });
                  }}
                />
              ))}
            </Group>

            <Group title="Status colors">
              {brandRoles.slice(3).map((role) => (
                <ColorSetting
                  key={role}
                  role={role}
                  value={draft.colors[role]}
                  presetValue={presetTheme.light.colors[role]}
                  onChange={(value) => {
                    const colors = { ...draft.colors };
                    if (value) colors[role] = value.toUpperCase();
                    else delete colors[role];
                    change({ colors });
                  }}
                />
              ))}
            </Group>

            <Group title="Typography">
              <SelectSetting
                label="Font"
                value={draft.font}
                options={Object.entries(fontChoices).map(([value, choice]) => ({
                  value: value as DocsThemeSettings["font"],
                  label: choice.label,
                }))}
                onChange={(value) => change({ font: value })}
              />
              <SelectSetting
                label="Base text size"
                description="Every text size scales from it; spacing stays the same."
                value={draft.fontSize}
                options={fontSizes.map((size) => ({ value: size.value, label: size.label }))}
                onChange={(value) => change({ fontSize: value })}
              />
              <SelectSetting
                label="Heading weight"
                value={draft.headingWeight}
                options={[
                  { value: "preset", label: `Preset (${preset.typography.headingWeight})` },
                  { value: "500", label: "Medium (500)" },
                  { value: "600", label: "Semibold (600)" },
                  { value: "700", label: "Bold (700)" },
                ]}
                onChange={(value) => change({ headingWeight: value })}
              />
            </Group>

            <Group title="Shape and density">
              <SelectSetting
                label="Corner radius"
                value={draft.radius}
                options={[
                  { value: "preset", label: `Preset (${preset.radius})` },
                  { value: "none", label: "None" },
                  { value: "small", label: "Small" },
                  { value: "medium", label: "Medium" },
                  { value: "large", label: "Large" },
                  { value: "xl", label: "Extra large" },
                ]}
                onChange={(value) => change({ radius: value })}
              />
              <SelectSetting
                label="Border width"
                value={draft.borderWidth}
                options={[
                  { value: "1px", label: "1 px" },
                  { value: "2px", label: "2 px" },
                ]}
                onChange={(value) => change({ borderWidth: value })}
              />
              <SelectSetting
                label="Elevation"
                value={draft.elevation}
                options={[
                  { value: "preset", label: `Preset (${preset.elevation})` },
                  { value: "flat", label: "Flat" },
                  { value: "soft", label: "Soft" },
                  { value: "raised", label: "Raised" },
                ]}
                onChange={(value) => change({ elevation: value })}
              />
              <SelectSetting
                label="Density"
                value={draft.density}
                options={[
                  { value: "preset", label: `Preset (${preset.density})` },
                  { value: "compact", label: "Compact" },
                  { value: "comfortable", label: "Comfortable" },
                  { value: "spacious", label: "Spacious" },
                ]}
                onChange={(value) => change({ density: value })}
              />
            </Group>
          </div>

          <div className="grid gap-4 lg:sticky lg:top-[calc(var(--tb-header-height)+1.5rem)]">
            <Tabs
              variant="segmented"
              value={previewMode}
              onValueChange={(value) => setPreviewMode(value as ResolvedThemeMode)}
            >
              <TabsList aria-label="Preview mode">
                <TabsTrigger value="light">Light</TabsTrigger>
                <TabsTrigger value="dark">Dark</TabsTrigger>
              </TabsList>
              {(["light", "dark"] as const).map((mode) => (
                <TabsContent key={mode} value={mode}>
                  <ThemeScope
                    theme={theme}
                    mode={mode}
                    className="overflow-hidden rounded-xl border"
                  >
                    <PreviewApp />
                  </ThemeScope>
                </TabsContent>
              ))}
            </Tabs>
            <ContrastSummary theme={theme} />
          </div>
        </div>
      </Section>

      <Section
        title="Export"
        description="Use the TypeScript with ThemeProvider, or the CSS on its own (for example in a server-rendered page)."
      >
        <Tabs defaultValue="ts">
          <TabsList aria-label="Export format">
            <TabsTrigger value="ts">TypeScript</TabsTrigger>
            <TabsTrigger value="css">CSS</TabsTrigger>
          </TabsList>
          <TabsContent value="ts">
            <CodeBlock label="Theme configuration" code={themeCode(draft)} />
          </TabsContent>
          <TabsContent value="css">
            <CodeBlock label="Theme CSS variables" code={themeToCss(theme)} />
          </TabsContent>
        </Tabs>
        <Prose>
          <p>
            Missing foregrounds are derived for readable contrast, and brand colors carry into dark
            mode, lightened just enough to read on the dark background. To tune dark mode yourself,
            add <InlineCode>darkColors</InlineCode> to the generated code.
          </p>
        </Prose>
      </Section>
    </DocPage>
  );
}
