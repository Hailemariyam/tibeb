"use client";

import { useEffect, useState } from "react";

export interface UseScrollSpyOptions {
  /**
   * The band of the viewport that counts as "reading here", as an IntersectionObserver
   * `rootMargin`. Defaults to the top third, so a heading becomes current as it scrolls up.
   */
  rootMargin?: string;
}

/**
 * The id of the section being read, for a table of contents. Watches the elements with the
 * given ids (usually headings) and returns the first one inside the reading band. Between
 * headings, the last one passed stays current. `undefined` until a heading has been reached.
 */
export function useScrollSpy(
  ids: readonly string[],
  { rootMargin = "0px 0px -66% 0px" }: UseScrollSpyOptions = {},
): string | undefined {
  const [active, setActive] = useState<string>();
  // A stable key, so a new array with the same ids doesn't reconnect the observer.
  const key = ids.join("\n");

  useEffect(() => {
    if (!key || typeof IntersectionObserver === "undefined") return;
    const elements = key
      .split("\n")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    const inBand = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id);
          else inBand.delete(entry.target.id);
        }
        const first = elements.find((element) => inBand.has(element.id));
        if (first) setActive(first.id);
      },
      { rootMargin },
    );
    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [key, rootMargin]);

  return active;
}
