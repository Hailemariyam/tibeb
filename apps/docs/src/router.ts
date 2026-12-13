import { useSyncExternalStore } from "react";

/**
 * Minimal hash router: `#/components/button` → `/components/button`.
 * Hash URLs work on any static host without server rewrites.
 */
function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readPath(): string {
  // Query strings (#/orders?page=2) belong to the page, not the route.
  const hash = window.location.hash.replace(/^#/, "").split("?")[0] ?? "";
  return hash.startsWith("/") ? hash : "/";
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, readPath, () => "/");
}

export function href(path: string): string {
  return `#${path}`;
}
