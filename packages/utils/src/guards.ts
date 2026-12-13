/** `true` for every value except `null` and `undefined`. Useful as an array filter. */
export function isDefined<T>(value: T): value is NonNullable<T> {
  return value !== null && value !== undefined;
}

/**
 * Throw when `condition` is falsy. Narrows types after the call.
 *
 * @example invariant(user, "User must be loaded before rendering the profile");
 */
export function invariant(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`[tibeb] ${message}`);
  }
}

/** Exhaustiveness check for `switch` statements over union types. */
export function assertNever(value: never, message = "Unexpected value"): never {
  throw new Error(`[tibeb] ${message}: ${JSON.stringify(value)}`);
}

/** Restrict `value` to the inclusive range `[min, max]`. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
