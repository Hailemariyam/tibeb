import { CodeBlock } from "./code-block.js";
import type { ReactNode } from "react";

export interface DocPageProps {
  eyebrow?: string;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
}

export function DocPage({ eyebrow, title, description, children }: DocPageProps) {
  return (
    <article>
      <header className="mb-12 space-y-3">
        {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
        <h1 id="page-title" tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          {title}
        </h1>
        <div className="max-w-content text-lg text-muted-foreground">{description}</div>
      </header>
      <div className="space-y-14">{children}</div>
    </article>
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
        <h2 id={id} className="text-xl sm:text-2xl">
          {title}
        </h2>
        {description ? (
          <div className="max-w-content text-muted-foreground">{description}</div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-content space-y-4 leading-7 [&_a]:font-medium [&_a]:text-primary-emphasis [&_a]:underline [&_a]:underline-offset-4">
      {children}
    </div>
  );
}

/** The standard "Import" section: the exact statement to copy. */
export function ImportSection({ code }: { code: string }) {
  return (
    <Section title="Import">
      <CodeBlock label="Import" code={code} />
    </Section>
  );
}

/** The standard "Accessibility" section: what the component handles and what the app must do. */
export function AccessibilityNotes({ items }: { items: ReactNode[] }) {
  return (
    <Section title="Accessibility">
      <ul className="max-w-content list-disc space-y-2 ps-6">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </Section>
  );
}
