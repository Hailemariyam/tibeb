import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { createTheme, themePresetNames } from "@tibeb-ui/themes";
import type { Plugin } from "vite";
import { stylesheetsFor } from "../src/components/packages.js";
import { readPages } from "./page-meta.js";

/** Packages that are not published to npm, so examples using them cannot be installed. */
const PRIVATE_PACKAGES = new Set(["@tibeb-ui/template-admin", "@tibeb-ui/docs"]);
/** Every React project already has these. */
const PROVIDED = new Set(["react", "react-dom"]);
const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json";

interface RegistryFile {
  path: string;
  type: "registry:component";
  content: string;
}

interface RegistryItem {
  $schema: string;
  name: string;
  type: "registry:block" | "registry:component" | "registry:theme";
  title: string;
  description: string;
  dependencies?: string[];
  files?: RegistryFile[];
  css?: Record<string, Record<string, never>>;
  cssVars?: Record<string, Record<string, string>>;
  docs?: string;
  categories?: string[];
  meta?: Record<string, string>;
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

/** "@scope/pkg/sub/path" → "@scope/pkg"; "pkg/sub" → "pkg". */
function packageName(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]!;
}

const IMPORT = /(?:import|export)\s[^"']*?from\s+["']([^"']+)["']|import\s+["']([^"']+)["']/g;

function resolveLocal(from: string, specifier: string): string | undefined {
  const base = resolve(dirname(from), specifier.replace(/\.js$/, ""));
  return [".tsx", ".ts", "/index.tsx", "/index.ts"]
    .map((extension) => base + extension)
    .find((candidate) => existsSync(candidate));
}

/** The example and every local file it imports, with the npm packages they use. */
function collect(entry: string): { files: string[]; packages: Set<string> } {
  const files: string[] = [];
  const packages = new Set<string>();
  const visit = (file: string) => {
    if (files.includes(file)) return;
    files.push(file);
    for (const match of readFileSync(file, "utf8").matchAll(IMPORT)) {
      const specifier = match[1] ?? match[2]!;
      if (specifier.startsWith(".")) {
        const local = resolveLocal(file, specifier);
        if (local) visit(local);
      } else {
        packages.add(packageName(specifier));
      }
    }
  };
  visit(entry);
  return { files, packages };
}

/** Relative imports without ".js", which every bundler resolves to the .ts/.tsx file. */
function portable(source: string): string {
  return source.replace(/(from\s+["'])(\.{1,2}\/[^"']+)\.js(["'])/g, "$1$2$3");
}

interface ExampleHome {
  /** Sidebar title of the page that shows the example, such as "Accordion". */
  page: string;
  /** Title of the section around the example. */
  section: string;
  /** The page's one-sentence description. */
  description: string;
  /** The page's route, such as "/components/accordion". */
  path: string;
  /** Shown in a gallery of examples from several pages. */
  gallery: boolean;
}

/** The docs page and section that show each example, read from the page sources. */
function exampleHomes(srcDir: string): Map<string, ExampleHome> {
  const homes = new Map<string, ExampleHome>();
  const pages = readPages(srcDir);
  for (const page of pages) {
    const source = readFileSync(page.file, "utf8");
    // Files such as website-pages.tsx hold several pages: read from this page's function to
    // the next page's, since code samples in the page can contain "export function" too.
    const starts = pages
      .filter((other) => other.file === page.file)
      .map((other) => source.indexOf(`export function ${other.exportName}(`))
      .filter((index) => index >= 0);
    const start = Math.max(0, source.indexOf(`export function ${page.exportName}(`));
    const end = Math.min(...starts.filter((index) => index > start), source.length);
    const body = source.slice(start, end);
    const sections = [...body.matchAll(/<Section[\s\S]*?title="([^"]+)"/g)];
    // Block previews carry their own title; plain examples take the section's. A component's
    // own page wins over the chart gallery, which shows examples from several pages.
    for (const match of body.matchAll(
      /<(Example|BlockPreview|ChartCard)\s+name="([^"]+)"(?:\s+title="([^"]+)")?/g,
    )) {
      const [, tag, name, ownTitle] = match;
      const known = homes.get(name!);
      if (known && !(known.gallery && tag !== "ChartCard")) continue;
      const section =
        (tag === "BlockPreview" ? ownTitle : undefined) ??
        sections.findLast((candidate) => candidate.index < match.index)?.[1] ??
        "";
      homes.set(name!, {
        page: page.title,
        section,
        description: page.description,
        path: page.path,
        gallery: tag === "ChartCard",
      });
    }
  }
  return homes;
}

function humanize(name: string): string {
  const text = name.replace(/[-/]+/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function exampleItems(srcDir: string, siteUrl: string): RegistryItem[] {
  const examplesDir = join(srcDir, "examples");
  const homes = exampleHomes(srcDir);
  const titlesUsed = new Set<string>();
  const items: RegistryItem[] = [];
  for (const entry of walk(examplesDir).sort()) {
    if (!entry.endsWith(".tsx")) continue;
    if (!/export default/.test(readFileSync(entry, "utf8"))) continue;
    const exampleName = relative(examplesDir, entry)
      .split(sep)
      .join("/")
      .replace(/\.tsx$/, "");
    const { files, packages } = collect(entry);
    if ([...packages].some((name) => PRIVATE_PACKAGES.has(name))) continue;
    const dependencies = [...packages].filter((name) => !PROVIDED.has(name)).sort();
    const tibeb = dependencies.filter((name) => name.startsWith("@tibeb-ui/"));
    const home = homes.get(exampleName);
    const file = humanize(exampleName.split("/").pop()!);
    let title = !home
      ? humanize(exampleName)
      : home.gallery
        ? `Chart gallery: ${file}`
        : `${home.page}: ${home.section || file}`;
    // Several examples can share a section, such as the charts in a gallery group.
    if (titlesUsed.has(title)) title = `${title} (${file.toLowerCase()})`;
    titlesUsed.add(title);
    const css = Object.fromEntries(
      [
        "@tibeb-ui/themes/tokens.css",
        "@tibeb-ui/themes/tailwind.css",
        ...stylesheetsFor(tibeb).map((name) => `${name}/styles.css`),
      ].map((path) => [`@import "${path}"`, {}]),
    );
    items.push({
      $schema: ITEM_SCHEMA,
      name: exampleName.replace(/\//g, "-"),
      type: files.length > 1 ? "registry:block" : "registry:component",
      title,
      description: home?.description ? `${title}. ${home.description}` : `${title}.`,
      dependencies,
      // Without a target, the shadcn CLI keeps the path below "components/" and installs into
      // the project's components folder, so files keep their layout and relative imports work.
      files: files.map((file) => ({
        path: `components/tibeb/${relative(examplesDir, file).split(sep).join("/")}`,
        type: "registry:component" as const,
        content: portable(readFileSync(file, "utf8")),
      })),
      css,
      docs: "TIBEB components read the --tb-* theme variables from @tibeb-ui/themes/tokens.css. To switch presets or light and dark mode at run time, wrap your app in ThemeProvider from @tibeb-ui/themes. Docs: https://hailemariyam.github.io/tibeb/",
      categories: [exampleName.split("/")[0]!],
      ...(home ? { meta: { docs: `${siteUrl}#${home.path}` } } : {}),
    });
  }
  return items;
}

/**
 * Every TIBEB preset as a shadcn/ui theme: its palette mapped onto shadcn's CSS variables, so a
 * shadcn project can take TIBEB's colors with one command.
 */
function themeItems(): RegistryItem[] {
  return themePresetNames.map((name) => {
    const theme = createTheme({ preset: name });
    const vars = (mode: "light" | "dark") => {
      const c = theme[mode].colors;
      return {
        background: c.background,
        foreground: c.foreground,
        card: c.surface,
        "card-foreground": c.surfaceForeground,
        popover: c.surface,
        "popover-foreground": c.surfaceForeground,
        primary: c.primary,
        "primary-foreground": c.primaryForeground,
        secondary: c.muted,
        "secondary-foreground": c.foreground,
        muted: c.muted,
        "muted-foreground": c.mutedForeground,
        accent: c.muted,
        "accent-foreground": c.foreground,
        destructive: c.destructive,
        "destructive-foreground": c.destructiveForeground,
        border: c.border,
        input: c.input,
        ring: c.ring,
        "chart-1": c.primary,
        "chart-2": c.accent,
        "chart-3": c.success,
        "chart-4": c.warning,
        "chart-5": c.info,
        sidebar: c.surface,
        "sidebar-foreground": c.surfaceForeground,
        "sidebar-primary": c.primary,
        "sidebar-primary-foreground": c.primaryForeground,
        "sidebar-accent": c.muted,
        "sidebar-accent-foreground": c.foreground,
        "sidebar-border": c.border,
        "sidebar-ring": c.ring,
      };
    };
    return {
      $schema: ITEM_SCHEMA,
      name: `theme-${name}`,
      type: "registry:theme" as const,
      title: `${theme.label} theme`,
      description: `TIBEB's ${name} preset as a shadcn/ui theme, light and dark. The colors pass TIBEB's WCAG 2.2 AA contrast audit.`,
      cssVars: {
        theme: { "font-sans": theme.typography.fontFamily },
        light: { ...vars("light"), radius: theme.shape.radius },
        dark: vars("dark"),
      },
    };
  });
}

/** Every file of the registry, keyed by its path below the site root. */
export function buildRegistry(srcDir: string, siteUrl: string): Map<string, string> {
  const items = [...exampleItems(srcDir, siteUrl), ...themeItems()];
  const files = new Map<string, string>();
  for (const item of items) files.set(`r/${item.name}.json`, `${JSON.stringify(item, null, 2)}\n`);
  const index = {
    $schema: REGISTRY_SCHEMA,
    name: "tibeb",
    homepage: siteUrl,
    items: items.map(({ $schema: _schema, files: itemFiles, ...item }) => ({
      ...item,
      ...(itemFiles ? { files: itemFiles.map(({ content: _content, ...file }) => file) } : {}),
    })),
  };
  files.set("r/registry.json", `${JSON.stringify(index, null, 2)}\n`);
  return files;
}

/**
 * Publishes a shadcn/ui registry under `r/`: every docs example as an item that installs with
 * `npx shadcn add <site>/r/<name>.json`, plus every theme preset as a shadcn theme.
 */
export function registry({ siteUrl }: { siteUrl: string }): Plugin {
  let srcDir = "";
  return {
    name: "tibeb-registry",
    configResolved(config) {
      srcDir = join(config.root, "src");
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = (request.url ?? "").split("?")[0]!.replace(/^\//, "");
        if (!/^r\/[\w.-]+\.json$/.test(path)) {
          next();
          return;
        }
        const file = buildRegistry(srcDir, siteUrl).get(path);
        if (file === undefined) {
          next();
          return;
        }
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.end(file);
      });
    },
    generateBundle() {
      for (const [fileName, source] of buildRegistry(srcDir, siteUrl)) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
