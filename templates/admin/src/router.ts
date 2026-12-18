import { useDashboard } from "@tibeb-ui/dashboard";
import { useCallback, useEffect, useState } from "react";

export type Route =
  | { name: "overview" }
  | { name: "analytics" }
  | { name: "orders" }
  | { name: "order"; id: string }
  | { name: "customers" }
  | { name: "products" }
  | { name: "fulfillment" }
  | { name: "team" }
  | { name: "settings"; section: SettingsSection }
  | { name: "not-found" };

export const settingsSections = [
  "general",
  "profile",
  "security",
  "notifications",
  "appearance",
  "billing",
  "integrations",
] as const;
export type SettingsSection = (typeof settingsSections)[number];

const isSection = (value: string): value is SettingsSection =>
  (settingsSections as readonly string[]).includes(value);

/** Matches a path such as "/orders/AA-10482" to a screen. */
export function matchRoute(path: string): Route {
  const [first = "", second, ...rest] = path.split("?")[0]!.split("/").filter(Boolean);
  if (rest.length > 0) return { name: "not-found" };
  switch (first) {
    case "":
      return { name: "overview" };
    case "analytics":
    case "customers":
    case "products":
    case "fulfillment":
    case "team":
      return second ? { name: "not-found" } : { name: first };
    case "orders":
      return second ? { name: "order", id: decodeURIComponent(second) } : { name: "orders" };
    case "settings":
      if (!second) return { name: "settings", section: "general" };
      return isSection(second) ? { name: "settings", section: second } : { name: "not-found" };
    default:
      return { name: "not-found" };
  }
}

function readHash(): string | null {
  const hash = window.location.hash;
  return hash.startsWith("#/") ? hash.slice(1) : null;
}

/**
 * The current path. With `hash`, it lives in the URL (`#/orders`) so pages can be bookmarked and
 * the back button works; without it, in memory, for an admin embedded in another page.
 */
export function useAdminLocation(initialPath: string, hash: boolean) {
  const [path, setPath] = useState(() => (hash ? (readHash() ?? initialPath) : initialPath));

  useEffect(() => {
    if (!hash) return;
    const onChange = () => setPath(readHash() ?? "/");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, [hash]);

  const navigate = useCallback(
    (href: string) => {
      if (hash) window.location.hash = href;
      setPath(href);
    },
    [hash],
  );
  return [path, navigate] as const;
}

/**
 * A query parameter of the current path, such as `?new` or `?status=paid`, and a setter that
 * keeps the path. Dialogs opened this way can be linked to, and the back button closes them.
 */
export function useSearchParam(name: string): [string | null, (value: string | null) => void] {
  const { currentPath, navigate } = useDashboard();
  const [pathname = "/", search = ""] = currentPath.split("?");
  const params = new URLSearchParams(search);
  const value = params.get(name);
  const set = (next: string | null) => {
    const updated = new URLSearchParams(search);
    if (next === null) updated.delete(name);
    else updated.set(name, next);
    const query = updated.toString().replace(/=(?=&|$)/g, "");
    navigate(query ? `${pathname}?${query}` : pathname);
  };
  return [value, set];
}
