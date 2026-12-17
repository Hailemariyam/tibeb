/**
 * Who may see a navigation item, group or widget. These rules only shape the interface: hiding an
 * item is not a security mechanism, so the application and its backend must still authorize every
 * route and request.
 */
export interface AccessRules {
  /** Permissions the user needs, all of them, such as `"loans.approve"`. */
  permission?: string | readonly string[];
  /** Roles that may see it. The user needs any one of them. */
  roles?: readonly string[];
  /** A feature flag that must be on. */
  feature?: string;
}

/**
 * What the signed-in user may do, supplied by the application. Leave a field out and the user
 * has none of it: an item that names a permission, role or feature stays hidden until the
 * application grants it.
 */
export interface DashboardAccess {
  /** Granted permissions, or a function that answers for one permission. */
  permissions?: Iterable<string> | ((permission: string) => boolean);
  /** The user's roles. */
  roles?: Iterable<string>;
  /** Enabled feature flags, as names or as a map of name to on/off. */
  features?: Iterable<string> | Readonly<Record<string, boolean>>;
}

/** Answers whether the user passes a set of access rules. */
export type AccessCheck = (rules: AccessRules) => boolean;

function isIterable(value: unknown): value is Iterable<string> {
  return typeof value === "object" && value !== null && Symbol.iterator in value;
}

/** Builds an access check from what the user may do. */
export function createAccessCheck(access: DashboardAccess = {}): AccessCheck {
  const { permissions, roles, features } = access;
  const granted = typeof permissions === "function" ? null : new Set(permissions ?? []);
  const hasPermission =
    typeof permissions === "function"
      ? permissions
      : (permission: string) => granted?.has(permission) ?? false;
  const userRoles = new Set(roles ?? []);
  const enabled = isIterable(features) ? new Set(features) : null;
  const isEnabled = (feature: string) =>
    enabled
      ? enabled.has(feature)
      : features
        ? (features as Record<string, boolean>)[feature] === true
        : false;

  return (rules) => {
    const required =
      rules.permission === undefined
        ? []
        : typeof rules.permission === "string"
          ? [rules.permission]
          : rules.permission;
    if (!required.every(hasPermission)) return false;
    if (rules.roles && rules.roles.length > 0 && !rules.roles.some((role) => userRoles.has(role))) {
      return false;
    }
    if (rules.feature !== undefined && !isEnabled(rules.feature)) return false;
    return true;
  };
}
