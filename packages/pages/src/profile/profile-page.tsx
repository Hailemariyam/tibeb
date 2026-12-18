"use client";

import { useControllableState, useNow } from "@tibeb-ui/hooks";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  getInitials,
  Link,
  Skeleton,
} from "@tibeb-ui/ui";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { useId, type ReactNode } from "react";
import { AppPage, PageBreadcrumbs, type PageCrumb } from "../app/app-page.js";
import {
  ActionsMenu,
  LoadError,
  RecordBody,
  type DetailMenuAction,
  type DetailTab,
} from "../app/detail-page.js";
import { toDate, type DateInput } from "../website/shared.js";

export interface ProfilePerson {
  name: string;
  avatarSrc?: string;
  /** A line under the name: "Finance lead at Abol Coffee Roasters". */
  headline?: ReactNode;
  /** Shown beside the name, such as "she/her". */
  pronouns?: string;
  location?: string;
  /** An IANA time zone, such as "Africa/Addis_Ababa", for their local time. */
  timeZone?: string;
  joinedAt?: DateInput;
}

export interface ProfileStatus {
  /** "Available", "Out of office until 22 Dec". */
  label: string;
  tone?: "success" | "warning" | "info" | "neutral";
}

export interface ProfileStat {
  label: string;
  value: ReactNode;
  /** Opens the list behind the number. */
  href?: string;
}

export interface ProfileLabels {
  /** "10:30 local time". */
  localTime: (time: string) => string;
  /** The difference from the viewer's clock, in hours: positive is ahead. */
  timeDifference: (hours: number) => string;
  joined: (date: string) => string;
  moreActions: string;
  /** Names the tab list. */
  sections: string;
  loading: string;
  error: string;
  retry: string;
}

export const defaultProfileLabels: ProfileLabels = {
  localTime: (time) => `${time} local time`,
  timeDifference: (hours) => {
    if (hours === 0) return "same time as you";
    const amount = Math.abs(hours);
    return `${String(amount)} ${amount === 1 ? "hour" : "hours"} ${hours > 0 ? "ahead" : "behind"}`;
  },
  joined: (date) => `Joined ${date}`,
  moreActions: "More actions",
  sections: "Profile sections",
  loading: "Loading profile…",
  error: "This profile couldn't be loaded.",
  retry: "Try again",
};

/** Minutes east of UTC for a time zone at a moment, from Intl's "GMT+03:00" name. */
function zoneOffset(timeZone: string, at: Date): number | null {
  try {
    const name = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
      .formatToParts(at)
      .find((part) => part.type === "timeZoneName")?.value;
    if (name === "GMT") return 0;
    const match = name ? /^GMT([+-])(\d{2}):(\d{2})$/.exec(name) : null;
    if (!match) return null;
    const minutes = Number(match[2]) * 60 + Number(match[3]);
    return match[1] === "-" ? -minutes : minutes;
  } catch {
    // An unknown time zone: leave the local time out rather than show a wrong one.
    return null;
  }
}

export interface ProfilePageProps {
  person: ProfilePerson;
  status?: ProfileStatus;
  breadcrumbs?: readonly PageCrumb[];
  /** An image URL for the band behind the avatar, or your own element. Decorative. */
  cover?: string | ReactNode;
  /** The main buttons: "Message" for others, "Edit profile" for your own. */
  actions?: ReactNode;
  /** Less common actions, in a "More actions" menu. */
  menuActions?: readonly DetailMenuAction[];
  /** A few numbers under the header, such as "Invoices sent". */
  stats?: readonly ProfileStat[];
  /** Sections such as Overview and Activity. */
  tabs?: readonly DetailTab[];
  tab?: string;
  defaultTab?: string;
  onTabChange?: (tab: string) => void;
  /** A side column, such as contact details. Stacks below on narrow pages. */
  aside?: ReactNode;
  /** Main content above the tabs, or instead of them. */
  children?: ReactNode;
  loading?: boolean;
  /** Loading failed: a message, or true for the default one. */
  error?: ReactNode;
  onRetry?: () => void;
  /** The moment for their local time. Defaults to now, updated every minute. */
  now?: Date;
  locale?: string;
  labels?: Partial<ProfileLabels>;
  className?: string;
}

const statusTones = {
  success: "success",
  warning: "warning",
  info: "info",
  neutral: "neutral",
} as const;

/**
 * A person's profile: a cover, their photo and name, where and when they are, a few numbers,
 * then tabs and a side column for everything else. Loading the person stays in your app.
 */
export function ProfilePage({
  person,
  status,
  breadcrumbs = [],
  cover,
  actions,
  menuActions = [],
  stats,
  tabs,
  tab: tabProp,
  defaultTab,
  onTabChange,
  aside,
  children,
  loading = false,
  error,
  onRetry,
  now,
  locale,
  labels: labelsProp,
  className,
}: ProfilePageProps) {
  const labels = { ...defaultProfileLabels, ...labelsProp };
  const [tab, setTab] = useControllableState({
    value: tabProp,
    defaultValue: defaultTab ?? tabs?.[0]?.id ?? "",
    onChange: onTabChange,
  });
  const tick = useNow(60_000);
  const titleId = useId();

  if (loading) {
    return (
      <AppPage data-slot="profile-page" aria-busy="true" className={className}>
        <p role="status" className="sr-only">
          {labels.loading}
        </p>
        <div aria-hidden="true" className="overflow-hidden rounded-xl border bg-surface">
          <Skeleton className="h-24 rounded-none @2xl/page:h-36" />
          <div className="grid gap-3 px-card pb-card">
            <Skeleton className="-mt-12 size-24 rounded-full ring-4 ring-surface" />
            <Skeleton className="h-7 w-56 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="grid grid-cols-1 gap-6 @3xl/page:grid-cols-[minmax(0,1fr)_18rem]"
        >
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </AppPage>
    );
  }

  if (error) {
    return (
      <AppPage data-slot="profile-page" className={className}>
        <PageBreadcrumbs breadcrumbs={breadcrumbs} />
        <LoadError error={error} onRetry={onRetry} labels={labels} />
      </AppPage>
    );
  }

  const at = now ?? new Date(tick);
  const theirOffset = person.timeZone ? zoneOffset(person.timeZone, at) : null;
  const localTime =
    person.timeZone && theirOffset !== null
      ? {
          time: new Intl.DateTimeFormat(locale, {
            timeStyle: "short",
            timeZone: person.timeZone,
          }).format(at),
          // getTimezoneOffset is minutes west of UTC, so negate it.
          hours: (theirOffset + at.getTimezoneOffset()) / 60,
        }
      : null;
  const joined = person.joinedAt
    ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
        toDate(person.joinedAt),
      )
    : null;
  const menu =
    menuActions.length > 0 ? (
      <ActionsMenu actions={menuActions} label={labels.moreActions} />
    ) : null;

  return (
    <AppPage data-slot="profile-page" className={className}>
      <PageBreadcrumbs breadcrumbs={breadcrumbs} />
      <section
        aria-labelledby={titleId}
        data-slot="profile-header"
        className="overflow-hidden rounded-xl border bg-surface text-surface-foreground"
      >
        <div
          aria-hidden="true"
          className="h-24 bg-linear-to-br from-primary-soft to-accent-soft @2xl/page:h-36 [&>img]:size-full [&>img]:object-cover"
        >
          {typeof cover === "string" ? (
            <img src={cover} alt="" />
          ) : (
            (cover ?? (
              // A faint dot grid in the primary color, so the default band has some texture.
              <div className="size-full bg-[radial-gradient(var(--tb-primary)_1px,transparent_1px)] bg-size-[18px_18px] opacity-15" />
            ))
          )}
        </div>
        <div className="grid gap-4 px-card pb-card">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <Avatar className="-mt-12 size-24 text-3xl ring-4 ring-surface @2xl/page:-mt-14 @2xl/page:size-28">
              {person.avatarSrc ? (
                <AvatarImage src={person.avatarSrc} alt="" className="object-cover" />
              ) : null}
              <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
            </Avatar>
            {actions || menu ? (
              <div data-slot="profile-actions" className="flex flex-wrap items-center gap-2">
                {actions}
                {menu}
              </div>
            ) : null}
          </div>
          <div className="grid gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1
                id={titleId}
                tabIndex={-1}
                className="font-heading text-2xl font-semibold tracking-tight text-balance outline-none @3xl/page:text-3xl"
              >
                {person.name}
              </h1>
              {person.pronouns ? (
                <span className="text-sm text-muted-foreground">{person.pronouns}</span>
              ) : null}
              {status ? (
                <Badge tone={statusTones[status.tone ?? "neutral"]}>{status.label}</Badge>
              ) : null}
            </div>
            {person.headline ? (
              <p className="text-pretty text-muted-foreground">{person.headline}</p>
            ) : null}
            {person.location || localTime || joined ? (
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
                {person.location ? (
                  <li className="flex items-center gap-1.5">
                    <MapPin aria-hidden="true" />
                    {person.location}
                  </li>
                ) : null}
                {localTime ? (
                  <li className="flex items-center gap-1.5" data-slot="profile-local-time">
                    <Clock aria-hidden="true" />
                    {labels.localTime(localTime.time)} · {labels.timeDifference(localTime.hours)}
                  </li>
                ) : null}
                {joined ? (
                  <li className="flex items-center gap-1.5">
                    <CalendarDays aria-hidden="true" />
                    {labels.joined(joined)}
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>
          {stats && stats.length > 0 ? (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t pt-4 @xl/page:flex @xl/page:flex-wrap @xl/page:gap-x-8">
              {stats.map((stat) => (
                // The label comes first for screen readers; the number shows above it.
                <div key={stat.label} className="flex min-w-0 flex-col-reverse gap-0.5">
                  <dt className="text-xs font-medium text-muted-foreground">{stat.label}</dt>
                  <dd className="font-heading text-lg font-semibold tabular-nums">
                    {stat.href ? <Link href={stat.href}>{stat.value}</Link> : stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>
      <RecordBody
        tabs={tabs}
        tab={tab}
        onTabChange={setTab}
        aside={aside}
        sectionsLabel={labels.sections}
      >
        {children}
      </RecordBody>
    </AppPage>
  );
}
