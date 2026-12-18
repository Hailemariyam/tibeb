import { Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Section, SectionHeader, type SectionTone } from "../section/section.js";

export interface Feature {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** A "Learn more" link under the description. */
  href?: string;
}

export interface FeatureSectionLabels {
  learnMore: string;
}

export const defaultFeatureSectionLabels: FeatureSectionLabels = { learnMore: "Learn more" };

export interface FeatureSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  features: readonly Feature[];
  /** Columns at full width. Fewer columns appear as the block narrows. */
  columns?: 2 | 3 | 4;
  /** Plain items on the background, or each in a card. */
  variant?: "plain" | "cards";
  tone?: SectionTone;
  labels?: Partial<FeatureSectionLabels>;
}

const columnClasses = {
  2: "@2xl/section:grid-cols-2",
  3: "@2xl/section:grid-cols-2 @4xl/section:grid-cols-3",
  4: "@2xl/section:grid-cols-2 @5xl/section:grid-cols-4",
} as const;

/** A grid of features, each with an icon, a short title and a sentence or two. */
export function FeatureSection({
  eyebrow,
  title,
  description,
  features,
  columns = 3,
  variant = "plain",
  tone,
  labels: labelsProp,
  ...props
}: FeatureSectionProps) {
  const labels = { ...defaultFeatureSectionLabels, ...labelsProp };
  const titleId = useId();
  return (
    <Section aria-labelledby={titleId} data-slot="feature-section" tone={tone} {...props}>
      <div className="grid gap-12 @3xl/section:gap-16">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId={titleId}
        />
        <ul className={cn("grid grid-cols-1 gap-6", columnClasses[columns])}>
          {features.map((feature, index) => (
            <li
              key={index}
              className={cn(
                "grid content-start gap-3",
                variant === "cards" &&
                  "rounded-2xl border bg-surface p-6 text-surface-foreground shadow-xs",
              )}
            >
              {feature.icon ? (
                <span
                  aria-hidden="true"
                  className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary-emphasis ring-1 ring-primary/15 [&_svg]:size-5"
                >
                  {feature.icon}
                </span>
              ) : null}
              <h3 className="font-heading text-lg font-semibold">{feature.title}</h3>
              {feature.description ? (
                <p className="text-pretty text-muted-foreground">{feature.description}</p>
              ) : null}
              {feature.href ? (
                <Link href={feature.href} className="justify-self-start text-sm">
                  {labels.learnMore}
                  <span className="sr-only">: {feature.title}</span>
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export interface FeatureHighlightProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Short benefit lines, shown with check marks. */
  points?: readonly ReactNode[];
  actions?: ReactNode;
  /** A screenshot or illustration of the feature. */
  media: ReactNode;
  /** The side the media is on from 48rem. Follows the reading direction. */
  mediaPosition?: "start" | "end";
  tone?: SectionTone;
}

/** One feature in depth: text and benefits beside a picture of it. Alternate sides to stack several. */
export function FeatureHighlight({
  eyebrow,
  title,
  description,
  points = [],
  actions,
  media,
  mediaPosition = "end",
  tone,
  ...props
}: FeatureHighlightProps) {
  const titleId = useId();
  return (
    <Section aria-labelledby={titleId} data-slot="feature-highlight" tone={tone} {...props}>
      <div className="grid items-center gap-10 @3xl/section:grid-cols-2 @3xl/section:gap-16">
        <div className="grid gap-6">
          <SectionHeader
            align="start"
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId={titleId}
          />
          {points.length > 0 ? (
            <ul className="grid gap-3">
              {points.map((point, index) => (
                <li key={index} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-soft text-success-emphasis"
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        <div
          data-slot="feature-highlight-media"
          className={cn("min-w-0", mediaPosition === "start" && "@3xl/section:order-first")}
        >
          {media}
        </div>
      </div>
    </Section>
  );
}

export interface Stat {
  value: ReactNode;
  label: ReactNode;
  description?: ReactNode;
}

export interface StatsSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  stats: readonly Stat[];
  tone?: SectionTone;
}

/** A few headline numbers, each with what it measures. */
export function StatsSection({
  eyebrow,
  title,
  description,
  stats,
  tone,
  ...props
}: StatsSectionProps) {
  const titleId = useId();
  return (
    <Section
      aria-labelledby={title ? titleId : undefined}
      data-slot="stats-section"
      tone={tone}
      {...props}
    >
      <div className="grid gap-12">
        {title ? (
          <SectionHeader
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId={titleId}
          />
        ) : null}
        <dl className="grid grid-cols-1 gap-x-6 gap-y-10 @lg/section:grid-cols-2 @4xl/section:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={index} className="grid content-start gap-1 border-s-2 border-primary/40 ps-5">
              <dt className="order-2 font-medium">{stat.label}</dt>
              <dd className="order-1 font-heading text-4xl font-semibold tracking-tight tabular-nums">
                {stat.value}
              </dd>
              {stat.description ? (
                <dd className="order-3 text-sm text-muted-foreground in-data-[tone=primary]:text-primary-foreground">
                  {stat.description}
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export interface LogoCloudItem {
  /** The company's name; read by screen readers and shown when there is no logo. */
  name: string;
  /** An SVG or image. Give images `alt=""`: the name is announced instead. */
  logo?: ReactNode;
}

export interface LogoCloudProps extends Omit<ComponentProps<"section">, "title"> {
  /** A line such as "Trusted by 2,000 businesses". */
  title?: ReactNode;
  logos: readonly LogoCloudItem[];
  tone?: SectionTone;
}

/** A row of customer or partner logos under a short line of proof. */
export function LogoCloud({ title, logos, tone, className, ...props }: LogoCloudProps) {
  const titleId = useId();
  return (
    <Section
      aria-labelledby={title ? titleId : undefined}
      data-slot="logo-cloud"
      tone={tone}
      className={cn("py-12 @3xl/section:py-14", className)}
      {...props}
    >
      <div className="grid gap-8">
        {title ? (
          <h2 id={titleId} className="text-center text-sm font-medium text-muted-foreground">
            {title}
          </h2>
        ) : null}
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          {logos.map((logo) => (
            <li
              key={logo.name}
              className="flex h-10 items-center text-muted-foreground grayscale transition hover:text-foreground hover:grayscale-0"
            >
              {logo.logo ? (
                <>
                  {logo.logo}
                  <span className="sr-only">{logo.name}</span>
                </>
              ) : (
                <span className="font-heading text-xl font-semibold tracking-tight">
                  {logo.name}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
