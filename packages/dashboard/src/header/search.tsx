"use client";

import { formatShortcut } from "@tibeb-ui/hooks";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@tibeb-ui/overlays";
import { cn } from "@tibeb-ui/utils";
import { Search } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import type { AccessRules } from "../config/access.js";
import { flattenNavigation } from "../config/navigation.js";
import { NavIcon } from "../internal/icon.js";
import { useDashboard } from "../shell/context.js";

/** An action in the command palette, such as "New loan application" or "Export report". */
export interface DashboardCommand extends AccessRules {
  id: string;
  label: string;
  /** The heading it is listed under. Defaults to "Actions". */
  group?: string;
  icon?: ReactNode;
  /** Extra words that find it. */
  keywords?: readonly string[];
  /** A shortcut to show beside it, such as "mod+shift+n". Register the shortcut yourself. */
  shortcut?: string;
  onSelect: () => void;
}

export interface DashboardSearchProps {
  /** Actions listed after the pages. Commands the user lacks access to are left out. */
  commands?: readonly DashboardCommand[];
  /** Opens the palette from anywhere. Defaults to "mod+k"; false turns it off. */
  shortcut?: string | false;
  className?: string;
}

/**
 * Global search: a header button and a command palette (Ctrl/⌘+K) that finds every page the user
 * can open, by name, section or keyword, plus your actions. Choosing a page navigates to it.
 */
export function DashboardSearch({
  commands = [],
  shortcut = "mod+k",
  className,
}: DashboardSearchProps) {
  const { dashboard, navigation, labels, navigate, can, portalContainer } = useDashboard();
  // When navigation shares the header row, the search field stays an icon until there is room.
  const { type } = dashboard.layout;
  const sharesRow = type === "horizontal" || type === "topbar";
  const wide = sharesRow
    ? {
        button:
          "@5xl/dashboard:w-56 @5xl/dashboard:justify-start @5xl/dashboard:border @5xl/dashboard:border-input @5xl/dashboard:bg-surface @5xl/dashboard:px-3",
        text: "@5xl/dashboard:not-sr-only",
        kbd: "@5xl/dashboard:inline",
      }
    : {
        button:
          "@2xl/dashboard:w-56 @2xl/dashboard:justify-start @2xl/dashboard:border @2xl/dashboard:border-input @2xl/dashboard:bg-surface @2xl/dashboard:px-3",
        text: "@2xl/dashboard:not-sr-only",
        kbd: "@2xl/dashboard:inline",
      };
  const [open, setOpen] = useState(false);
  const navigated = useRef(false);
  const pages = flattenNavigation(navigation);
  const actions = commands.filter((command) => can(command));
  const actionGroups = new Map<string, DashboardCommand[]>();
  for (const command of actions) {
    const heading = command.group ?? labels.actions;
    actionGroups.set(heading, [...(actionGroups.get(heading) ?? []), command]);
  }

  const go = (href: string) => {
    navigated.current = true;
    setOpen(false);
    navigate(href);
  };

  return (
    <>
      <button
        type="button"
        data-slot="dashboard-search"
        aria-haspopup="dialog"
        aria-keyshortcuts={shortcut ? "Control+K Meta+K" : undefined}
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-control-md items-center gap-2 rounded-md text-sm text-muted-foreground",
          "transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          "w-control-md justify-center",
          wide.button,
          className,
        )}
      >
        <Search aria-hidden="true" className="size-4 shrink-0" />
        {/* The button's name. Visually hidden on narrow headers, where only the icon shows. */}
        <span className={cn("sr-only flex-1 text-start", wide.text)}>{labels.search}</span>
        {shortcut ? (
          <kbd
            aria-hidden="true"
            className={cn("hidden rounded border bg-muted px-1.5 font-sans text-xs", wide.kbd)}
          >
            {formatShortcut(shortcut)}
          </kbd>
        ) : null}
      </button>
      <CommandDialog
        open={open}
        onOpenChange={(next) => {
          if (next) navigated.current = false;
          setOpen(next);
        }}
        shortcut={shortcut || undefined}
        title={labels.search}
        description={labels.searchPlaceholder}
        container={portalContainer}
        // After navigating, focus belongs to the new page, not the search button.
        onCloseAutoFocus={(event) => {
          if (navigated.current) event.preventDefault();
        }}
      >
        <CommandInput placeholder={labels.searchPlaceholder} />
        <CommandList>
          <CommandEmpty>{labels.searchEmpty}</CommandEmpty>
          {navigation.map((group) => {
            const entries = pages.filter((page) => page.group.id === group.id);
            if (entries.length === 0) return null;
            return (
              <CommandGroup key={group.id} heading={group.title ?? labels.pages}>
                {entries.map(({ item, parents }) => (
                  <CommandItem
                    key={item.id}
                    value={item.id}
                    keywords={[
                      item.label,
                      ...parents.map((parent) => parent.label),
                      ...(group.title ? [group.title] : []),
                      ...(item.description ? [item.description] : []),
                      ...(item.keywords ?? []),
                    ]}
                    onSelect={() => go(item.href)}
                  >
                    <NavIcon
                      icon={item.icon ?? parents.at(-1)?.icon}
                      className="text-muted-foreground"
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {parents.length > 0 ? (
                        <span className="text-muted-foreground">
                          {parents.map((parent) => parent.label).join(" / ")} /{" "}
                        </span>
                      ) : null}
                      {item.label}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
          {[...actionGroups].map(([heading, entries]) => (
            <CommandGroup key={heading} heading={heading}>
              {entries.map((command) => (
                <CommandItem
                  key={command.id}
                  value={`action-${command.id}`}
                  keywords={[command.label, ...(command.keywords ?? [])]}
                  onSelect={() => {
                    setOpen(false);
                    command.onSelect();
                  }}
                >
                  {command.icon ? (
                    <span aria-hidden="true" className="flex text-muted-foreground [&_svg]:size-4">
                      {command.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1 truncate">{command.label}</span>
                  {command.shortcut ? (
                    <CommandShortcut>{formatShortcut(command.shortcut)}</CommandShortcut>
                  ) : null}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
