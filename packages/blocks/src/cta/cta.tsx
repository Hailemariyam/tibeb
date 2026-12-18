"use client";

import { Button, Field, FieldError, FieldLabel, Input } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { CircleCheck } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { Section, type SectionTone } from "../section/section.js";

export interface CtaSectionProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** A brand-colored panel, or plain text on the page. Defaults to "panel". */
  variant?: "panel" | "plain";
  tone?: SectionTone;
}

/** The closing push: a short promise and the next step. */
export function CtaSection({
  title,
  description,
  actions,
  variant = "panel",
  tone,
  className,
  ...props
}: CtaSectionProps) {
  const titleId = useId();
  const panel = variant === "panel";
  return (
    <Section
      aria-labelledby={titleId}
      data-slot="cta-section"
      tone={tone}
      className={className}
      {...props}
    >
      <div
        data-tone={panel ? "primary" : undefined}
        className={cn(
          "relative isolate grid justify-items-center gap-6 overflow-hidden text-center",
          panel &&
            "rounded-3xl bg-primary px-6 py-14 text-primary-foreground shadow-xl @3xl/section:px-16 @3xl/section:py-20",
        )}
      >
        {panel ? <PanelRings /> : null}
        <h2
          id={titleId}
          className="max-w-2xl font-heading text-3xl leading-tight font-semibold tracking-tight text-balance @3xl/section:text-4xl"
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "max-w-xl text-lg text-pretty",
              panel ? "text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {description}
          </p>
        ) : null}
        {actions ? (
          <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>
        ) : null}
      </div>
    </Section>
  );
}

// Outlines only, in the corners: a fill or glow would lighten the panel behind the text and
// weaken the contrast the theme guarantees between primary and primary-foreground.
function PanelRings() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 text-primary-foreground"
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        className="absolute -start-24 -top-24 size-72 opacity-20"
      >
        <circle cx="100" cy="100" r="40" />
        <circle cx="100" cy="100" r="65" />
        <circle cx="100" cy="100" r="90" />
      </svg>
      <svg
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        className="absolute -end-28 -bottom-28 size-96 opacity-20"
      >
        <circle cx="100" cy="100" r="40" />
        <circle cx="100" cy="100" r="65" />
        <circle cx="100" cy="100" r="90" />
      </svg>
    </div>
  );
}

export interface NewsletterLabels {
  email: string;
  placeholder: string;
  submit: string;
  invalid: string;
  success: string;
  failed: string;
}

export const defaultNewsletterLabels: NewsletterLabels = {
  email: "Email address",
  placeholder: "you@example.com",
  submit: "Subscribe",
  invalid: "Enter an email like name@example.com",
  success: "You're subscribed. Check your inbox to confirm.",
  failed: "We couldn't subscribe you. Try again in a moment.",
};

export interface NewsletterFormProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  /** Subscribes the address. Throw to show the error's message. */
  onSubscribe: (email: string) => void | Promise<void>;
  /** A note under the field, such as how often you send email. */
  note?: ReactNode;
  labels?: Partial<NewsletterLabels>;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** An email field and button that subscribe, then confirm in place. */
export function NewsletterForm({
  onSubscribe,
  note,
  labels: labelsProp,
  className,
  ...props
}: NewsletterFormProps) {
  const labels = { ...defaultNewsletterLabels, ...labelsProp };
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "pending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const noteId = useId();
  const input = useRef<HTMLInputElement>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError(labels.invalid);
      input.current?.focus();
      return;
    }
    setError(null);
    setState("pending");
    try {
      await onSubscribe(value);
      setState("done");
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : labels.failed);
      setState("idle");
      // Back to the field to correct it, unless the user has moved on meanwhile.
      if (form.contains(document.activeElement)) input.current?.focus();
    }
  };

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      data-slot="newsletter-form"
      className={cn("grid w-full max-w-md gap-2", className)}
      {...props}
    >
      {state === "done" ? (
        <p
          role="status"
          // The form, and the focused button with it, is replaced: keep the keyboard here.
          tabIndex={-1}
          ref={focusIfLost}
          className="flex items-center gap-2 rounded-lg border outline-none border-success/30 bg-success-soft px-3 py-2.5 text-sm font-medium text-success-emphasis"
        >
          <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
          {labels.success}
        </p>
      ) : (
        <Field error={error} className="gap-2">
          <FieldLabel className="sr-only">{labels.email}</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Input
              ref={input}
              type="email"
              autoComplete="email"
              placeholder={labels.placeholder}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
              }}
              aria-describedby={note ? noteId : undefined}
              className="min-w-0 flex-1 basis-48"
            />
            <Button type="submit" loading={state === "pending"}>
              {labels.submit}
            </Button>
          </div>
          <FieldError />
        </Field>
      )}
      {note && state !== "done" ? (
        <p id={noteId} className="text-xs text-muted-foreground">
          {note}
        </p>
      ) : null}
    </form>
  );
}

/** Focuses a newly shown element if focus was lost when the element holding it was removed. */
function focusIfLost(node: HTMLElement | null) {
  if (node && (document.activeElement === null || document.activeElement === document.body)) {
    node.focus();
  }
}

export interface NewsletterSectionProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  onSubscribe: (email: string) => void | Promise<void>;
  note?: ReactNode;
  tone?: SectionTone;
  labels?: Partial<NewsletterLabels>;
}

/** A newsletter signup band: the pitch beside the form from 48rem. */
export function NewsletterSection({
  title,
  description,
  onSubscribe,
  note,
  tone = "muted",
  labels,
  ...props
}: NewsletterSectionProps) {
  const titleId = useId();
  return (
    <Section aria-labelledby={titleId} data-slot="newsletter-section" tone={tone} {...props}>
      <div className="grid items-center gap-8 @3xl/section:grid-cols-2 @3xl/section:gap-16">
        <div className="grid gap-3">
          <h2
            id={titleId}
            className="font-heading text-2xl leading-tight font-semibold tracking-tight text-balance @3xl/section:text-3xl"
          >
            {title}
          </h2>
          {description ? <p className="text-pretty text-muted-foreground">{description}</p> : null}
        </div>
        <NewsletterForm
          onSubscribe={onSubscribe}
          note={note}
          className="@3xl/section:justify-self-end"
          {...(labels ? { labels } : {})}
        />
      </div>
    </Section>
  );
}
