"use client";

import { useControllableState, useKeyboardShortcut } from "@tibeb-ui/hooks";
import { useSound, type SoundName } from "@tibeb-ui/sound";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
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

/**
 * A line between groups, hidden while a search is typed unless `alwaysRender` is set. It is
 * drawn without a separator role: a listbox may only contain options and groups.
 */
export function CommandSeparator({
  className,
  alwaysRender = false,
  asChild: _asChild,
  ...props
}: ComponentProps<typeof CommandPrimitive.Separator>) {
  const searching = useCommandState((state: { search: string }) => state.search !== "");
  if (searching && !alwaysRender) return null;
  return (
    <div
      data-slot="command-separator"
      cmdk-separator=""
      role="none"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

export interface CommandItemProps extends ComponentProps<typeof CommandPrimitive.Item> {
  /** Sound played when the item runs. Defaults to "select"; `false` for silence. */
  sound?: SoundName | false;
}

/** A command. `onSelect` runs on click and on Enter. */
export function CommandItem({ className, onSelect, sound = "select", ...props }: CommandItemProps) {
  const { play } = useSound();
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden select-none",
        // cmdk writes data-selected and data-disabled as "true"/"false" on every item, so match
        // the value: the presence-based variants used by Radix menus would match "false" too.
        "data-[selected=true]:bg-muted data-[selected=true]:text-foreground",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
      onSelect={(value) => {
        if (sound) play(sound);
        onSelect?.(value);
      }}
    />
  );
}

/** A visual shortcut hint. Hide it from assistive technology with aria-hidden if it repeats. */
export function CommandShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "ms-auto text-xs tracking-widest text-muted-foreground [unicode-bidi:plaintext]",
        className,
      )}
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
  /**
   * Called as the palette closes, before focus returns to where it was. Call
   * `event.preventDefault()` to place focus yourself, e.g. after a command navigates.
   */
  onCloseAutoFocus?: (event: Event) => void;
  /** Element to portal into. Defaults to `document.body`. */
  container?: ComponentProps<typeof DialogContent>["container"];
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
  onCloseAutoFocus,
  container,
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
        container={container}
        className="mt-[10dvh] max-w-xl gap-0 self-start overflow-hidden p-0"
        onOpenAutoFocus={returnFocus.onOpenAutoFocus}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          returnFocus.onCloseAutoFocus(event);
        }}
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
