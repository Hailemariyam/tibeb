"use client";

import { isApplePlatform, shortcutKeys } from "@tibeb-ui/hooks";
import { cn } from "@tibeb-ui/utils";
import { Fragment, useSyncExternalStore, type ComponentProps } from "react";

export type KbdProps = ComponentProps<"kbd">;

/**
 * A keycap: one key or a short key combination the reader can press, such as "Esc" or "⌘".
 * Renders a native `<kbd>`, which screen readers read as plain text. Adapts its colors inside
 * a Tooltip and inside filled buttons.
 *
 * Symbols such as ⌘ or ⇧ are read inconsistently; prefer `KbdShortcut`, which spells modifier
 * keys out for screen readers, or add the name yourself in a `sr-only` span.
 *
 * @example
 * <p>Press <Kbd>Esc</Kbd> to close.</p>
 */
export function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 shrink-0 items-center justify-center gap-1 rounded-sm bg-muted px-1 align-middle font-sans text-xs leading-none font-medium text-muted-foreground select-none",
        "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
        // Tooltips invert the colors, so the keycap becomes a lighter tint of the tooltip.
        "in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background",
        // On filled buttons the keycap keeps the button's text color (and its checked contrast)
        // and draws a faint outline instead of a fill.
        "in-[[data-size][data-variant=primary]]:bg-transparent in-[[data-size][data-variant=primary]]:text-current in-[[data-size][data-variant=primary]]:ring-1 in-[[data-size][data-variant=primary]]:ring-current/35",
        "in-[[data-size][data-variant=accent]]:bg-transparent in-[[data-size][data-variant=accent]]:text-current in-[[data-size][data-variant=accent]]:ring-1 in-[[data-size][data-variant=accent]]:ring-current/35",
        "in-[[data-size][data-variant=destructive]]:bg-transparent in-[[data-size][data-variant=destructive]]:text-current in-[[data-size][data-variant=destructive]]:ring-1 in-[[data-size][data-variant=destructive]]:ring-current/35",
        className,
      )}
      {...props}
    />
  );
}

export type KbdGroupProps = ComponentProps<"kbd">;

/**
 * Keeps several keycaps together, for a combination ("Ctrl" "K") or a sequence ("G" then "D").
 * Renders a `<kbd>`, the HTML element for a key combination.
 *
 * @example
 * <KbdGroup><Kbd>Ctrl</Kbd><Kbd>Shift</Kbd><Kbd>P</Kbd></KbdGroup>
 */
export function KbdGroup({ className, ...props }: KbdGroupProps) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1 align-middle font-sans", className)}
      {...props}
    />
  );
}

const subscribe = () => () => {};

/**
 * Whether to show Apple key symbols. Servers and the first (hydrating) render answer false, so
 * the markup matches; the browser then switches on Apple platforms.
 */
function useApplePlatform(): boolean {
  return useSyncExternalStore(subscribe, isApplePlatform, () => false);
}

export interface KbdShortcutProps extends Omit<KbdGroupProps, "children"> {
  /**
   * The shortcut, in the same format as `useKeyboardShortcut`: "mod+k", "shift+?", "alt+n".
   * "mod" is ⌘ on Apple platforms and Ctrl elsewhere, so one string drives both the handler
   * and the hint.
   */
  shortcut: string;
  /**
   * Draw the keys for this platform instead of detecting it, for example from the request's
   * User-Agent on the server so the first render is already right, or to show both forms.
   */
  platform?: "apple" | "other";
}

/**
 * A keyboard shortcut drawn for the reader's platform: "mod+k" shows ⌘ K on a Mac, iPhone or
 * iPad and Ctrl K elsewhere. Each key gets its own keycap.
 *
 * Screen readers hear the keys spelled out ("Command K", "Control K") instead of the symbols.
 * The server and the first render use the non-Apple form, so hydration never mismatches; Apple
 * symbols appear right after (pass `platform` when the server already knows it).
 *
 * @example
 * useKeyboardShortcut("mod+k", openSearch);
 * <KbdShortcut shortcut="mod+k" />
 */
export function KbdShortcut({ shortcut, platform, className, ...props }: KbdShortcutProps) {
  const detected = useApplePlatform();
  const keys = shortcutKeys(shortcut, platform ? platform === "apple" : detected);
  return (
    <KbdGroup data-slot="kbd-shortcut" className={className} {...props}>
      {keys.map((key, index) => (
        <Fragment key={`${index}-${key.label}`}>
          {/* A space between keys keeps the spoken name from running together ("Command K"). */}
          {index > 0 ? " " : null}
          <Kbd>
            {key.label === key.name ? (
              key.label
            ) : (
              <>
                {/* Symbols such as ⌘ and ⇧ draw small in most fonts, so they get a size up. */}
                <span aria-hidden="true" className={key.label.length === 1 ? "text-sm" : undefined}>
                  {key.label}
                </span>
                <span className="sr-only">{key.name}</span>
              </>
            )}
          </Kbd>
        </Fragment>
      ))}
    </KbdGroup>
  );
}
