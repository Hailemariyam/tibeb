"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { Button, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Section, SectionHeader, type SectionTone } from "../section/section.js";

export interface PortfolioItem {
  id: string;
  title: string;
  /** The case study's page, followed through `LinkProvider`. */
  href: string;
  /** Who the work was for. */
  client?: string;
  /** The kind of work, used by the filter: "Branding", "Mobile app". */
  category: string;
  summary?: string;
  /** Outcomes in a few words each: "2× faster checkout". */
  results?: readonly string[];
  /** An image or illustration; decorative, because the title names the project. */
  cover?: ReactNode;
}

export interface PortfolioLabels {
  filter: string;
  all: string;
  count: (count: number) => string;
  results: string;
}

export const defaultPortfolioLabels: PortfolioLabels = {
  filter: "Filter projects",
  all: "All work",
  count: (count) => (count === 1 ? "1 project" : `${count} projects`),
  results: "Results",
};

export interface PortfolioSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  items: readonly PortfolioItem[];
  /** Show category filters. Defaults to true when there is more than one category. */
  filterable?: boolean;
  /** The selected category, or `null` for all (controlled). */
  category?: string | null;
  defaultCategory?: string | null;
  onCategoryChange?: (category: string | null) => void;
  tone?: SectionTone;
  labels?: Partial<PortfolioLabels>;
}

/** Selected work or case studies in a grid, with optional filters by kind of work. */
export function PortfolioSection({
  eyebrow,
  title,
  description,
  items,
  filterable,
  category: categoryProp,
  defaultCategory = null,
  onCategoryChange,
  tone,
  labels: labelsProp,
  ...props
}: PortfolioSectionProps) {
  const labels = { ...defaultPortfolioLabels, ...labelsProp };
  const titleId = useId();
  const [category, setCategory] = useControllableState<string | null>({
    value: categoryProp,
    defaultValue: defaultCategory,
    onChange: onCategoryChange,
  });
  const categories = [...new Set(items.map((item) => item.category))];
  const showFilters = (filterable ?? categories.length > 1) && categories.length > 0;
  const visible = category === null ? items : items.filter((item) => item.category === category);

  return (
    <Section
      aria-labelledby={titleId}
      data-slot="portfolio-section"
      tone={tone}
      width="wide"
      {...props}
    >
      <div className="grid gap-10 @3xl/section:gap-14">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId={titleId}
        />
        {showFilters ? (
          <div className="grid justify-items-center gap-3">
            <div
              role="group"
              aria-label={labels.filter}
              className="flex flex-wrap justify-center gap-2"
            >
              {[
                { id: null, label: labels.all },
                ...categories.map((id) => ({ id, label: id })),
              ].map((entry) => (
                <Button
                  key={entry.id ?? "all"}
                  size="sm"
                  variant={category === entry.id ? "primary" : "outline"}
                  aria-pressed={category === entry.id}
                  onClick={() => setCategory(entry.id)}
                  className="rounded-full"
                >
                  {entry.label}
                </Button>
              ))}
            </div>
            <p role="status" className="text-sm text-muted-foreground">
              {labels.count(visible.length)}
            </p>
          </div>
        ) : null}
        <ul className="grid gap-6 @2xl/section:grid-cols-2 @5xl/section:grid-cols-3">
          {visible.map((item) => (
            <li key={item.id} className="flex">
              <PortfolioCard item={item} resultsLabel={labels.results} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

function PortfolioCard({ item, resultsLabel }: { item: PortfolioItem; resultsLabel: string }) {
  const titleId = useId();
  return (
    <article
      aria-labelledby={titleId}
      className="relative flex w-full flex-col overflow-hidden rounded-2xl border bg-surface text-surface-foreground shadow-xs transition-shadow hover:shadow-md has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
    >
      {item.cover ? (
        <div
          aria-hidden="true"
          className="aspect-[4/3] overflow-hidden bg-muted *:size-full [&_img]:object-cover"
        >
          {item.cover}
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-xs font-semibold tracking-wide text-primary-emphasis uppercase">
          {item.category}
          {item.client ? (
            <span className="font-medium text-muted-foreground normal-case"> · {item.client}</span>
          ) : null}
        </p>
        <h3 id={titleId} className="font-heading text-lg leading-snug font-semibold text-balance">
          <Link
            unstyled
            href={item.href}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {item.title}
          </Link>
        </h3>
        {item.summary ? (
          <p className="text-sm text-pretty text-muted-foreground">{item.summary}</p>
        ) : null}
        {item.results && item.results.length > 0 ? (
          <ul aria-label={resultsLabel} className={cn("mt-auto flex flex-wrap gap-2 pt-2")}>
            {item.results.map((result) => (
              <li
                key={result}
                className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success-emphasis"
              >
                {result}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
