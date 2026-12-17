const SCHEME = /^([a-z][a-z0-9+.-]*):/i;
const SAFE_SCHEMES = new Set(["http", "https", "mailto", "tel"]);

/**
 * Whether an href is safe to put in a link: a relative path, a fragment, or an http(s), mailto or
 * tel URL. Navigation can come from JSON or a CMS, so `javascript:` and `data:` URLs are refused.
 */
export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  const scheme = SCHEME.exec(trimmed)?.[1];
  return scheme === undefined || SAFE_SCHEMES.has(scheme.toLowerCase());
}

/** Whether an href leaves the application: an absolute URL with a scheme, or `//host/path`. */
export function isExternalHref(href: string): boolean {
  return SCHEME.test(href.trim()) || href.trim().startsWith("//");
}

/**
 * Reduces an href or location to the path that routes compare: hash routes (`#/loans`) lose the
 * `#`, and the query, fragment and trailing slash are dropped.
 */
export function normalizePath(path: string): string {
  const withoutHash = path.startsWith("#/") ? path.slice(1) : path;
  const pathname = withoutHash.split(/[?#]/)[0] ?? "";
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return trimmed === "" ? "/" : trimmed;
}

/**
 * How well `href` matches the current path, for active route detection: higher is a closer
 * match, and -1 means no match. A link matches its own path and, unless `exact`, every path
 * below it (`/loans` matches `/loans/1043`). The root `/` matches only itself.
 */
export function matchHref(href: string, currentPath: string, exact = false): number {
  if (isExternalHref(href)) return -1;
  const target = normalizePath(href);
  const current = normalizePath(currentPath);
  // An exact match outranks a prefix match of the same link.
  if (target === current) return target.length + 1;
  if (exact || target === "/") return -1;
  return current.startsWith(`${target}/`) ? target.length : -1;
}
