"use client";

import { useControllableState, useKeyboardShortcut } from "@tibeb/hooks";
import { Dialog, DialogContent, DialogDescription, DialogTitle, menuItemClasses } from "@tibeb/ui";
import { cn } from "@tibeb/utils";
import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { useReturnFocus } from "../internal/use-return-focus.js";

/**
 * A searchable list of commands: type to filter, arrow keys to move, Enter to run. Matching is
 * fuzzy and ranks the best results first; add `keywords` to items for synonyms or other
 * languages.
 */
export function Command({
  className,
  label = "Search",
  ...props
}: ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      // Names the search field (cmdk renders it as a visually hidden <label>).
      label={label}
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-xl bg-surface text-surface-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function CommandInput({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2 border-b px-3">
      <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "h-control-lg w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-[min(24rem,60dvh)] scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain p-1",
        className,
      )}
      {...props}
    />
  );
}

/** Shown when nothing matches. Say what was searched and suggest a next step. */
export function CommandEmpty({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-8 text-center text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export function CommandLoading(props: ComponentProps<typeof CommandPrimitive.Loading>) {
  return <CommandPrimitive.Loading data-slot="command-loading" {...props} />;
}

export function CommandGroup({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1 text-foreground",
        "**:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function CommandSeparator({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

/** A command. `onSelect` runs on click and on Enter. */
export function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        menuItemClasses,
        // cmdk marks state with data-selected="true" and data-disabled="true".
        "data-[selected=true]:bg-muted data-[selected=true]:text-foreground",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

/** A visual shortcut hint. Hide it from assistive technology with aria-hidden if it repeats. */
export function CommandShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ms-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface CommandDialogProps extends Omit<ComponentProps<typeof Command>, "title"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keyboard shortcut that toggles the palette, e.g. "mod+k". */
  shortcut?: string;
  /** Accessible name of the dialog. Defaults to "Command palette". */
  title?: string;
  /** Accessible description. Defaults to "Search for a page or action". */
  description?: string;
  children: ReactNode;
}

/**
 * A command palette in a modal dialog, opened by a shortcut such as ⌘K / Ctrl+K. Focus starts
 * in the search field and returns to where it was when the palette closes.
 */
export function CommandDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  shortcut,
  title = "Command palette",
  description = "Search for a page or action",
  className,
  children,
  ...props
}: CommandDialogProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  useKeyboardShortcut(shortcut ?? "", () => setOpen((current) => !current), {
    enabled: Boolean(shortcut),
  });
  const returnFocus = useReturnFocus();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="mt-[10dvh] max-w-xl gap-0 self-start overflow-hidden p-0"
        {...returnFocus}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command loop className={className} {...props}>
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}
