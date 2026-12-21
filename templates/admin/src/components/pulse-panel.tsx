import { DashboardLink } from "@tibeb-ui/dashboard";
import { Progress } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ArrowUpRight, Sparkles, TriangleAlert } from "lucide-react";
import { useId } from "react";
import { isRevenue } from "../data/metrics.js";
import type { ActivityEvent } from "../data/types.js";
import { count, money, percent, timeAgo } from "../lib/format.js";
import { useAdminStore } from "../state/store.js";
import { PersonAvatar } from "./people.js";
import { stockLevel } from "./status.js";

/** The revenue the atelier aims for each day. */
export const DAILY_GOAL = 180_000;

const toneDot: Record<ActivityEvent["tone"], string> = {
  neutral: "bg-muted-foreground",
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-info",
  destructive: "bg-destructive",
};

function Section({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("grid gap-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <h3
          id={id}
          className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase"
        >
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/**
 * The side panel: today's goal, what needs attention, the live activity feed and who is
 * working. It reads everything from the store, so it stays current as people work.
 */
export function PulsePanel() {
  const { dataset, now, activity, team, products, orderSummary } = useAdminStore();
  const today = now.toISOString().slice(0, 10);
  const todays = dataset.orders.filter(
    (order) => order.placedAt.slice(0, 10) === today && isRevenue(order),
  );
  const revenue = todays.reduce((sum, order) => sum + order.total, 0);
  const share = revenue / DAILY_GOAL;
  const online = team.filter((member) => member.online && member.status === "active");
  const lowStock = products.filter(
    (product) => product.status === "active" && stockLevel(product) !== "healthy",
  ).length;
  const pending = orderSummary?.status.pending ?? 0;

  return (
    <>
      <Section title="Today's goal">
        <div className="relative overflow-hidden rounded-xl border bg-linear-to-br from-primary-soft via-surface to-accent-soft p-4">
          <Sparkles
            aria-hidden="true"
            className="absolute -end-2 -top-2 size-16 text-primary/10"
            strokeWidth={1}
          />
          <p className="text-xs text-muted-foreground">Revenue today</p>
          <p className="mt-1 font-heading text-2xl font-semibold tracking-tight tabular-nums">
            {money(revenue)}
          </p>
          <Progress
            value={Math.min(share, 1) * 100}
            aria-label="Progress towards today's goal"
            className="mt-3"
            size="sm"
          />
          <p className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>{percent(share, 0)} of goal</span>
            <span className="tabular-nums">{money(DAILY_GOAL)}</span>
          </p>
          <p className="mt-3 text-xs">
            <span className="font-medium tabular-nums">{count(todays.length)}</span>{" "}
            <span className="text-muted-foreground">orders so far</span>
          </p>
        </div>
      </Section>

      {pending > 0 || lowStock > 0 ? (
        <Section title="Needs attention">
          <ul className="grid gap-2">
            {pending > 0 ? (
              <li>
                <DashboardLink
                  href="/orders"
                  className="flex items-center gap-3 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2 text-sm outline-none hover:bg-warning-soft-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  <TriangleAlert aria-hidden="true" className="size-4 text-warning-emphasis" />
                  <span className="flex-1">
                    <span className="font-medium">{count(pending)}</span> orders awaiting payment
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
                </DashboardLink>
              </li>
            ) : null}
            {lowStock > 0 ? (
              <li>
                <DashboardLink
                  href="/products"
                  className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  <TriangleAlert aria-hidden="true" className="size-4 text-destructive" />
                  <span className="flex-1">
                    <span className="font-medium">{count(lowStock)}</span> products low or out of
                    stock
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
                </DashboardLink>
              </li>
            ) : null}
          </ul>
        </Section>
      ) : null}

      <Section title="Live activity">
        <ol className="relative grid gap-4 before:absolute before:inset-y-1 before:start-[0.3125rem] before:w-px before:bg-border">
          {activity.slice(0, 7).map((event) => (
            <li key={event.id} className="relative grid gap-0.5 ps-6 text-sm">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute start-0 top-1.5 size-2.5 rounded-full ring-4 ring-background",
                  toneDot[event.tone],
                )}
              />
              <p>
                <span className="font-medium">{event.actor}</span>{" "}
                <span className="text-muted-foreground">{event.action}</span>{" "}
                {event.href ? (
                  <DashboardLink
                    href={event.href}
                    className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                  >
                    {event.target}
                  </DashboardLink>
                ) : (
                  <span className="font-medium">{event.target}</span>
                )}
              </p>
              <time dateTime={event.at} className="text-xs text-muted-foreground">
                {timeAgo(event.at, now > new Date(event.at) ? now : new Date())}
              </time>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        title="Online now"
        action={
          <span className="text-xs text-muted-foreground tabular-nums">
            {count(online.length)} of {count(team.length)}
          </span>
        }
      >
        <ul className="grid gap-2.5">
          {online.map((member) => (
            <li key={member.id} className="flex items-center gap-3 text-sm">
              <PersonAvatar name={member.name} online />
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">{member.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {member.role} · {member.location}
                </span>
              </span>
              <span className="sr-only">online</span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
