import { cn } from "@tibeb-ui/utils";
import type { ComponentProps, ReactNode } from "react";

export type SectionTone = "default" | "muted" | "primary";
export type SectionWidth = "narrow" | "default" | "wide";

export interface SectionProps extends ComponentProps<"section"> {
  /** The background: the page, a muted band, or the brand color for emphasis. */
  tone?: SectionTone;
  /** The content width: narrow (42rem) for text, default (72rem), wide (80rem). */
  width?: SectionWidth;
}

const widths: Record<SectionWidth, string> = {
  narrow: "max-w-2xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
};

const tones: Record<SectionTone, string> = {
  default: "bg-background text-foreground",
  muted: "bg-muted/50 text-foreground",
  primary: "bg-primary text-primary-foreground",
};

/**
 * The frame every block sits in: a full-width band with a centered, padded container. Name it
 * with `aria-labelledby` pointing at its heading so it becomes a landmark people can jump to.
 */
export function Section({
  tone = "default",
  width = "default",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      data-slot="section"
      data-tone={tone}
      className={cn(
        // outline-none: in-page links may focus a section to move the keyboard there.
        "@container/section w-full py-16 outline-none @3xl/section:py-24",
        tones[tone],
        className,
      )}
      {...props}
    >
      <div className={cn("mx-auto w-full px-4 @lg/section:px-6", widths[width])}>{children}</div>
    </section>
  );
}

export type SectionHeadingLevel = 1 | 2 | 3;

export interface SectionHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  /** A short line above the title, such as the feature area. */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Defaults to 2. Use 1 when the block opens the page. */
  level?: SectionHeadingLevel;
  align?: "start" | "center";
  /** Put on the heading, so the section can point `aria-labelledby` at it. */
  titleId?: string;
}

/** The eyebrow, heading and introduction at the top of a block. */
export function SectionHeader({
  eyebrow,
  title,
  description,
  level = 2,
  align = "center",
  titleId,
  className,
  ...props
}: SectionHeaderProps) {
  const Heading = `h${level}` as const;
  return (
    <div
      data-slot="section-header"
      className={cn(
        "grid max-w-2xl gap-4",
        align === "center" ? "mx-auto justify-items-center text-center" : "text-start",
        className,
      )}
      {...props}
    >
      {eyebrow ? (
        <p className="text-sm font-semibold tracking-wide text-primary-emphasis in-data-[tone=primary]:text-primary-foreground">
          {eyebrow}
        </p>
      ) : null}
      <Heading
        id={titleId}
        className="font-heading text-3xl leading-tight font-semibold tracking-tight text-balance @3xl/section:text-4xl"
      >
        {title}
      </Heading>
      {description ? (
        <p className="text-lg text-pretty text-muted-foreground in-data-[tone=primary]:text-primary-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
