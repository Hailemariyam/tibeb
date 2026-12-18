import { Avatar, AvatarFallback, AvatarImage, getInitials, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useId, type ReactNode } from "react";
import { formatDate, toDateTime, type DateInput } from "./shared.js";

export interface BlogAuthor {
  name: string;
  role?: string;
  /** A photo URL. Initials are shown without one. */
  avatarSrc?: string;
}

export interface BlogCategory {
  id: string;
  label: string;
}

export interface BlogPost {
  id: string;
  title: string;
  /** The article's URL, followed through `LinkProvider`. */
  href: string;
  excerpt?: string;
  /** A category id from the page's `categories`. */
  category?: string;
  author?: BlogAuthor;
  publishedAt: DateInput;
  /** Reading time in minutes. */
  readingTime?: number;
  /**
   * An image or illustration. It is decorative (hidden from screen readers), because the
   * title already says what the post is about.
   */
  cover?: ReactNode;
}

export interface PostMetaLabels {
  minRead: (minutes: number) => string;
}

export const defaultPostMetaLabels: PostMetaLabels = {
  minRead: (minutes) => `${minutes} min read`,
};

export interface PostMetaProps {
  author?: BlogAuthor | undefined;
  publishedAt: DateInput;
  readingTime?: number | undefined;
  locale?: Intl.LocalesArgument;
  /** `md` also shows the author's role. */
  size?: "sm" | "md";
  labels?: Partial<PostMetaLabels>;
  className?: string;
}

/** Author, date and reading time. */
export function PostMeta({
  author,
  publishedAt,
  readingTime,
  locale,
  size = "sm",
  labels: labelsProp,
  className,
}: PostMetaProps) {
  const labels = { ...defaultPostMetaLabels, ...labelsProp };
  return (
    <div className={cn("flex items-center gap-3 text-sm", className)}>
      {author ? (
        <Avatar aria-hidden="true" size={size === "md" ? "md" : "sm"}>
          {author.avatarSrc ? <AvatarImage src={author.avatarSrc} alt="" /> : null}
          <AvatarFallback>{getInitials(author.name)}</AvatarFallback>
        </Avatar>
      ) : null}
      <div className="grid min-w-0">
        {author ? (
          <span className="truncate font-medium">
            {author.name}
            {size === "md" && author.role ? (
              <span className="font-normal text-muted-foreground"> · {author.role}</span>
            ) : null}
          </span>
        ) : null}
        <span className="text-muted-foreground">
          <time dateTime={toDateTime(publishedAt)}>{formatDate(publishedAt, locale)}</time>
          {readingTime ? ` · ${labels.minRead(readingTime)}` : null}
        </span>
      </div>
    </div>
  );
}

export interface PostCardProps {
  post: BlogPost;
  /** The category's display name. */
  categoryLabel?: string | undefined;
  /** `featured` sets the image beside the text once the card is wide enough. */
  variant?: "card" | "featured";
  /** The title's heading level, to fit the page outline. Defaults to 3. */
  level?: 2 | 3;
  locale?: Intl.LocalesArgument;
  labels?: Partial<PostMetaLabels>;
  className?: string;
}

/**
 * A post in a list. The whole card is clickable through its title link, so there is one tab
 * stop per post and the link's name is the title.
 */
export function PostCard({
  post,
  categoryLabel,
  variant = "card",
  level = 3,
  locale,
  labels,
  className,
}: PostCardProps) {
  const titleId = useId();
  const Title = `h${level}` as const;
  const featured = variant === "featured";
  return (
    <article
      aria-labelledby={titleId}
      data-slot="post-card"
      data-variant={variant}
      className={cn(
        "@container/post relative flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-surface text-surface-foreground shadow-xs transition-shadow hover:shadow-md has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        className,
      )}
    >
      <div
        className={cn(
          "grid flex-1",
          featured && "@2xl/post:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]",
        )}
      >
        {post.cover ? (
          <div
            aria-hidden="true"
            className={cn(
              "overflow-hidden bg-muted *:size-full [&_img]:object-cover",
              featured ? "aspect-[16/9] @2xl/post:aspect-auto @2xl/post:min-h-72" : "aspect-[16/9]",
            )}
          >
            {post.cover}
          </div>
        ) : null}
        <div
          className={cn(
            "flex flex-col gap-3 p-5",
            featured && "@2xl/post:justify-center @2xl/post:gap-4 @2xl/post:p-8",
          )}
        >
          {categoryLabel ? (
            <p className="text-xs font-semibold tracking-wide text-primary-emphasis uppercase">
              {categoryLabel}
            </p>
          ) : null}
          <Title
            id={titleId}
            className={cn(
              "font-heading leading-snug font-semibold text-balance",
              featured ? "text-xl @2xl/post:text-3xl @2xl/post:leading-tight" : "text-lg",
            )}
          >
            <Link
              unstyled
              href={post.href}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {post.title}
            </Link>
          </Title>
          {post.excerpt ? (
            <p
              className={cn(
                "text-sm text-pretty text-muted-foreground",
                featured ? "@2xl/post:text-base" : "line-clamp-3",
              )}
            >
              {post.excerpt}
            </p>
          ) : null}
          <PostMeta
            author={post.author}
            publishedAt={post.publishedAt}
            readingTime={post.readingTime}
            locale={locale}
            className="mt-auto pt-2"
            {...(labels ? { labels } : {})}
          />
        </div>
      </div>
    </article>
  );
}
