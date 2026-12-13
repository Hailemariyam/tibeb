"use client";

import { createContext, use, type ReactNode } from "react";

export interface StrictContextProviderProps<T> {
  value: T;
  children?: ReactNode;
}

/**
 * Create a context whose hook throws a descriptive error when used outside its provider,
 * instead of silently returning `undefined`.
 *
 * @example
 * const [DialogProvider, useDialogContext] = createStrictContext<DialogState>("Dialog");
 */
export function createStrictContext<T>(name: string) {
  const Context = createContext<T | null>(null);
  Context.displayName = `${name}Context`;

  function Provider({ value, children }: StrictContextProviderProps<T>) {
    return <Context value={value}>{children}</Context>;
  }
  Provider.displayName = `${name}Provider`;

  function useStrictContext(consumer?: string): T {
    const value = use(Context);
    if (value === null) {
      throw new Error(`[tibeb] ${consumer ?? `use${name}`} must be used within <${name}Provider>.`);
    }
    return value;
  }

  return [Provider, useStrictContext] as const;
}
