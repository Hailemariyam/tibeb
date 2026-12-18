import { Avatar, AvatarFallback, getInitials } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import type { ReactNode } from "react";

const tints = [
  "bg-primary-soft text-primary-emphasis",
  "bg-accent-soft text-accent-emphasis",
  "bg-info-soft text-info-emphasis",
  "bg-success-soft text-success-emphasis",
  "bg-warning-soft text-warning-emphasis",
] as const;

/** A stable tint per name, from theme tokens, so avatars stay readable in every preset. */
function tintFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return tints[hash % tints.length]!;
}

export interface PersonAvatarProps {
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Shows a presence dot; its meaning is also given as text by the caller. */
  online?: boolean;
  className?: string;
}

/** Initials in a tinted circle. Decorative: show the name beside it. */
export function PersonAvatar({ name, size = "sm", online, className }: PersonAvatarProps) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <Avatar size={size} aria-hidden="true">
        <AvatarFallback
          data-initials={getInitials(name)}
          className={cn("before:content-[attr(data-initials)]", tintFor(name))}
        />
      </Avatar>
      {online === undefined ? null : (
        <span
          aria-hidden="true"
          className={cn(
            "absolute end-0 bottom-0 size-2.5 rounded-full ring-2 ring-surface",
            online ? "bg-success" : "bg-muted-foreground/50",
          )}
        />
      )}
    </span>
  );
}

/** A name with an avatar and a second line, for table cells and lists. */
export function PersonCell({
  name,
  detail,
  online,
  action,
  className,
}: {
  name: string;
  detail?: ReactNode;
  online?: boolean;
  /** Replaces the name, such as a link or button that opens the person. */
  action?: ReactNode;
  /** Such as a minimum width, so a table column can't squeeze the name. */
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <PersonAvatar name={name} {...(online === undefined ? {} : { online })} />
      <div className="grid min-w-0">
        <span className="truncate font-medium">{action ?? name}</span>
        {detail ? <span className="truncate text-xs text-muted-foreground">{detail}</span> : null}
      </div>
    </div>
  );
}
