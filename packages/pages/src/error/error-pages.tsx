"use client";

import { useCopyToClipboard, useNow, useOnlineStatus } from "@tibeb-ui/hooks";
import { Button, Input, Label, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Home,
  RefreshCw,
  Search,
  ShieldX,
  Wifi,
  WifiOff,
  Wrench,
} from "lucide-react";
import { useId, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";

export interface ErrorPageProps extends Omit<ComponentProps<"div">, "title"> {
  /** The status code, shown large: 404, 500. */
  code?: string | number;
  /** Shown instead of a code, such as for offline or maintenance pages. */
  icon?: ReactNode;
  /** A short line above the title, such as "Error 404". */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links, the main one first. */
  actions?: ReactNode;
  /** More content below the actions: a search box, helpful links, details. */
  children?: ReactNode;
}

/**
 * The shared frame of every error page: a large code or icon, a plain-language title, what to
 * do next and optional extras. Use it for any status; the presets below cover the common ones.
 */
export function ErrorPage({
  code,
  icon,
  eyebrow,
  title,
  description,
  actions,
  children,
  className,
  ...props
}: ErrorPageProps) {
  return (
    <div
      data-slot="error-page"
      className={cn(
        "@container grid w-full justify-items-center gap-8 py-6 text-center",
        className,
      )}
      {...props}
    >
      {code !== undefined ? (
        <p
          aria-hidden="true"
          className="bg-linear-to-b from-primary to-primary/25 bg-clip-text font-heading text-7xl leading-none font-bold tracking-tighter text-transparent tabular-nums @md:text-9xl"
        >
          {code}
        </p>
      ) : icon ? (
        <span
          aria-hidden="true"
          className="relative grid size-20 place-items-center rounded-3xl bg-primary-soft text-primary-emphasis shadow-sm ring-1 ring-primary/15 [&_svg]:size-9"
        >
          <span className="absolute inset-0 -z-10 animate-pulse rounded-3xl bg-primary/10 blur-xl motion-reduce:animate-none" />
          {icon}
        </span>
      ) : null}
      <div className="grid max-w-xl gap-3">
        {eyebrow ? (
          <p className="text-xs font-semibold tracking-[0.16em] text-primary-emphasis uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight text-balance @md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="text-base text-pretty text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>
      ) : null}
      {children ? <div className="grid w-full max-w-md gap-6 text-start">{children}</div> : null}
    </div>
  );
}

export interface HelpfulLink {
  label: string;
  href: string;
  description?: string;
}

function HelpfulLinks({ title, links }: { title: string; links: readonly HelpfulLink[] }) {
  const id = useId();
  return (
    <nav aria-labelledby={id} className="grid gap-2">
      <h2 id={id} className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <ul className="divide-y overflow-hidden rounded-xl border bg-surface">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              unstyled
              href={link.href}
              className="group flex items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <span className="grid flex-1">
                <span className="font-medium">{link.label}</span>
                {link.description ? (
                  <span className="text-sm text-muted-foreground">{link.description}</span>
                ) : null}
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function goBack() {
  window.history.back();
}

export interface NotFoundLabels {
  eyebrow: string;
  title: string;
  description: string;
  home: string;
  back: string;
  search: string;
  searchSubmit: string;
  links: string;
}

export const defaultNotFoundLabels: NotFoundLabels = {
  eyebrow: "Error 404",
  title: "We can't find that page",
  description: "It may have moved, or the link has a typo. Here are some ways back.",
  home: "Go home",
  back: "Go back",
  search: "Search the site",
  searchSubmit: "Search",
  links: "Popular pages",
};

export interface NotFoundPageProps extends Omit<ErrorPageProps, "title" | "children"> {
  homeHref?: string;
  /** Called by "Go back". Defaults to the browser's history; pass `null` to hide it. */
  onBack?: (() => void) | null;
  /** Shows a search box that calls this with the query. */
  onSearch?: (query: string) => void;
  links?: readonly HelpfulLink[];
  labels?: Partial<NotFoundLabels>;
}

/** 404: a way home, back, a search and helpful links. */
export function NotFoundPage({
  homeHref = "/",
  onBack = goBack,
  onSearch,
  links = [],
  labels: labelsProp,
  ...props
}: NotFoundPageProps) {
  const labels = { ...defaultNotFoundLabels, ...labelsProp };
  const searchId = useId();
  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    if (query) onSearch?.(query);
  };
  return (
    <ErrorPage
      code={404}
      eyebrow={labels.eyebrow}
      title={labels.title}
      description={labels.description}
      actions={
        <>
          <Button size="lg" startIcon={<Home />} asChild>
            <Link unstyled href={homeHref}>
              {labels.home}
            </Link>
          </Button>
          {onBack ? (
            <Button
              size="lg"
              variant="outline"
              startIcon={<ArrowLeft className="rtl:rotate-180" />}
              onClick={onBack}
            >
              {labels.back}
            </Button>
          ) : null}
        </>
      }
      {...props}
    >
      {onSearch || links.length > 0 ? (
        <>
          {onSearch ? (
            <form role="search" onSubmit={search} className="grid gap-2">
              <Label htmlFor={searchId}>{labels.search}</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input id={searchId} name="q" type="search" className="ps-9" />
                </div>
                <Button type="submit" variant="secondary">
                  {labels.searchSubmit}
                </Button>
              </div>
            </form>
          ) : null}
          {links.length > 0 ? <HelpfulLinks title={labels.links} links={links} /> : null}
        </>
      ) : null}
    </ErrorPage>
  );
}

export interface ForbiddenLabels {
  eyebrow: string;
  title: string;
  description: string;
  requestAccess: string;
  requested: string;
  switchAccount: string;
  home: string;
}

export const defaultForbiddenLabels: ForbiddenLabels = {
  eyebrow: "Error 403",
  title: "You don't have access to this page",
  description:
    "Your account is signed in but doesn't have permission. An administrator can give you access.",
  requestAccess: "Request access",
  requested: "Request sent. We'll email you when an administrator answers.",
  switchAccount: "Switch account",
  home: "Go home",
};

export interface ForbiddenPageProps extends Omit<ErrorPageProps, "title" | "children"> {
  /** Asks an administrator for access. Throw to show the message. */
  onRequestAccess?: () => void | Promise<void>;
  switchAccountHref?: string;
  homeHref?: string;
  labels?: Partial<ForbiddenLabels>;
}

/** 403: explains the missing permission and offers to request it. */
export function ForbiddenPage({
  onRequestAccess,
  switchAccountHref,
  homeHref = "/",
  labels: labelsProp,
  ...props
}: ForbiddenPageProps) {
  const labels = { ...defaultForbiddenLabels, ...labelsProp };
  const [state, setState] = useState<"idle" | "pending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  return (
    <ErrorPage
      code={403}
      eyebrow={labels.eyebrow}
      title={labels.title}
      description={labels.description}
      actions={
        <>
          {onRequestAccess && state !== "sent" ? (
            <Button
              size="lg"
              startIcon={<ShieldX />}
              loading={state === "pending"}
              onClick={async () => {
                setState("pending");
                setError(null);
                try {
                  await onRequestAccess();
                  setState("sent");
                } catch (caught) {
                  setError(caught instanceof Error ? caught.message : String(caught));
                  setState("idle");
                }
              }}
            >
              {labels.requestAccess}
            </Button>
          ) : null}
          {switchAccountHref ? (
            <Button size="lg" variant="outline" asChild>
              <Link unstyled href={switchAccountHref}>
                {labels.switchAccount}
              </Link>
            </Button>
          ) : null}
          <Button size="lg" variant="ghost" startIcon={<Home />} asChild>
            <Link unstyled href={homeHref}>
              {labels.home}
            </Link>
          </Button>
        </>
      }
      {...props}
    >
      <p
        role="status"
        className={cn(
          "rounded-lg border px-3 py-2 text-center text-sm empty:hidden",
          error
            ? "border-destructive/30 bg-destructive-soft text-destructive-emphasis"
            : "border-success/30 bg-success-soft text-success-emphasis",
        )}
      >
        {error ?? (state === "sent" ? labels.requested : null)}
      </p>
    </ErrorPage>
  );
}

export interface ServerErrorLabels {
  eyebrow: string;
  title: string;
  description: string;
  retry: string;
  home: string;
  status: string;
  reference: string;
  copy: string;
  copied: string;
}

export const defaultServerErrorLabels: ServerErrorLabels = {
  eyebrow: "Error 500",
  title: "Something went wrong on our side",
  description: "It's not you. We've been notified. Try again in a moment.",
  retry: "Try again",
  home: "Go home",
  status: "Check system status",
  reference: "Reference",
  copy: "Copy reference",
  copied: "Copied",
};

export interface ServerErrorPageProps extends Omit<ErrorPageProps, "title" | "children"> {
  onRetry?: () => void;
  /** A request or trace id to quote to support. */
  reference?: string;
  statusHref?: string;
  homeHref?: string;
  labels?: Partial<ServerErrorLabels>;
}

/** 500: a retry, the way home and a reference to quote to support. */
export function ServerErrorPage({
  onRetry,
  reference,
  statusHref,
  homeHref = "/",
  code = 500,
  labels: labelsProp,
  ...props
}: ServerErrorPageProps) {
  const labels = { ...defaultServerErrorLabels, ...labelsProp };
  const { copied, copy } = useCopyToClipboard();
  return (
    <ErrorPage
      code={code}
      eyebrow={labels.eyebrow}
      title={labels.title}
      description={labels.description}
      actions={
        <>
          {onRetry ? (
            <Button size="lg" startIcon={<RefreshCw />} onClick={onRetry}>
              {labels.retry}
            </Button>
          ) : null}
          <Button size="lg" variant={onRetry ? "outline" : "primary"} startIcon={<Home />} asChild>
            <Link unstyled href={homeHref}>
              {labels.home}
            </Link>
          </Button>
        </>
      }
      {...props}
    >
      {reference || statusHref ? (
        <div className="grid justify-items-center gap-3 text-sm">
          {reference ? (
            <div className="flex items-center gap-2 rounded-full border bg-surface py-1 ps-3 pe-1">
              <span className="text-muted-foreground">{labels.reference}</span>
              <code className="font-mono text-xs">{reference}</code>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full"
                startIcon={copied ? <Check /> : <Copy />}
                onClick={() => void copy(reference)}
              >
                {copied ? labels.copied : labels.copy}
              </Button>
            </div>
          ) : null}
          {statusHref ? <Link href={statusHref}>{labels.status}</Link> : null}
        </div>
      ) : null}
    </ErrorPage>
  );
}

export interface MaintenanceLabels {
  eyebrow: string;
  title: string;
  description: string;
  backIn: (time: string) => string;
  backSoon: string;
  remaining: (parts: { hours: number; minutes: number; seconds: number }) => string;
  status: string;
}

export const defaultMaintenanceLabels: MaintenanceLabels = {
  eyebrow: "Scheduled maintenance",
  title: "We're making improvements",
  description: "The site is briefly offline while we upgrade it. Your data is safe.",
  backIn: (time) => `Expected back at ${time}`,
  backSoon: "We'll be back any moment now.",
  remaining: ({ hours, minutes, seconds }) =>
    [hours ? `${hours}h` : null, `${minutes}m`, `${String(seconds).padStart(2, "0")}s`]
      .filter(Boolean)
      .join(" "),
  status: "Follow live updates",
};

export interface MaintenancePageProps extends Omit<ErrorPageProps, "title" | "children"> {
  /** When the work should end; shows the time and a live countdown. */
  until?: Date | number;
  statusHref?: string;
  /** Formats `until`. Defaults to the browser's time format. */
  formatTime?: (date: Date) => string;
  labels?: Partial<MaintenanceLabels>;
}

/** 503 for planned work, with the expected end time and a countdown. */
export function MaintenancePage({
  until,
  statusHref,
  formatTime = (date) => date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
  labels: labelsProp,
  ...props
}: MaintenancePageProps) {
  const labels = { ...defaultMaintenanceLabels, ...labelsProp };
  const now = useNow(1000);
  const end = until === undefined ? undefined : new Date(until);
  const left = end ? Math.max(0, Math.round((end.getTime() - now) / 1000)) : 0;
  return (
    <ErrorPage
      icon={<Wrench />}
      eyebrow={labels.eyebrow}
      title={labels.title}
      description={labels.description}
      actions={
        statusHref ? (
          <Button size="lg" variant="outline" asChild>
            <Link unstyled href={statusHref}>
              {labels.status}
            </Link>
          </Button>
        ) : null
      }
      {...props}
    >
      {end ? (
        <div className="grid justify-items-center gap-1 rounded-2xl border bg-surface px-6 py-4 text-center shadow-xs">
          <p className="text-sm text-muted-foreground">
            {left > 0 ? labels.backIn(formatTime(end)) : labels.backSoon}
          </p>
          {left > 0 ? (
            // The countdown updates every second, so it is not a live region; the end time above is.
            <p className="font-heading text-3xl font-semibold tabular-nums">
              {labels.remaining({
                hours: Math.floor(left / 3600),
                minutes: Math.floor((left % 3600) / 60),
                seconds: left % 60,
              })}
            </p>
          ) : null}
        </div>
      ) : null}
    </ErrorPage>
  );
}

export interface OfflineLabels {
  title: string;
  description: string;
  onlineTitle: string;
  onlineDescription: string;
  retry: string;
  reload: string;
}

export const defaultOfflineLabels: OfflineLabels = {
  title: "You're offline",
  description: "Check your Wi-Fi or mobile data. Anything you were doing is kept on this device.",
  onlineTitle: "You're back online",
  onlineDescription: "The connection is back. Pick up where you left off.",
  retry: "Try again",
  reload: "Continue",
};

export interface OfflinePageProps extends Omit<ErrorPageProps, "title" | "children"> {
  /**
   * Whether the connection works. Defaults to the browser's report, which only knows about the
   * local network; pass your own check, such as a failed request, to override it.
   */
  online?: boolean;
  /** Called by the button, such as reloading the request that failed. */
  onRetry?: () => void;
  labels?: Partial<OfflineLabels>;
}

/** Follows the connection: says you're offline, then announces when it's back. */
export function OfflinePage({
  online: onlineProp,
  onRetry,
  labels: labelsProp,
  ...props
}: OfflinePageProps) {
  const labels = { ...defaultOfflineLabels, ...labelsProp };
  const browserOnline = useOnlineStatus();
  const online = onlineProp ?? browserOnline;
  return (
    <div data-online={online || undefined} className="w-full">
      {/* Announces the change of connection; the page itself is not a live region. */}
      <p role="status" className="sr-only">
        {online ? labels.onlineTitle : labels.title}
      </p>
      <ErrorPage
        icon={online ? <Wifi /> : <WifiOff />}
        title={online ? labels.onlineTitle : labels.title}
        description={online ? labels.onlineDescription : labels.description}
        actions={
          onRetry ? (
            <Button
              size="lg"
              variant={online ? "primary" : "outline"}
              startIcon={<RefreshCw />}
              onClick={onRetry}
            >
              {online ? labels.reload : labels.retry}
            </Button>
          ) : null
        }
        {...props}
      />
    </div>
  );
}
