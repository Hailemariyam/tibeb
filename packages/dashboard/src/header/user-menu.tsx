"use client";

import { formatShortcut } from "@tibeb-ui/hooks";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  getInitials,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ChevronDown, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { defaultDashboardLabels } from "../config/labels.js";
import { useOptionalDashboard } from "../shell/context.js";
import { DashboardLink } from "../shell/link.js";

export interface DashboardUser {
  name: string;
  email?: string;
  /** Image URL. Initials show while it loads or when it fails. */
  avatar?: string;
  /** Shown under the name, such as "Branch manager". */
  role?: string;
}

export interface UserMenuItem {
  id?: string;
  label: string;
  icon?: ReactNode;
  /** A page to open. Give `href` or `onSelect`. */
  href?: string;
  onSelect?: () => void;
  /** A shortcut to show, such as "mod+,". Register the shortcut yourself. */
  shortcut?: string;
  variant?: "default" | "destructive";
}

export interface UserMenuProps {
  user: DashboardUser;
  items?: readonly UserMenuItem[];
  /** Adds a "Sign out" item. */
  onSignOut?: () => void;
  /** Show the name beside the avatar on wide headers. Defaults to true. */
  showName?: boolean;
  className?: string;
}

/** The signed-in user's menu: who they are, account links and sign out. */
export function UserMenu({
  user,
  items = [],
  onSignOut,
  showName = true,
  className,
}: UserMenuProps) {
  const dashboard = useOptionalDashboard();
  const labels = dashboard?.labels ?? defaultDashboardLabels;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="user-menu"
        aria-label={labels.account(user.name)}
        className={cn(
          "flex h-control-md items-center gap-2 rounded-md px-1 text-sm hover:bg-muted",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <Avatar size="sm">
          {user.avatar ? <AvatarImage src={user.avatar} alt="" /> : null}
          {/* Drawn from an attribute: decorative, and not visible text competing with the label. */}
          <AvatarFallback
            aria-hidden="true"
            data-initials={getInitials(user.name)}
            className="before:content-[attr(data-initials)]"
          />
        </Avatar>
        {showName ? (
          <span
            aria-hidden="true"
            className="hidden max-w-40 truncate font-medium @6xl/dashboard:inline"
          >
            {user.name}
          </span>
        ) : null}
        <ChevronDown
          aria-hidden="true"
          className="hidden size-4 text-muted-foreground @6xl/dashboard:block"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={dashboard?.portalContainer} className="w-60">
        <DropdownMenuLabel className="grid gap-0.5 font-normal">
          <span className="truncate font-medium text-foreground">{user.name}</span>
          {user.email ? (
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
          ) : null}
          {user.role ? (
            <span className="truncate text-xs text-muted-foreground">{user.role}</span>
          ) : null}
        </DropdownMenuLabel>
        {items.length > 0 ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {items.map((item) => {
                const content = (
                  <>
                    {item.icon ? (
                      <span aria-hidden="true" className="flex [&_svg]:size-4">
                        {item.icon}
                      </span>
                    ) : null}
                    {item.label}
                    {item.shortcut ? (
                      <DropdownMenuShortcut>{formatShortcut(item.shortcut)}</DropdownMenuShortcut>
                    ) : null}
                  </>
                );
                return item.href ? (
                  <DropdownMenuItem key={item.id ?? item.label} variant={item.variant} asChild>
                    <DashboardLink href={item.href}>{content}</DashboardLink>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    key={item.id ?? item.label}
                    variant={item.variant}
                    onSelect={() => item.onSelect?.()}
                  >
                    {content}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          </>
        ) : null}
        {onSignOut ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onSignOut()}>
              <LogOut aria-hidden="true" className="size-4 rtl:-scale-x-100" />
              {labels.signOut}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
