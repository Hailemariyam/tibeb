"use client";

import { useCopyToClipboard } from "@tibeb-ui/hooks";
import { Button, Link, Prose } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ArrowLeft, Check, Link2 } from "lucide-react";
import { useId, type ReactNode } from "react";
import {
  PostCard,
  PostMeta,
  type BlogAuthor,
  type BlogCategory,
  type BlogPost,
  type PostMetaLabels,
} from "./post-card.js";
import {
  formatDate,
  TableOfContents,
  toDateTime,
  WebsitePage,
  type DateInput,
  type TocItem,
} from "./shared.js";

export interface ArticleTag {
  label: string;
  href: string;
}

export interface ArticleLabels extends PostMetaLabels {
  back: string;
  updated: string;
  toc: string;
  copyLink: string;
  copied: string;
  copyFailed: string;
  tags: string;
  related: string;
}

export const defaultArticleLabels: ArticleLabels = {
  back: "All posts",
  updated: "Updated",
  toc: "On this page",
  copyLink: "Copy link",
  copied: "Link copied",
  copyFailed: "Couldn't copy the link",
  tags: "Tags",
  related: "Keep reading",
  minRead: (minutes) => `${minutes} min read`,
};

export interface ArticlePageProps {
  title: ReactNode;
  /** The standfirst: one or two sentences under the title. */
  description?: ReactNode;
  /** The category's display name. */
  category?: ReactNode;
  author?: BlogAuthor;
  publishedAt: DateInput;
  updatedAt?: DateInput;
  /** Reading time in minutes. */
  readingTime?: number;
  /** A decorative image or illustration under the header. */
  cover?: ReactNode;
  /** The article body: headings, paragraphs, lists, figures. Styled with `Prose`. */
  children: ReactNode;
  /**
   * Entries for a table of contents. Each `id` must be on a heading in the body. Shown beside
   * the text on wide screens and above it on narrow ones.
   */
  toc?: readonly TocItem[];
  /** Write the table of contents entry to the URL hash. Defaults to true. */
  syncHash?: boolean;
  /** The blog index, for the back link. */
  backHref?: string;
  tags?: readonly ArticleTag[];
  /** The URL the "Copy link" button copies. Without it, the button is hidden. */
  shareUrl?: string;
  related?: readonly BlogPost[];
  /** Names for the categories of related posts. */
  categories?: readonly BlogCategory[];
  /** Content after the article, such as a newsletter signup. */
  footer?: ReactNode;
  locale?: Intl.LocalesArgument;
  labels?: Partial<ArticleLabels>;
  className?: string;
}

/**
 * An article: header with author and dates, the body in readable type, a table of contents
 * that follows the reader, tags, sharing and related posts.
 */
export function ArticlePage({
  title,
  description,
  category,
  author,
  publishedAt,
  updatedAt,
  readingTime,
  cover,
  children,
  toc = [],
  syncHash = true,
  backHref,
  tags = [],
  shareUrl,
  related = [],
  categories = [],
  footer,
  locale,
  labels: labelsProp,
  className,
}: ArticlePageProps) {
  const labels = { ...defaultArticleLabels, ...labelsProp };
  const titleId = useId();
  const relatedTitleId = useId();
  const hasToc = toc.length > 0;

  return (
    <WebsitePage data-slot="article-page" className={className}>
      <article aria-labelledby={titleId} className="grid gap-10">
        <header className="grid max-w-3xl gap-5">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 justify-self-start text-sm no-underline"
            >
              <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
              {labels.back}
            </Link>
          ) : null}
          {category ? (
            <p className="text-sm font-semibold text-primary-emphasis">{category}</p>
          ) : null}
          <h1
            id={titleId}
            className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance @3xl/page:text-5xl"
          >
            {title}
          </h1>
          {description ? (
            <p className="text-lg text-pretty text-muted-foreground @3xl/page:text-xl">
              {description}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y py-4">
            <div className="grid gap-1">
              <PostMeta
                author={author}
                publishedAt={publishedAt}
                readingTime={readingTime}
                locale={locale}
                size="md"
                labels={labels}
              />
              {updatedAt ? (
                <p className="text-xs text-muted-foreground">
                  {labels.updated}{" "}
                  <time dateTime={toDateTime(updatedAt)}>{formatDate(updatedAt, locale)}</time>
                </p>
              ) : null}
            </div>
            {shareUrl ? <CopyLinkButton url={shareUrl} labels={labels} /> : null}
          </div>
        </header>
        {cover ? (
          <div
            aria-hidden="true"
            className="aspect-[2/1] overflow-hidden rounded-2xl bg-muted *:size-full [&_img]:object-cover"
          >
            {cover}
          </div>
        ) : null}
        <div
          className={cn(
            "grid gap-10",
            hasToc && "@3xl/page:grid-cols-[minmax(0,1fr)_13rem] @3xl/page:gap-12",
          )}
        >
          {hasToc ? (
            <div className="rounded-xl border p-4 @3xl/page:sticky @3xl/page:top-24 @3xl/page:col-start-2 @3xl/page:row-start-1 @3xl/page:self-start @3xl/page:border-0 @3xl/page:p-0 print:hidden">
              <TableOfContents items={toc} title={labels.toc} syncHash={syncHash} />
            </div>
          ) : null}
          <Prose className="@3xl/page:col-start-1 @3xl/page:row-start-1">{children}</Prose>
        </div>
        {tags.length > 0 ? (
          <footer className="grid max-w-3xl gap-3 border-t pt-6">
            <h2 className="text-sm font-semibold">{labels.tags}</h2>
            <ul className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag.href}>
                  <Link
                    unstyled
                    href={tag.href}
                    className="inline-flex rounded-full border px-3 py-1 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {tag.label}
                  </Link>
                </li>
              ))}
            </ul>
          </footer>
        ) : null}
      </article>
      {related.length > 0 ? (
        <section aria-labelledby={relatedTitleId} className="grid gap-6 border-t pt-12">
          <h2 id={relatedTitleId} className="font-heading text-2xl font-semibold">
            {labels.related}
          </h2>
          {/* Three cards go straight to three columns; other counts use two, so no card sits alone. */}
          <ul
            className={cn(
              "grid gap-6",
              related.length % 3 === 0 ? "@3xl/page:grid-cols-3" : "@2xl/page:grid-cols-2",
            )}
          >
            {related.map((post) => (
              <li key={post.id} className="flex">
                <PostCard
                  post={post}
                  categoryLabel={categories.find((entry) => entry.id === post.category)?.label}
                  locale={locale}
                  labels={labels}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {footer}
    </WebsitePage>
  );
}

function CopyLinkButton({ url, labels }: { url: string; labels: ArticleLabels }) {
  const { copied, error, copy } = useCopyToClipboard();
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={() => void copy(url)}>
        {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
        {labels.copyLink}
      </Button>
      <span role="status" className="text-xs text-muted-foreground">
        {copied ? labels.copied : error ? labels.copyFailed : ""}
      </span>
    </div>
  );
}
