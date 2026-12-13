"use client";

import { useCallback, useRef, useState, type SetStateAction } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export interface UseControllableStateOptions<T> {
  /** Controlled value. When defined, the hook never changes the value itself. */
  value?: T | undefined;
  /** Initial value for uncontrolled usage. */
  defaultValue: T;
  /** Called with the next value whenever it changes, in both controlled and uncontrolled mode. */
  onChange?: ((value: T) => void) | undefined;
}

/**
 * State that can be controlled by a parent (`value` + `onChange`) or managed internally
 * (`defaultValue`). Components use this to support both patterns with one implementation.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [T, (next: SetStateAction<T>) => void] {
  const [internal, setInternal] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  // The setter reads the latest value and callback from refs so its identity stays stable.
  const currentRef = useRef(current);
  const onChangeRef = useRef(onChange);
  useIsomorphicLayoutEffect(() => {
    currentRef.current = current;
    onChangeRef.current = onChange;
  });

  const setValue = useCallback(
    (next: SetStateAction<T>) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(currentRef.current) : next;
      if (Object.is(resolved, currentRef.current)) return;
      if (!isControlled) {
        // Update eagerly so several functional updates in one event chain correctly.
        // In controlled mode the parent owns the value and may reject the change.
        currentRef.current = resolved;
        setInternal(resolved);
      }
      onChangeRef.current?.(resolved);
    },
    [isControlled],
  );

  return [current, setValue];
}
