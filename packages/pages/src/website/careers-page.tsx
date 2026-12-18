"use client";

import { EmptyState } from "@tibeb-ui/feedback";
import {
  Button,
  Input,
  Link,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ChevronRight, Search, SearchX } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { formatDate, PageIntro, toDateTime, WebsitePage, type DateInput } from "./shared.js";

export interface JobOpening {
  id: string;
  title: string;
  /** The job's page, followed through `LinkProvider`. */
  href: string;
  department: string;
  location: string;
  /** Such as "Full-time" or "Contract". */
  employmentType?: string;
  /** Such as "Remote", "Hybrid" or "On site". */
  workplace?: string;
  /** Such as "ETB 90,000–120,000 a month". */
  salary?: string;
  postedAt?: DateInput;
}

export interface CareersFilters {
  query: string;
  /** `null` for all departments. */
  department: string | null;
  /** `null` for all locations. */
  location: string | null;
}

export interface CareersLabels {
  eyebrow: string;
  title: string;
  description: string;
  openings: string;
  search: string;
  searchPlaceholder: string;
  department: string;
  allDepartments: string;
  location: string;
  allLocations: string;
  count: (count: number) => string;
  noResults: string;
  noResultsDescription: string;
  clearFilters: string;
  empty: string;
  emptyDescription: string;
  posted: string;
  generalTitle: string;
  generalDescription: string;
  generalAction: string;
}

export const defaultCareersLabels: CareersLabels = {
  eyebrow: "Careers",
  title: "Do the best work of your career",
  description: "Small teams, real ownership and work that matters to the people who use it.",
  openings: "Open positions",
  search: "Search roles",
  searchPlaceholder: "Search roles",
  department: "Department",
  allDepartments: "All departments",
  location: "Location",
  allLocations: "All locations",
  count: (count) => (count === 1 ? "1 open position" : `${count} open positions`),
  noResults: "No roles match",
  noResultsDescription: "Try another word, department or location.",
  clearFilters: "Clear filters",
  empty: "No open roles right now",
  emptyDescription: "New roles open often. Send a general application and we'll be in touch.",
  posted: "Posted",
  generalTitle: "Don't see your role?",
  generalDescription: "Send us your CV and tell us what you'd like to work on.",
  generalAction: "Send a general application",
};

export interface CareersPageProps {
  jobs: readonly JobOpening[];
  /** Filters to start with. */
  defaultFilters?: Partial<CareersFilters>;
  /** Called when the search or a filter changes, for analytics or the URL. */
  onFiltersChange?: (filters: CareersFilters) => void;
  /** Where to apply when no role fits. */
  generalApplicationHref?: string;
  /** Content between the introduction and the openings: values, benefits, photos. */
  children?: ReactNode;
  locale?: Intl.LocalesArgument;
  labels?: Partial<CareersLabels>;
  className?: string;
}

const ALL = "__all";

function unique(values: readonly string[]): string[] {
  return [...new Set(values)];
}

/**
 * A careers page: an introduction, your own content about working there, and the open roles
 * grouped by department with search and filters.
 */
export function CareersPage({
  jobs,
  defaultFilters,
  onFiltersChange,
  generalApplicationHref,
  children,
  locale,
  labels: labelsProp,
  className,
}: CareersPageProps) {
  const labels = { ...defaultCareersLabels, ...labelsProp };
  const titleId = useId();
  const openingsId = useId();
  const [filters, setFilters] = useState<CareersFilters>({
    query: "",
    department: null,
    location: null,
    ...defaultFilters,
  });
  const departments = unique(jobs.map((job) => job.department));
  const locations = unique(jobs.map((job) => job.location));

  const update = (next: Partial<CareersFilters>) => {
    const value = { ...filters, ...next };
    setFilters(value);
    onFiltersChange?.(value);
  };

  const search = filters.query.trim().toLocaleLowerCase();
  const filtering = search !== "" || filters.department !== null || filters.location !== null;
  const matches = jobs.filter(
    (job) =>
      (filters.department === null || job.department === filters.department) &&
      (filters.location === null || job.location === filters.location) &&
      (search === "" ||
        [job.title, job.department, job.location, job.workplace, job.employmentType].some((text) =>
          text?.toLocaleLowerCase().includes(search),
        )),
  );
  const groups = unique(matches.map((job) => job.department)).map((department) => ({
    department,
    jobs: matches.filter((job) => job.department === department),
  }));

  return (
    <WebsitePage data-slot="careers-page" aria-labelledby={titleId} className={className}>
      <PageIntro
        titleId={titleId}
        eyebrow={labels.eyebrow}
        title={labels.title}
        description={labels.description}
      />
      {children}
      <section aria-labelledby={openingsId} className="grid gap-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id={openingsId} className="font-heading text-2xl font-semibold @3xl/page:text-3xl">
            {labels.openings}
          </h2>
          <p role="status" className="text-sm text-muted-foreground">
            {labels.count(matches.length)}
          </p>
        </div>
        <div className="grid gap-3 @2xl/page:grid-cols-[minmax(0,1fr)_13rem_13rem]">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label={labels.search}
              placeholder={labels.searchPlaceholder}
              value={filters.query}
              onChange={(event) => update({ query: event.target.value })}
              className="ps-9"
            />
          </div>
          <FilterSelect
            label={labels.department}
            allLabel={labels.allDepartments}
            options={departments}
            value={filters.department}
            onChange={(department) => update({ department })}
          />
          <FilterSelect
            label={labels.location}
            allLabel={labels.allLocations}
            options={locations}
            value={filters.location}
            onChange={(location) => update({ location })}
          />
        </div>
        {groups.length === 0 ? (
          filtering ? (
            <EmptyState
              level={3}
              variant="dashed"
              icon={<SearchX />}
              title={labels.noResults}
              description={labels.noResultsDescription}
              actions={
                <Button
                  variant="outline"
                  onClick={() => update({ query: "", department: null, location: null })}
                >
                  {labels.clearFilters}
                </Button>
              }
            />
          ) : (
            <EmptyState
              level={3}
              variant="dashed"
              title={labels.empty}
              description={labels.emptyDescription}
            />
          )
        ) : (
          <div className="grid gap-10">
            {groups.map((group) => (
              <JobGroup
                key={group.department}
                department={group.department}
                jobs={group.jobs}
                locale={locale}
                labels={labels}
              />
            ))}
          </div>
        )}
        {generalApplicationHref ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-muted/50 p-6">
            <div className="grid gap-1">
              <h2 className="font-semibold">{labels.generalTitle}</h2>
              <p className="text-sm text-muted-foreground">{labels.generalDescription}</p>
            </div>
            <Button asChild variant="outline">
              <Link unstyled href={generalApplicationHref}>
                {labels.generalAction}
              </Link>
            </Button>
          </div>
        ) : null}
      </section>
    </WebsitePage>
  );
}

function FilterSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  allLabel: string;
  options: readonly string[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <Select value={value ?? ALL} onValueChange={(next) => onChange(next === ALL ? null : next)}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function JobGroup({
  department,
  jobs,
  locale,
  labels,
}: {
  department: string;
  jobs: readonly JobOpening[];
  locale: Intl.LocalesArgument;
  labels: CareersLabels;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="grid gap-3">
      <h3 id={titleId} className="flex items-baseline gap-2 font-heading text-lg font-semibold">
        {department}
        <span className="text-sm font-normal text-muted-foreground">{jobs.length}</span>
      </h3>
      <ul className="divide-y rounded-2xl border bg-surface text-surface-foreground">
        {jobs.map((job) => (
          <li
            key={job.id}
            className="relative flex items-center gap-4 p-4 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-muted/50 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring @lg/page:px-5"
          >
            <div className="grid min-w-0 flex-1 gap-1">
              <Link
                unstyled
                href={job.href}
                className="font-medium outline-none after:absolute after:inset-0 after:content-['']"
              >
                {job.title}
              </Link>
              <JobFacts job={job} className="text-sm text-muted-foreground" />
            </div>
            <div className="hidden shrink-0 text-end text-sm @2xl/page:grid">
              {job.salary ? <span className="font-medium">{job.salary}</span> : null}
              {job.postedAt ? (
                <span className="text-muted-foreground">
                  {labels.posted}{" "}
                  <time dateTime={toDateTime(job.postedAt)}>
                    {formatDate(job.postedAt, locale)}
                  </time>
                </span>
              ) : null}
            </div>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground rtl:rotate-180"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Location, employment type and workplace, separated by dots. */
export function JobFacts({ job, className }: { job: JobOpening; className?: string }) {
  const facts = [job.location, job.employmentType, job.workplace].filter(Boolean);
  return (
    <p className={cn("flex flex-wrap gap-x-2", className)}>
      {facts.map((fact, index) => (
        <span key={fact} className="flex gap-2">
          {index > 0 ? <span aria-hidden="true">·</span> : null}
          {fact}
        </span>
      ))}
    </p>
  );
}
