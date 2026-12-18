import { Avatar, AvatarFallback, AvatarImage, getInitials } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Star } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Section, SectionHeader, type SectionTone } from "../section/section.js";

export interface Testimonial {
  quote: ReactNode;
  name: string;
  /** Their job and company. */
  title?: ReactNode;
  avatarSrc?: string;
  /** 1 to 5 stars. */
  rating?: number;
}

export interface TestimonialLabels {
  rating: (stars: number) => string;
}

export const defaultTestimonialLabels: TestimonialLabels = {
  rating: (stars) => `Rated ${stars} out of 5`,
};

export interface TestimonialSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  testimonials: readonly Testimonial[];
  /** A grid of cards, or the first quote large above the rest. */
  variant?: "grid" | "featured";
  tone?: SectionTone;
  labels?: Partial<TestimonialLabels>;
}

/** Quotes from customers, with names, roles and optional star ratings. */
export function TestimonialSection({
  eyebrow,
  title,
  description,
  testimonials,
  variant = "grid",
  tone,
  labels: labelsProp,
  ...props
}: TestimonialSectionProps) {
  const labels = { ...defaultTestimonialLabels, ...labelsProp };
  const titleId = useId();
  const [first, ...rest] = testimonials;
  const featured = variant === "featured" && first ? first : null;
  const cards = featured ? rest : testimonials;
  return (
    <Section aria-labelledby={titleId} data-slot="testimonial-section" tone={tone} {...props}>
      <div className="grid gap-12">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId={titleId}
        />
        {featured ? (
          <figure className="mx-auto grid max-w-3xl justify-items-center gap-8 text-center">
            {featured.rating ? <Rating value={featured.rating} label={labels.rating} /> : null}
            <blockquote className="font-heading text-2xl leading-snug font-medium text-balance @3xl/section:text-3xl">
              {featured.quote}
            </blockquote>
            <Attribution testimonial={featured} />
          </figure>
        ) : null}
        {cards.length > 0 ? (
          <ul
            className={cn(
              "grid grid-cols-1 gap-6 @2xl/section:grid-cols-2",
              cards.length >= 3 && "@4xl/section:grid-cols-3",
            )}
          >
            {cards.map((testimonial, index) => (
              // On two columns, a last card on its own spans both rather than leaving a gap.
              <li
                key={index}
                className={cn(
                  "flex @2xl/section:last:odd:col-span-2",
                  cards.length >= 3 && "@4xl/section:last:odd:col-span-1",
                )}
              >
                <figure className="flex w-full flex-col gap-6 rounded-2xl border bg-surface p-6 text-surface-foreground shadow-xs">
                  {testimonial.rating ? (
                    <Rating value={testimonial.rating} label={labels.rating} />
                  ) : null}
                  <blockquote className="flex-1 text-pretty">{testimonial.quote}</blockquote>
                  <Attribution testimonial={testimonial} />
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Section>
  );
}

function Attribution({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figcaption className="flex items-center gap-3 text-start">
      <Avatar size="md">
        {testimonial.avatarSrc ? <AvatarImage src={testimonial.avatarSrc} alt="" /> : null}
        <AvatarFallback>{getInitials(testimonial.name)}</AvatarFallback>
      </Avatar>
      <span className="grid">
        <span className="font-semibold">{testimonial.name}</span>
        {testimonial.title ? (
          <span className="text-sm text-muted-foreground">{testimonial.title}</span>
        ) : null}
      </span>
    </figcaption>
  );
}

function Rating({ value, label }: { value: number; label: (stars: number) => string }) {
  const stars = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <p role="img" aria-label={label(stars)} className="flex gap-0.5 text-warning">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={cn("size-4", index < stars ? "fill-current" : "opacity-30")}
        />
      ))}
    </p>
  );
}
