"use client";

import { Button, Link, Prose } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Printer } from "lucide-react";
import { useId, type ReactNode } from "react";
import { formatDate, TableOfContents, toDateTime, WebsitePage, type DateInput } from "./shared.js";

export interface LegalSection {
  /** The anchor for the section, used by the table of contents and shared links. */
  id: string;
  title: string;
  content: ReactNode;
}

export interface LegalDocument {
  label: ReactNode;
  href: string;
}

export interface LegalLabels {
  eyebrow: string;
  updated: string;
  effective: string;
  contents: string;
  documents: string;
  print: string;
}

export const defaultLegalLabels: LegalLabels = {
  eyebrow: "Legal",
  updated: "Last updated",
  effective: "Effective",
  contents: "Contents",
  documents: "Legal documents",
  print: "Print",
};

export interface LegalPageProps {
  /** Such as "Privacy policy" or "Terms of service". */
  title: ReactNode;
  /** A plain-language summary before the sections. */
  summary?: ReactNode;
  updatedAt: DateInput;
  effectiveAt?: DateInput;
  sections: readonly LegalSection[];
  /** Number the sections, so they can be cited ("see section 4"). Defaults to true. */
  numbered?: boolean;
  /** The other legal documents, for a side navigation. */
  documents?: readonly LegalDocument[];
  /** The `href` of this document in `documents`, marked as the current page. */
  currentHref?: string;
  /** Who to contact with questions, after the last section. */
  contact?: ReactNode;
  /** Show a print button. Defaults to true. */
  printable?: boolean;
  /** Write the contents entry to the URL hash. Defaults to true. */
  syncHash?: boolean;
  locale?: Intl.LocalesArgument;
  labels?: Partial<LegalLabels>;
  className?: string;
}

/**
 * A legal document such as a privacy policy or terms of service: dated, numbered sections with
 * a table of contents, links to the other documents and a print-friendly layout.
 */
export function LegalPage({
  title,
  summary,
  updatedAt,
  effectiveAt,
  sections,
  numbered = true,
  documents = [],
  currentHref,
  contact,
  printable = true,
  syncHash = true,
  locale,
  labels: labelsProp,
  className,
}: LegalPageProps) {
  const labels = { ...defaultLegalLabels, ...labelsProp };
  const titleId = useId();
  const documentsId = useId();
  const heading = (section: LegalSection, index: number) =>
    numbered ? `${index + 1}. ${section.title}` : section.title;

  return (
    <WebsitePage data-slot="legal-page" className={className}>
      <article aria-labelledby={titleId} className="grid gap-10">
        <header className="grid gap-4 border-b pb-8">
          <p className="text-sm font-semibold text-primary-emphasis">{labels.eyebrow}</p>
          <h1
            id={titleId}
            className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance @3xl/page:text-5xl"
          >
            {title}
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>
                {labels.updated}{" "}
                <time dateTime={toDateTime(updatedAt)}>{formatDate(updatedAt, locale)}</time>
              </span>
              {effectiveAt ? (
                <span>
                  {labels.effective}{" "}
                  <time dateTime={toDateTime(effectiveAt)}>{formatDate(effectiveAt, locale)}</time>
                </span>
              ) : null}
            </p>
            {printable ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="print:hidden"
              >
                <Printer aria-hidden="true" />
                {labels.print}
              </Button>
            ) : null}
          </div>
        </header>
        <div className="grid gap-10 @3xl/page:grid-cols-[14rem_minmax(0,1fr)] @3xl/page:gap-14">
          <div className="grid content-start gap-8 @3xl/page:sticky @3xl/page:top-24 @3xl/page:max-h-[calc(100dvh-7rem)] @3xl/page:self-start @3xl/page:overflow-y-auto print:hidden">
            {documents.length > 0 ? (
              <nav aria-labelledby={documentsId} className="grid gap-3 text-sm">
                <p id={documentsId} className="font-semibold">
                  {labels.documents}
                </p>
                <ul className="grid gap-0.5">
                  {documents.map((document) => {
                    const current = document.href === currentHref;
                    return (
                      <li key={document.href}>
                        <Link
                          unstyled
                          href={document.href}
                          aria-current={current ? "page" : undefined}
                          className="block rounded-md px-3 py-1.5 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground"
                        >
                          {document.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ) : null}
            <TableOfContents
              items={sections.map((section, index) => ({
                id: section.id,
                label: heading(section, index),
              }))}
              title={labels.contents}
              syncHash={syncHash}
              className="rounded-xl border p-4 @3xl/page:border-0 @3xl/page:p-0"
            />
          </div>
          <div className="grid content-start gap-10">
            {summary ? (
              <div className="max-w-[70ch] rounded-xl border bg-muted/50 p-5 text-pretty">
                {summary}
              </div>
            ) : null}
            {sections.map((section, index) => (
              <section key={section.id} aria-labelledby={section.id} className="grid gap-4">
                <h2
                  id={section.id}
                  className="scroll-mt-24 font-heading text-xl font-semibold text-balance outline-none"
                >
                  {heading(section, index)}
                </h2>
                <Prose size="sm" className={cn("@3xl/page:text-base @3xl/page:leading-7")}>
                  {section.content}
                </Prose>
              </section>
            ))}
            {contact ? (
              <div className="max-w-[70ch] rounded-xl border p-5 text-sm text-pretty">
                {contact}
              </div>
            ) : null}
          </div>
        </div>
      </article>
    </WebsitePage>
  );
}
