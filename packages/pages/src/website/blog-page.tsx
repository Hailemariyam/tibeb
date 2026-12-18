"use client";

import { Alert, AlertActions, AlertDescription, AlertTitle, EmptyState } from "@tibeb-ui/feedback";
import { useControllableState } from "@tibeb-ui/hooks";
import { Pagination, type PaginationLabels } from "@tibeb-ui/navigation";
import { Button, Input, Skeleton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Search, SearchX } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { PostCard, type BlogCategory, type BlogPost, type PostMetaLabels } from "./post-card.js";
import { PageIntro, WebsitePage } from "./shared.js";

export interface BlogLabels extends PostMetaLabels {
  eyebrow: string;
  title: string;
  description: string;
  search: string;
  searchPlaceholder: string;
  categories: string;
  all: string;
  latest: string;
  results: string;
  count: (count: number) => string;
  loading: string;
  noResults: string;
  noResultsDescription: string;
  clearFilters: string;
  empty: string;
  emptyDescription: string;
  error: string;
  retry: string;
  pagination?: Partial<PaginationLabels>;
}

export const defaultBlogLabels: BlogLabels = {
  eyebrow: "Blog",
  title: "Notes from the team",
  description: "Product news, guides and what we learn along the way.",
  search: "Search posts",
  searchPlaceholder: "Search posts",
  categories: "Categories",
  all: "All",
  latest: "Latest posts",
  results: "Results",
  count: (count) => (count === 1 ? "1 post" : `${count.toLocaleString()} posts`),
  loading: "Loading posts…",
  noResults: "No posts match",
  noResultsDescription: "Try another word, or look in all categories.",
  clearFilters: "Clear filters",
  empty: "No posts yet",
  emptyDescription: "The first one is on its way.",
  error: "Posts couldn't load",
  retry: "Try again",
  minRead: (minutes) => `${minutes} min read`,
};

export interface BlogPageProps {
  /**
   * The posts, newest first. The page searches, filters and pages them itself; with `manual`,
   * pass only the current page's posts.
   */
  posts: readonly BlogPost[];
  categories?: readonly BlogCategory[];
  /** A post shown large above the list while no search or category is applied. */
  featured?: BlogPost;
  /** Posts per page. Defaults to 9. */
  pageSize?: number;
  /** The search text (controlled). */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** The category id, or `null` for all (controlled). */
  category?: string | null;
  defaultCategory?: string | null;
  onCategoryChange?: (category: string | null) => void;
  /** The page, from 1 (controlled). */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /**
   * The app searches, filters and pages on the server: `posts` is the current page and
   * `totalPosts` the number of matching posts. React to the change callbacks to fetch.
   */
  manual?: boolean;
  totalPosts?: number;
  loading?: boolean;
  /** A message when posts couldn't load. Shown with a retry button when `onRetry` is set. */
  error?: string | null;
  onRetry?: () => void;
  /** Page URLs for crawlable pagination links. */
  getPageHref?: (page: number) => string;
  /** Content after the list, such as a newsletter signup. */
  footer?: ReactNode;
  locale?: Intl.LocalesArgument;
  labels?: Partial<BlogLabels>;
  className?: string;
}

function matches(post: BlogPost, query: string, categoryLabel: string | undefined): boolean {
  return [post.title, post.excerpt, post.author?.name, categoryLabel].some((text) =>
    text?.toLocaleLowerCase().includes(query),
  );
}

/**
 * A blog index: a featured post, category filters, search, a grid of posts and pagination.
 * Works on a full list in the browser, or page by page from a server with `manual`.
 */
export function BlogPage({
  posts,
  categories = [],
  featured,
  pageSize = 9,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  category: categoryProp,
  defaultCategory = null,
  onCategoryChange,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  manual = false,
  totalPosts,
  loading = false,
  error,
  onRetry,
  getPageHref,
  footer,
  locale,
  labels: labelsProp,
  className,
}: BlogPageProps) {
  const labels = { ...defaultBlogLabels, ...labelsProp };
  const titleId = useId();
  const listTitleId = useId();
  const listHeading = useRef<HTMLHeadingElement>(null);
  const [query, setQuery] = useControllableState({
    value: queryProp,
    defaultValue: defaultQuery,
    onChange: onQueryChange,
  });
  const [category, setCategory] = useControllableState<string | null>({
    value: categoryProp,
    defaultValue: defaultCategory,
    onChange: onCategoryChange,
  });
  const [page, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });

  const categoryLabel = (id: string | undefined) =>
    categories.find((entry) => entry.id === id)?.label;
  const search = query.trim().toLocaleLowerCase();
  const filtering = search !== "" || category !== null;

  let list: readonly BlogPost[];
  let total: number;
  if (manual) {
    list = posts;
    total = totalPosts ?? posts.length;
  } else {
    const filtered = posts.filter(
      (post) =>
        (category === null || post.category === category) &&
        (search === "" || matches(post, search, categoryLabel(post.category))),
    );
    // The featured post sits above the list, so it isn't repeated below it.
    list = filtering ? filtered : filtered.filter((post) => post.id !== featured?.id);
    total = list.length;
  }
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const visible = manual ? list : list.slice((current - 1) * pageSize, current * pageSize);
  const showFeatured = featured && !filtering && current === 1 && !error;

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  const changeCategory = (value: string | null) => {
    setCategory(value);
    setPage(1);
  };
  const clearFilters = () => {
    setQuery("");
    setCategory(null);
    setPage(1);
  };
  const changePage = (value: number) => {
    setPage(value);
    // The list changes above the pagination: start reading the new page from its heading.
    listHeading.current?.focus();
  };

  let results: ReactNode;
  if (error) {
    results = (
      <Alert tone="destructive">
        <AlertTitle>{labels.error}</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        {onRetry ? (
          <AlertActions>
            <Button variant="outline" size="sm" onClick={onRetry}>
              {labels.retry}
            </Button>
          </AlertActions>
        ) : null}
      </Alert>
    );
  } else if (loading) {
    results = (
      <ul aria-hidden="true" className="grid gap-6 @2xl/page:grid-cols-2 @4xl/page:grid-cols-3">
        {Array.from({ length: Math.min(pageSize, 6) }, (_, index) => (
          <li key={index} className="grid gap-4 rounded-2xl border p-5">
            <Skeleton className="aspect-[16/9] w-full" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </li>
        ))}
      </ul>
    );
  } else if (visible.length === 0) {
    results = filtering ? (
      <EmptyState
        level={3}
        variant="dashed"
        icon={<SearchX />}
        title={labels.noResults}
        description={labels.noResultsDescription}
        actions={
          <Button variant="outline" onClick={clearFilters}>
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
    );
  } else {
    results = (
      <ul className="grid gap-6 @2xl/page:grid-cols-2 @4xl/page:grid-cols-3">
        {visible.map((post) => (
          <li key={post.id} className="flex">
            <PostCard
              post={post}
              categoryLabel={categoryLabel(post.category)}
              locale={locale}
              labels={labels}
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <WebsitePage data-slot="blog-page" aria-labelledby={titleId} width="wide" className={className}>
      <PageIntro
        titleId={titleId}
        eyebrow={labels.eyebrow}
        title={labels.title}
        description={labels.description}
      />
      {showFeatured ? (
        <PostCard
          post={featured}
          variant="featured"
          level={2}
          categoryLabel={categoryLabel(featured.category)}
          locale={locale}
          labels={labels}
        />
      ) : null}
      <section aria-labelledby={listTitleId} className="grid gap-6">
        <div className="grid gap-4 @3xl/page:grid-cols-[minmax(0,1fr)_18rem] @3xl/page:items-center">
          {categories.length > 0 ? (
            <div role="group" aria-label={labels.categories} className="flex flex-wrap gap-2">
              {[{ id: null, label: labels.all }, ...categories].map((entry) => (
                <Button
                  key={entry.id ?? "all"}
                  size="sm"
                  variant={category === entry.id ? "primary" : "outline"}
                  aria-pressed={category === entry.id}
                  onClick={() => changeCategory(entry.id)}
                  className="rounded-full"
                >
                  {entry.label}
                </Button>
              ))}
            </div>
          ) : (
            <div />
          )}
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label={labels.search}
              placeholder={labels.searchPlaceholder}
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              className="ps-9"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b pb-3">
          <h2
            id={listTitleId}
            ref={listHeading}
            tabIndex={-1}
            className="scroll-mt-24 font-heading text-2xl font-semibold outline-none"
          >
            {filtering ? labels.results : labels.latest}
          </h2>
          <p role="status" className="text-sm text-muted-foreground">
            {loading ? labels.loading : error ? "" : labels.count(total)}
          </p>
        </div>
        <div aria-busy={loading || undefined}>{results}</div>
        {!error && !loading && totalPages > 1 ? (
          <Pagination
            totalPages={totalPages}
            page={current}
            onPageChange={changePage}
            className={cn("justify-self-center")}
            {...(getPageHref ? { getPageHref } : {})}
            {...(labels.pagination ? { labels: labels.pagination } : {})}
          />
        ) : null}
      </section>
      {footer}
    </WebsitePage>
  );
}
