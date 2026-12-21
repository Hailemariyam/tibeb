import { cn } from "@tibeb-ui/utils";
import { Plus } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Section, SectionHeader, type SectionTone } from "../section/section.js";

export interface FaqItem {
  question: ReactNode;
  answer: ReactNode;
}

export interface FaqSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  items: readonly FaqItem[];
  /** The heading above the questions, or beside them from 48rem. */
  layout?: "stacked" | "split";
  /** Open one answer at a time. Defaults to false. */
  exclusive?: boolean;
  /** Under the heading, such as a link to contact support. */
  footer?: ReactNode;
  tone?: SectionTone;
}

/**
 * Questions that open to show their answers. Native `<details>` elements, so they work without
 * JavaScript, announce their state and are found by the browser's find-in-page.
 */
export function FaqSection({
  eyebrow,
  title,
  description,
  items,
  layout = "stacked",
  exclusive = false,
  footer,
  tone,
  ...props
}: FaqSectionProps) {
  const titleId = useId();
  const group = useId();
  const split = layout === "split";
  return (
    <Section
      aria-labelledby={titleId}
      data-slot="faq-section"
      tone={tone}
      width={split ? "default" : "narrow"}
      {...props}
    >
      <div
        className={cn(
          "grid gap-10",
          split && "@3xl/section:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @3xl/section:gap-16",
        )}
      >
        <div className="grid content-start gap-6">
          <SectionHeader
            align={split ? "start" : "center"}
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId={titleId}
          />
          {footer ? (
            <div className={cn("text-sm text-muted-foreground", !split && "text-center")}>
              {footer}
            </div>
          ) : null}
        </div>
        <div className="divide-y rounded-2xl border bg-surface text-surface-foreground">
          {items.map((item, index) => (
            <details
              key={index}
              name={exclusive ? group : undefined}
              className="group/faq [&::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-2xl px-5 py-4 font-medium outline-none select-none group-not-first/faq:rounded-t-none group-not-last/faq:rounded-b-none hover:text-primary-emphasis focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <Plus
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-open/faq:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <div className="px-5 pb-5 text-pretty text-muted-foreground">{item.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
