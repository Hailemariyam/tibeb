"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export interface UseCountdownReturn {
  /** Whole seconds left; 0 when stopped. */
  remaining: number;
  /** `true` while seconds remain. */
  active: boolean;
  /** Starts (or restarts) the countdown from this many seconds. */
  start: (seconds: number) => void;
  /** Stops at once and sets `remaining` to 0. */
  stop: () => void;
}

/**
 * A seconds countdown, such as the wait before a verification code can be sent again.
 *
 * @example
 * const cooldown = useCountdown();
 * <Button disabled={cooldown.active} onClick={() => { resend(); cooldown.start(30); }}>
 *   {cooldown.active ? `Resend in ${cooldown.remaining}s` : "Resend code"}
 * </Button>
 */
export function useCountdown(initialSeconds = 0): UseCountdownReturn {
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.ceil(initialSeconds)));

  const active = remaining > 0;
  // One interval for the whole run, so ticks never wait on a render.
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setRemaining((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => clearInterval(timer);
  }, [active]);

  const start = useCallback((seconds: number) => setRemaining(Math.max(0, Math.ceil(seconds))), []);
  const stop = useCallback(() => setRemaining(0), []);

  return { remaining, active, start, stop };
}

/**
 * The current time, refreshed every `intervalMs` (default one second), for clocks and
 * countdowns to a date. Each refresh re-renders the component, so pick the slowest interval the
 * display needs.
 *
 * @example
 * const now = useNow(60_000);
 * const minutesLeft = Math.ceil((until.getTime() - now) / 60_000);
 */
export function useNow(intervalMs = 1000): number {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const timer = setInterval(onChange, intervalMs);
      return () => clearInterval(timer);
    },
    [intervalMs],
  );
  // Round to the interval, so every read between two ticks returns the same value.
  const read = useCallback(() => Math.floor(Date.now() / intervalMs) * intervalMs, [intervalMs]);
  return useSyncExternalStore(subscribe, read, read);
}
