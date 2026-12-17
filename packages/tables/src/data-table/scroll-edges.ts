import { useEffect, useState } from "react";

export interface ScrollEdges {
  /** More content past the inline start edge (left in LTR, right in RTL). */
  start: boolean;
  /** More content past the inline end edge. */
  end: boolean;
}

/**
 * Tracks whether a sideways-scrolling box hides content past either edge, so the box can hint
 * that it scrolls. Pass the returned callback as the box's `ref`.
 *
 * Works in both directions: in RTL `scrollLeft` counts down from 0, so the distance from the
 * start edge is its absolute value.
 */
export function useScrollEdges<T extends HTMLElement>() {
  const [element, setElement] = useState<T | null>(null);
  const [edges, setEdges] = useState<ScrollEdges>({ start: false, end: false });

  useEffect(() => {
    if (!element || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const hidden = element.scrollWidth - element.clientWidth;
      const position = Math.abs(element.scrollLeft);
      const next = { start: position > 1, end: hidden - position > 1 };
      setEdges((current) =>
        current.start === next.start && current.end === next.end ? current : next,
      );
    };
    // The observer measures once on observe, and again whenever the box or its content
    // resizes, such as when columns are hidden or rows arrive.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", measure);
    };
  }, [element]);

  return [setElement, edges] as const;
}
