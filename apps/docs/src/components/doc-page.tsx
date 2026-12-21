import { Button } from "@tibeb-ui/ui";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { adjacentPages } from "../nav.js";
import { href, usePath } from "../router.js";
import { CodeBlock } from "./code-block.js";
import { InstallCommand } from "./install-command.js";

export interface DocPageProps {
  /** The page's group, shown above the title. */
  eyebrow?: string;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
}

export function DocPage({ eyebrow, title, description, children }: DocPageProps) {
  return (
    <article>
      <header className="mb-10 space-y-3">
        {eyebrow ? <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p> : null}
        <div className="flex items-start justify-between gap-4">
          <h1
            id="page-title"
            tabIndex={-1}
            className="scroll-m-24 text-3xl font-semibold tracking-tight outline-none sm:text-4xl"
          >
            {title}
          </h1>
          <PageArrows />
        </div>
        <div className="max-w-content text-base text-balance text-muted-foreground sm:text-lg">
          {description}
        </div>
      </header>
      <div className="space-y-14">{children}</div>
    </article>
  );
}

/** Previous and next page, as compact icon buttons beside the title. */
function PageArrows() {
  const { previous, next } = adjacentPages(usePath());
  return (
    <nav aria-label="Pages" className="hidden shrink-0 items-center gap-1.5 pt-1.5 sm:flex">
      {previous ? (
        <Button asChild variant="secondary" size="icon-sm">
          <a href={href(previous.path)} aria-label={`Previous: ${previous.title}`}>
            <ArrowLeft className="rtl:rotate-180" />
          </a>
        </Button>
      ) : null}
      {next ? (
        <Button asChild variant="secondary" size="icon-sm">
          <a href={href(next.path)} aria-label={`Next: ${next.title}`}>
            <ArrowRight className="rtl:rotate-180" />
          </a>
        </Button>
      ) : null}
    </nav>
  );
}

/** Previous and next page with their names, at the end of every page. */
export function PagePager({ path }: { path: string }) {
  const { previous, next } = adjacentPages(path);
  if (!previous && !next) return null;
  return (
    <nav aria-label="More pages" className="mt-16 flex items-center gap-3">
      {previous ? (
        <Button
          asChild
          variant="secondary"
          size="sm"
          startIcon={<ArrowLeft className="rtl:rotate-180" />}
        >
          <a href={href(previous.path)}>
            <span className="sr-only">Previous: </span>
            {previous.title}
          </a>
        </Button>
      ) : null}
      {next ? (
        <Button
          asChild
          variant="secondary"
          size="sm"
          className="ms-auto"
          endIcon={<ArrowRight className="rtl:rotate-180" />}
        >
          <a href={href(next.path)}>
            <span className="sr-only">Next: </span>
            {next.title}
          </a>
        </Button>
      ) : null}
    </nav>
  );
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export interface SectionProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

export function Section({ title, description, children }: SectionProps) {
  const id = slug(title);
  return (
    <section aria-labelledby={id} className="space-y-5">
      <div className="space-y-2">
        <h2
          id={id}
          data-toc=""
          className="scroll-m-24 text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {title}
        </h2>
        {description ? (
          <div className="max-w-content leading-7 text-muted-foreground">{description}</div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-content space-y-4 leading-7 [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
      {children}
    </div>
  );
}

/**
 * Packages that ship a stylesheet, with the styled packages their components render. Each
 * stylesheet registers its package's classes with Tailwind, so an app imports the whole chain.
 */
const STYLE_DEPENDENCIES: Record<string, string[]> = {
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
};
const STYLE_ORDER = Object.keys(STYLE_DEPENDENCIES);

/** Stylesheets for the given packages and everything they render, in a safe import order. */
function stylesheetsFor(packages: string[]): string[] {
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

function packagesIn(code: string): string[] {
  const names = new Set<string>();
  for (const match of code.matchAll(/from\s+"(@tibeb-ui\/[a-z-]+)"/g)) {
    if (match[1]) names.add(match[1]);
  }
  return [...names];
}

/**
 * The standard "Installation" and "Usage" sections: the packages to add (with the reader's
 * package manager), the stylesheets to import, and the exact import statement.
 */
export function ImportSection({ code }: { code: string }) {
  const packages = packagesIn(code);
  const styled = stylesheetsFor(packages);
  return (
    <>
      {packages.length > 0 ? (
        <Section
          title="Installation"
          description={
            styled.length > 0
              ? "Add the package, then import its styles once in your CSS, after Tailwind and the theme."
              : "Add the package."
          }
        >
          <InstallCommand packages={packages} />
          {styled.length > 0 ? (
            <CodeBlock
              language="css"
              title="globals.css"
              label="Stylesheet imports"
              code={[
                '@import "tailwindcss";',
                '@import "@tibeb-ui/themes/tailwind.css";',
                ...styled.map((name) => `@import "${name}/styles.css";`),
              ].join("\n")}
            />
          ) : null}
        </Section>
      ) : null}
      <Section title="Usage">
        <CodeBlock label="Import" code={code} />
      </Section>
    </>
  );
}

/** The standard "Accessibility" section: what the component handles and what the app must do. */
export function AccessibilityNotes({ items }: { items: ReactNode[] }) {
  return (
    <Section title="Accessibility">
      <ul className="max-w-content list-disc space-y-2 ps-6 leading-7">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </Section>
  );
}
