"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ChevronsUpDown, Plus } from "lucide-react";
import type { ReactElement } from "react";
import { defaultDashboardLabels } from "../config/labels.js";
import { useOptionalDashboard } from "../shell/context.js";
import { useInlineEndSide } from "../shell/nav-tree.js";

export interface DashboardWorkspace {
  id: string;
  name: string;
  /** A second line, such as the plan or region. */
  description?: string;
  /** An image URL or an element. Defaults to the name's first letter. */
  logo?: string | ReactElement;
}

export interface WorkspaceSwitcherProps {
  workspaces: readonly DashboardWorkspace[];
  /** The active workspace's id. */
  value: string;
  onValueChange: (id: string) => void;
  /** Adds a "Create workspace" item. */
  onCreate?: () => void;
  /** Logo only, for a collapsed sidebar or a narrow header. */
  compact?: boolean;
  className?: string;
}

function WorkspaceLogo({
  workspace,
  className,
}: {
  workspace: DashboardWorkspace;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 shrink-0 place-items-center overflow-hidden rounded-md text-xs font-semibold",
        !workspace.logo && "bg-secondary text-secondary-foreground",
        className,
      )}
    >
      {typeof workspace.logo === "string" ? (
        <img src={workspace.logo} alt="" className="size-full object-cover" />
      ) : (
        (workspace.logo ?? Array.from(workspace.name.trim())[0]?.toLocaleUpperCase())
      )}
    </span>
  );
}

/**
 * Switches between organizations, branches or projects. The application decides what a
 * workspace is and loads its data when `onValueChange` fires.
 */
export function WorkspaceSwitcher({
  workspaces,
  value,
  onValueChange,
  onCreate,
  compact = false,
  className,
}: WorkspaceSwitcherProps) {
  const dashboard = useOptionalDashboard();
  const labels = dashboard?.labels ?? defaultDashboardLabels;
  const side = useInlineEndSide();
  const current = workspaces.find((workspace) => workspace.id === value) ?? workspaces[0];
  if (!current) return null;

  const trigger = (
    <DropdownMenuTrigger
      data-slot="workspace-switcher"
      // The compact form shows only a logo, so it needs a label. Otherwise the visible text is the
      // name, after a hidden "Workspace:" prefix, so speech users can say what they see.
      aria-label={compact ? `${labels.workspace}: ${current.name}` : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-md text-start hover:bg-muted",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        compact ? "size-10 justify-center" : "h-12 w-full px-2",
        className,
      )}
    >
      <WorkspaceLogo workspace={current} />
      {compact ? null : (
        <>
          <span className="grid min-w-0 flex-1 leading-tight">
            <span className="truncate text-sm font-medium">
              <span className="sr-only">{labels.workspace}:</span> {current.name}
            </span>
            {/* Keeps the name and description apart in the accessible name; a grid ignores it. */}{" "}
            {current.description ? (
              <span className="truncate text-xs text-muted-foreground">{current.description}</span>
            ) : null}
          </span>
          <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </>
      )}
    </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu>
      {compact ? (
        <Tooltip>
          <TooltipTrigger asChild>{trigger}</TooltipTrigger>
          <TooltipContent side={side} container={dashboard?.portalContainer}>
            {current.name}
          </TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <DropdownMenuContent
        align="start"
        side={compact ? side : "bottom"}
        container={dashboard?.portalContainer}
        className="w-64"
      >
        <DropdownMenuLabel>{labels.workspace}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={current.id} onValueChange={onValueChange}>
          {workspaces.map((workspace) => (
            <DropdownMenuRadioItem key={workspace.id} value={workspace.id} className="gap-2.5">
              <WorkspaceLogo workspace={workspace} className="size-6" />
              <span className="grid min-w-0 leading-tight">
                <span className="truncate">{workspace.name}</span>
                {workspace.description ? (
                  <span className="truncate text-xs text-muted-foreground">
                    {workspace.description}
                  </span>
                ) : null}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {onCreate ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onCreate()}>
              <Plus aria-hidden="true" className="size-4" />
              {labels.createWorkspace}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
