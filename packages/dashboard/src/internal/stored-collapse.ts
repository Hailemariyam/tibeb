// Whether a sidebar is collapsed can persist in localStorage: a tiny external store, for
// `useSyncExternalStore`, that follows other tabs and every component in this one. The dashboard
// shell and the sidebar primitives share it, so both store the same "collapsed"/"expanded" values.
const listeners = new Set<() => void>();

export function subscribeStoredCollapse(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The stored choice under `key`: true when collapsed, false when expanded, null when unset. */
export function readStoredCollapse(key: string | undefined): boolean | null {
  if (!key) return null;
  try {
    const value = window.localStorage.getItem(key);
    return value === "collapsed" ? true : value === "expanded" ? false : null;
  } catch {
    return null;
  }
}

export function writeStoredCollapse(key: string, collapsed: boolean) {
  try {
    window.localStorage.setItem(key, collapsed ? "collapsed" : "expanded");
  } catch {
    // Storage can be unavailable (private mode, quotas); the in-memory state still changes.
  }
  for (const listener of listeners) listener();
}
