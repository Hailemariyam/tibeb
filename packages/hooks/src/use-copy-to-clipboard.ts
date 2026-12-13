"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseCopyToClipboardOptions {
  /** How long `copied` stays `true` after a successful copy, in milliseconds. Defaults to 2000. */
  resetAfter?: number;
}

export interface UseCopyToClipboardReturn {
  /** `true` for `resetAfter` milliseconds after a successful copy. */
  copied: boolean;
  /** The most recent copy error, if any. */
  error: Error | null;
  /** Copy text. Resolves to `true` on success. */
  copy: (text: string) => Promise<boolean>;
}

/** Copy text with the asynchronous Clipboard API and expose short-lived feedback state. */
export function useCopyToClipboard(
  options: UseCopyToClipboardOptions = {},
): UseCopyToClipboardReturn {
  const { resetAfter = 2000 } = options;
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      clearTimeout(timer.current);
      try {
        if (typeof navigator === "undefined" || !navigator.clipboard) {
          throw new Error("The Clipboard API is not available in this context.");
        }
        await navigator.clipboard.writeText(text);
        setError(null);
        setCopied(true);
        timer.current = setTimeout(() => setCopied(false), resetAfter);
        return true;
      } catch (cause) {
        setCopied(false);
        setError(cause instanceof Error ? cause : new Error(String(cause)));
        return false;
      }
    },
    [resetAfter],
  );

  return { copied, error, copy };
}
