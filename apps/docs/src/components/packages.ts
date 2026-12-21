// Shared by the docs pages and the build plugins in ../../plugins, so keep it free of React.

/**
 * Packages that ship a stylesheet, with the styled packages their components render. Each
 * stylesheet registers its package's classes with Tailwind, so an app imports the whole chain.
 */
export const STYLE_DEPENDENCIES: Record<string, string[]> = {
  ui: [],
  navigation: ["ui"],
  overlays: ["ui"],
  feedback: ["ui"],
  forms: ["ui", "navigation", "overlays"],
  tables: ["ui"],
  charts: ["ui"],
  "data-display": ["ui"],
  editor: ["ui"],
  dashboard: ["ui", "navigation", "overlays"],
  blocks: ["ui"],
  layouts: ["ui"],
  pages: ["ui", "navigation", "overlays", "feedback", "forms", "tables", "data-display"],
  ai: ["ui", "data-display"],
};
const STYLE_ORDER = Object.keys(STYLE_DEPENDENCIES);

/** Stylesheets for the given packages and everything they render, in a safe import order. */
export function stylesheetsFor(packages: string[]): string[] {
  const needed = new Set<string>();
  const visit = (name: string) => {
    const dependencies = STYLE_DEPENDENCIES[name];
    if (!dependencies || needed.has(name)) return;
    needed.add(name);
    dependencies.forEach(visit);
  };
  packages.forEach((name) => visit(name.replace("@tibeb-ui/", "")));
  return STYLE_ORDER.filter((name) => needed.has(name)).map((name) => `@tibeb-ui/${name}`);
}

/** The `@tibeb-ui/*` packages an import statement (or any code) imports from. */
export function packagesIn(code: string): string[] {
  const names = new Set<string>();
  for (const match of code.matchAll(/from\s+"(@tibeb-ui\/[a-z-]+)"/g)) {
    if (match[1]) names.add(match[1]);
  }
  return [...names];
}
