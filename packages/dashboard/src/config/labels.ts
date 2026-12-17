/** Every piece of interface text in the dashboard shell, for translation. */
export interface DashboardLabels {
  /** Accessible name of the main navigation. */
  navigation: string;
  skipToContent: string;
  openNavigation: string;
  /** Title of the navigation drawer on small screens. */
  navigationTitle: string;
  collapseSidebar: string;
  expandSidebar: string;
  /** Name of the toggle that shows an item's nested pages. */
  toggleSection: (label: string) => string;
  breadcrumbs: string;
  /** Read after links that open in a new tab. */
  newTab: string;
  /** Accessible name of the split layout's rail and the topbar's section list. */
  sections: string;
  /** Accessible name of a section's page list in the topbar and split layouts. */
  sectionPages: (section: string) => string;
  search: string;
  searchPlaceholder: string;
  searchEmpty: string;
  pages: string;
  actions: string;
  notifications: string;
  unreadNotifications: (count: number) => string;
  /** Read before an unread notification's title. */
  unread: string;
  markAllRead: string;
  noNotifications: string;
  /** Announced when a notification arrives. */
  newNotification: (title: string) => string;
  /** Accessible name of the user menu button. */
  account: (name: string) => string;
  signOut: string;
  theme: string;
  themeModes: { light: string; dark: string; system: string };
  workspace: string;
  createWorkspace: string;
  /** Default title of the side panel and its button. */
  panel: string;
  /** Name of the button that hides the side panel. */
  hidePanel: (title: string) => string;
}

export const defaultDashboardLabels: DashboardLabels = {
  navigation: "Main",
  skipToContent: "Skip to content",
  openNavigation: "Open navigation",
  navigationTitle: "Navigation",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  toggleSection: (label) => `${label} pages`,
  breadcrumbs: "Breadcrumb",
  newTab: "(opens in a new tab)",
  sections: "Sections",
  sectionPages: (section) => `${section} pages`,
  search: "Search",
  searchPlaceholder: "Search pages and actions…",
  searchEmpty: "No results found.",
  pages: "Pages",
  actions: "Actions",
  notifications: "Notifications",
  unreadNotifications: (count) => `${count} unread`,
  unread: "Unread",
  markAllRead: "Mark all as read",
  noNotifications: "You're all caught up.",
  newNotification: (title) => `New notification: ${title}`,
  account: (name) => `Account: ${name}`,
  signOut: "Sign out",
  theme: "Theme",
  themeModes: { light: "Light", dark: "Dark", system: "System" },
  workspace: "Workspace",
  createWorkspace: "Create workspace",
  panel: "Details",
  hidePanel: (title) => `Hide ${title}`,
};
