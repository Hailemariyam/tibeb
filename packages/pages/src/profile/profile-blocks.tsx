"use client";

import { Badge, Link, Progress } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  AtSign,
  Circle,
  CircleCheck,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from "lucide-react";
import { useId, type ReactNode } from "react";
import {
  CopyValueButton,
  defaultDetailFieldLabels,
  DetailFieldList,
  DetailPanel,
  type DetailField,
  type DetailFieldLabels,
  type DetailPanelProps,
} from "../app/detail-page.js";

type PanelProps = Omit<DetailPanelProps, "title" | "fields" | "children" | "labels">;

export interface ProfileAboutProps extends PanelProps {
  /** Defaults to "About". */
  title?: ReactNode;
  /** A few sentences in their words. Strings become a paragraph. */
  bio?: ReactNode;
  /** Skills, languages or interests, shown as tags. */
  tags?: readonly string[];
  /** Names the tags. Defaults to "Skills". */
  tagsLabel?: string;
  /** Facts such as team, manager and languages. */
  fields?: readonly DetailField[];
  labels?: Partial<DetailFieldLabels>;
}

/** A person's bio, tags and facts in one panel. */
export function ProfileAbout({
  title = "About",
  bio,
  tags,
  tagsLabel = "Skills",
  fields,
  columns = 2,
  labels: labelsProp,
  ...props
}: ProfileAboutProps) {
  const labels = { ...defaultDetailFieldLabels, ...labelsProp };
  const tagsId = useId();
  return (
    <DetailPanel title={title} {...props}>
      {bio ? (
        <div className="grid max-w-prose gap-2 text-sm leading-relaxed text-pretty">
          {typeof bio === "string" ? <p>{bio}</p> : bio}
        </div>
      ) : null}
      {tags && tags.length > 0 ? (
        <div className="grid gap-2">
          <p id={tagsId} className="text-xs font-medium text-muted-foreground">
            {tagsLabel}
          </p>
          <ul aria-labelledby={tagsId} className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag}>
                <Badge appearance="outline">{tag}</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {fields && fields.length > 0 ? (
        <div className={cn((bio || (tags && tags.length > 0)) && "border-t pt-4")}>
          <DetailFieldList fields={fields} columns={columns} labels={labels} />
        </div>
      ) : null}
    </DetailPanel>
  );
}

export type ContactKind = "email" | "phone" | "website" | "chat" | "address" | "other";

export interface ContactMethod {
  id: string;
  kind: ContactKind;
  /** "Work email", "Mobile". */
  label: string;
  /** What shows, and what is copied. */
  value: string;
  /** Opens it: "mailto:…", "tel:…", "https://…". */
  href?: string;
  /** Adds a copy button. Defaults to true for email and phone. */
  copy?: boolean;
}

export interface ContactPanelProps extends PanelProps {
  /** Defaults to "Contact". */
  title?: ReactNode;
  items: readonly ContactMethod[];
  /** Shown when there is nothing to list. */
  empty?: ReactNode;
  labels?: Partial<DetailFieldLabels>;
}

const contactIcons = {
  email: Mail,
  phone: Phone,
  website: Globe,
  chat: MessageSquare,
  address: MapPin,
  other: AtSign,
} as const;

/** Ways to reach a person or company, each with a link and, for email and phone, a copy button. */
export function ContactPanel({
  title = "Contact",
  items,
  empty,
  labels: labelsProp,
  ...props
}: ContactPanelProps) {
  const labels = { ...defaultDetailFieldLabels, ...labelsProp };
  return (
    <DetailPanel title={title} {...props}>
      {items.length === 0 ? (
        empty ? (
          <p className="text-sm text-muted-foreground">{empty}</p>
        ) : null
      ) : (
        <ul className="grid gap-3">
          {items.map((item) => {
            const Icon = contactIcons[item.kind];
            const copy = item.copy ?? (item.kind === "email" || item.kind === "phone");
            return (
              <li key={item.id} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4"
                >
                  <Icon />
                </span>
                <div className="grid min-w-0 flex-1">
                  <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                  {item.href ? (
                    <Link href={item.href} className="min-w-0 text-sm break-words">
                      <WrappableValue item={item} />
                    </Link>
                  ) : (
                    <span className="min-w-0 text-sm break-words">
                      <WrappableValue item={item} />
                    </span>
                  )}
                </div>
                {copy ? (
                  <CopyValueButton value={item.value} label={item.label} labels={labels} />
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </DetailPanel>
  );
}

/** An email address may wrap after its "@" rather than mid-word. */
function WrappableValue({ item }: { item: ContactMethod }) {
  const at = item.kind === "email" ? item.value.indexOf("@") : -1;
  if (at < 1) return item.value;
  return (
    <>
      {item.value.slice(0, at + 1)}
      <wbr />
      {item.value.slice(at + 1)}
    </>
  );
}

export interface ProfileStep {
  id: string;
  /** "Add a photo". */
  label: string;
  done: boolean;
  /** Where to do it. */
  href?: string;
  /** Or what to do, such as opening an editor. */
  onSelect?: () => void;
}

export interface ProfileCompletenessLabels {
  title: string;
  progress: (done: number, total: number) => string;
  /** Read after a finished step. */
  done: string;
  complete: string;
}

export const defaultProfileCompletenessLabels: ProfileCompletenessLabels = {
  title: "Complete your profile",
  progress: (done, total) => `${String(done)} of ${String(total)} done`,
  done: "done",
  complete: "Your profile is complete. Teammates can find and reach you easily.",
};

export interface ProfileCompletenessProps extends PanelProps {
  steps: readonly ProfileStep[];
  labels?: Partial<ProfileCompletenessLabels>;
}

/** A checklist for finishing one's own profile, with progress. */
export function ProfileCompleteness({
  steps,
  labels: labelsProp,
  ...props
}: ProfileCompletenessProps) {
  const labels = { ...defaultProfileCompletenessLabels, ...labelsProp };
  const progressId = useId();
  const done = steps.filter((step) => step.done).length;
  const total = steps.length;
  return (
    <DetailPanel title={labels.title} {...props}>
      <div className="grid gap-2">
        <p id={progressId} className="text-sm font-medium tabular-nums">
          {labels.progress(done, total)}
        </p>
        <Progress
          aria-labelledby={progressId}
          value={total === 0 ? 100 : Math.round((done / total) * 100)}
          tone={done === total ? "success" : "primary"}
        />
      </div>
      {done === total ? (
        <p className="text-sm text-muted-foreground">{labels.complete}</p>
      ) : (
        <ul className="grid gap-2 text-sm">
          {steps.map((step) => (
            <li key={step.id} className="flex items-center gap-2">
              {step.done ? (
                <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success-emphasis" />
              ) : (
                <Circle aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              )}
              {step.done ? (
                <span className="text-muted-foreground">
                  {step.label}
                  <span className="sr-only">, {labels.done}</span>
                </span>
              ) : step.href ? (
                <Link href={step.href}>{step.label}</Link>
              ) : step.onSelect ? (
                <button
                  type="button"
                  onClick={step.onSelect}
                  className="rounded-xs text-start font-medium text-primary-emphasis underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {step.label}
                </button>
              ) : (
                <span>{step.label}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </DetailPanel>
  );
}
