"use client";

import type { Direction } from "@tibeb-ui/core";
import { useIsomorphicLayoutEffect } from "@tibeb-ui/hooks";
import { Direction as RadixDirection } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

export interface DirectionProviderProps {
  /** Text direction for everything inside. */
  dir: Direction;
  children?: ReactNode;
  /**
   * Also set `dir` on `<html>`, so that portaled content (menus, dialogs, toasts) and CSS
   * logical properties follow. Defaults to true. Server-rendered apps should also render
   * `<html dir>` themselves so the first paint is right.
   */
  applyToDocument?: boolean;
}

/**
 * Sets the text direction of an application. Components use logical CSS properties, and
 * keyboard behavior (arrow keys in tabs, sliders, radio groups and menus) and submenu sides
 * follow this direction. Render one near the root; use `DirectionScope` for a region.
 */
export function DirectionProvider({
  dir,
  children,
  applyToDocument = true,
}: DirectionProviderProps) {
  useIsomorphicLayoutEffect(() => {
    if (!applyToDocument) return;
    const root = document.documentElement;
    const previous = root.getAttribute("dir");
    root.setAttribute("dir", dir);
    return () => {
      if (previous === null) root.removeAttribute("dir");
      else root.setAttribute("dir", previous);
    };
  }, [dir, applyToDocument]);

  return <RadixDirection.Provider dir={dir}>{children}</RadixDirection.Provider>;
}

export interface DirectionScopeProps extends ComponentProps<"div"> {
  dir: Direction;
}

/**
 * A region with its own text direction, for example a right-to-left preview inside a
 * left-to-right page. Portaled content still follows `<html dir>`, so pass this element as the
 * `container` of overlays that must stay inside it.
 */
export function DirectionScope({ dir, ...props }: DirectionScopeProps) {
  return (
    <RadixDirection.Provider dir={dir}>
      <div data-slot="direction-scope" dir={dir} {...props} />
    </RadixDirection.Provider>
  );
}

/**
 * The current text direction from the nearest `DirectionProvider` or `DirectionScope`.
 * Returns `local` when given, and `ltr` outside any provider.
 */
export function useDirection(local?: Direction): Direction {
  return RadixDirection.useDirection(local);
}
