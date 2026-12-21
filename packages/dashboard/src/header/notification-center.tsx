"use client";

import type { Tone } from "@tibeb-ui/core";
import { Popover, PopoverContent, PopoverTrigger } from "@tibeb-ui/overlays";
import { useSound } from "@tibeb-ui/sound";
import { Button } from "@tibeb-ui/ui";
import { cn, formatDate, formatRelativeTime, toDate } from "@tibeb-ui/utils";
import { Bell, BellOff } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { defaultDashboardLabels } from "../config/labels.js";
import { useOptionalDashboard } from "../shell/context.js";
import { DashboardLink } from "../shell/link.js";

export interface DashboardNotification {
  id: string;
  title: string;
  description?: string;
  /** When it happened, shown relative to now ("5 minutes ago"). */
  time?: Date | string | number;
  read?: boolean;
  /** Where it leads. Opening it marks it read. */
  href?: string;
  /** Colors the unread marker: `destructive` for failures, `warning` for deadlines. */
  tone?: Tone;
  icon?: ReactNode;
}

export interface NotificationCenterProps {
  notifications: readonly DashboardNotification[];
  /** Called when a notification is opened or marked read. */
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  /** Called when a notification is chosen, after `onMarkRead`. */
  onSelect?: (notification: DashboardNotification) => void;
  /** Content under the list, such as a link to all notifications. */
  footer?: ReactNode;
  locale?: string;
  /** The moment relative times count from. Defaults to now. */
  now?: Date | string | number;
  className?: string;
}

const markerTones: Record<Tone, string> = {
  neutral: "bg-foreground",
  primary: "bg-primary",
  secondary: "bg-secondary",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
};

/**
 * The header's notification bell and its panel. The bell's name includes the unread count, new
 * arrivals are announced politely (and play the notification sound inside a `SoundProvider`),
 * and each notification can be opened or marked read.
 */
export function NotificationCenter({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onSelect,
  footer,
  locale,
  now,
  className,
}: NotificationCenterProps) {
  const dashboard = useOptionalDashboard();
  const labels = dashboard?.labels ?? defaultDashboardLabels;
  const { play } = useSound();
  const headingId = useId();
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((notification) => !notification.read);

  // Announce notifications that arrive after the first render, once each.
  const [seen, setSeen] = useState(() => new Set(notifications.map((item) => item.id)));
  const [announcement, setAnnouncement] = useState({ text: "", count: 0 });
  const fresh = unread.filter((notification) => !seen.has(notification.id));
  if (fresh.length > 0) {
    setSeen(new Set([...seen, ...fresh.map((item) => item.id)]));
    setAnnouncement((current) => ({
      text: labels.newNotification(fresh.at(-1)?.title ?? ""),
      count: current.count + 1,
    }));
  }
  const played = useRef(0);
  useEffect(() => {
    if (announcement.count > played.current) {
      played.current = announcement.count;
      play("notification");
    }
  }, [announcement.count, play]);

  const choose = (notification: DashboardNotification) => {
    if (!notification.read) onMarkRead?.(notification.id);
    onSelect?.(notification);
    setOpen(false);
  };

  const triggerLabel =
    unread.length > 0
      ? `${labels.notifications}, ${labels.unreadNotifications(unread.length)}`
      : labels.notifications;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        data-slot="notification-center"
        aria-label={triggerLabel}
        className={cn(
          "relative grid size-control-md place-items-center rounded-md text-foreground hover:bg-muted",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <Bell aria-hidden="true" className="size-4" />
        {unread.length > 0 ? (
          <span
            aria-hidden="true"
            data-count={unread.length > 9 ? "9+" : unread.length}
            // Drawn from an attribute, so the visible count is not text that differs from the label.
            className="absolute end-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[0.625rem] leading-none font-semibold text-destructive-foreground tabular-nums before:content-[attr(data-count)]"
          />
        ) : null}
      </PopoverTrigger>
      <span role="status" className="sr-only">
        {announcement.text}
      </span>
      <PopoverContent
        align="end"
        aria-labelledby={headingId}
        container={dashboard?.portalContainer}
        className="w-[min(24rem,calc(100vw-2rem))] p-0"
      >
        <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex items-baseline gap-2">
            <h2 id={headingId} className="text-sm font-semibold">
              {labels.notifications}
            </h2>
            {unread.length > 0 ? (
              <span className="text-xs text-muted-foreground">
                {labels.unreadNotifications(unread.length)}
              </span>
            ) : null}
          </div>
          {onMarkAllRead && unread.length > 0 ? (
            <Button variant="link" size="sm" className="h-auto" onClick={() => onMarkAllRead()}>
              {labels.markAllRead}
            </Button>
          ) : null}
        </div>
        {notifications.length === 0 ? (
          <div className="grid justify-items-center gap-2 px-4 py-10 text-center text-sm text-muted-foreground">
            <BellOff aria-hidden="true" className="size-6" />
            {labels.noNotifications}
          </div>
        ) : (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {notifications.map((notification) => (
              <li key={notification.id} className="relative">
                <NotificationRow
                  notification={notification}
                  locale={locale}
                  now={now}
                  unreadLabel={labels.unread}
                  onChoose={() => choose(notification)}
                />
              </li>
            ))}
          </ul>
        )}
        {footer ? <div className="border-t px-4 py-2.5 text-sm">{footer}</div> : null}
      </PopoverContent>
    </Popover>
  );
}

function NotificationRow({
  notification,
  locale,
  now,
  unreadLabel,
  onChoose,
}: {
  notification: DashboardNotification;
  locale: string | undefined;
  now: Date | string | number | undefined;
  unreadLabel: string;
  onChoose: () => void;
}) {
  const date = notification.time === undefined ? null : toDate(notification.time);
  const body = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          notification.read ? "bg-transparent" : markerTones[notification.tone ?? "primary"],
        )}
      />
      {notification.icon ? (
        <span aria-hidden="true" className="flex shrink-0 text-muted-foreground [&_svg]:size-4">
          {notification.icon}
        </span>
      ) : null}
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className={cn("text-sm", !notification.read && "font-medium")}>
          {notification.read ? null : <span className="sr-only">{unreadLabel}: </span>}
          {notification.title}
        </span>
        {notification.description ? (
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {notification.description}
          </span>
        ) : null}
        {date ? (
          <time
            dateTime={date.toISOString()}
            title={formatDate(date, { locale, dateStyle: "medium", timeStyle: "short" })}
            className="text-xs text-muted-foreground"
          >
            {formatRelativeTime(date, { locale, now })}
          </time>
        ) : null}
      </span>
    </>
  );
  const classes = cn(
    "flex w-full gap-3 px-4 py-3 text-start transition-colors duration-150 hover:bg-muted motion-reduce:transition-none",
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  );
  return notification.href ? (
    <DashboardLink href={notification.href} className={classes} onClick={onChoose}>
      {body}
    </DashboardLink>
  ) : (
    <button type="button" className={classes} onClick={onChoose}>
      {body}
    </button>
  );
}
