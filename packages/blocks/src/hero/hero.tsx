import { cn } from "@tibeb-ui/utils";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Section, type SectionHeadingLevel } from "../section/section.js";

export type HeroVariant = "centered" | "split";

export interface HeroSectionProps extends Omit<ComponentProps<"section">, "title"> {
  /** Centered text above the media, or text beside it from 48rem. */
  variant?: HeroVariant;
  /** A short line or badge above the title, such as an announcement. */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links, the main one first. */
  actions?: ReactNode;
  /** A line under the actions, such as "No card required". */
  footnote?: ReactNode;
  /** A product screenshot, illustration or video. */
  media?: ReactNode;
  /** Defaults to 1, since a hero usually opens the page. */
  level?: SectionHeadingLevel;
  /** A soft glow and grid behind the content. Defaults to true. */
  backdrop?: boolean;
}

/** The opening block of a page: the promise, the next step and, optionally, the product. */
export function HeroSection({
  variant = "centered",
  eyebrow,
  title,
  description,
  actions,
  footnote,
  media,
  level = 1,
  backdrop = true,
  className,
  ...props
}: HeroSectionProps) {
  const titleId = useId();
  const Heading = `h${level}` as const;
  const split = variant === "split";
  return (
    <Section
      aria-labelledby={titleId}
      data-slot="hero-section"
      data-variant={variant}
      width="wide"
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      {backdrop ? <HeroBackdrop /> : null}
      <div
        className={cn(
          "grid gap-12",
          split
            ? "items-center @3xl/section:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
            : "justify-items-center text-center",
        )}
      >
        <div
          className={cn(
            "grid gap-6",
            split ? "justify-items-start" : "max-w-3xl justify-items-center",
          )}
        >
          {eyebrow ? <div className="text-sm">{eyebrow}</div> : null}
          <Heading
            id={titleId}
            className="font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance @2xl/section:text-5xl @5xl/section:text-6xl"
          >
            {title}
          </Heading>
          {description ? (
            <p className="max-w-2xl text-lg text-pretty text-muted-foreground @2xl/section:text-xl">
              {description}
            </p>
          ) : null}
          {actions ? (
            <div className={cn("flex flex-wrap items-center gap-3", split ? "" : "justify-center")}>
              {actions}
            </div>
          ) : null}
          {footnote ? <p className="text-sm text-muted-foreground">{footnote}</p> : null}
        </div>
        {media ? (
          <div data-slot="hero-media" className={cn("w-full min-w-0", split ? "" : "max-w-5xl")}>
            {media}
          </div>
        ) : null}
      </div>
    </Section>
  );
}

/**
 * A light from above and a fine grid. The glow fades out before the text below the title: a
 * tint behind muted text lowers its contrast, and themes only guarantee 4.5:1 on the plain
 * background.
 */
function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute start-1/2 top-[-30rem] size-[48rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--tb-primary)_14%,transparent),transparent_60%)] rtl:translate-x-1/2" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--tb-border)_60%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--tb-border)_60%,transparent)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)] bg-size-[56px_56px]" />
    </div>
  );
}

export interface HeroBadgeProps extends ComponentProps<"span"> {
  /** A short label in the badge's colored pill, such as "New". */
  label?: ReactNode;
}

/** An announcement pill for the hero eyebrow: "New · Recurring invoices are here". */
export function HeroBadge({ label, className, children, ...props }: HeroBadgeProps) {
  return (
    <span
      data-slot="hero-badge"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border bg-surface py-1 ps-1 pe-3 text-sm text-surface-foreground shadow-xs",
        !label && "ps-3",
        className,
      )}
      {...props}
    >
      {label ? (
        <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-emphasis">
          {label}
        </span>
      ) : null}
      {children}
    </span>
  );
}
