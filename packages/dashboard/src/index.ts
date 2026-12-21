export {
  createAccessCheck,
  type AccessCheck,
  type AccessRules,
  type DashboardAccess,
} from "./config/access.js";
export { createDashboard } from "./config/create-dashboard.js";
export { defaultDashboardLabels, type DashboardLabels } from "./config/labels.js";
export {
  filterNavigation,
  findActiveTrail,
  flattenNavigation,
  itemHref,
  type ActiveTrail,
  type FilterNavigationOptions,
  type FlatNavItem,
} from "./config/navigation.js";
export { isExternalHref, isSafeHref, matchHref, normalizePath } from "./config/paths.js";
export type {
  Dashboard,
  DashboardAppearance,
  DashboardBrand,
  DashboardConfig,
  DashboardFooterConfig,
  DashboardFooterLink,
  DashboardHeaderConfig,
  DashboardIcon,
  DashboardIconComponent,
  DashboardLayoutConfig,
  DashboardLayoutType,
  DashboardNavGroup,
  DashboardNavItem,
  DashboardWidgetDefinition,
  NavBadge,
  NavGroupConfig,
  NavItemConfig,
  ResolvedIcon,
  ResolvedNavBadge,
  SidebarMode,
  WidgetConfig,
  WidgetSize,
} from "./config/types.js";
export {
  NotificationCenter,
  type DashboardNotification,
  type NotificationCenterProps,
} from "./header/notification-center.js";
export {
  DashboardSearch,
  type DashboardCommand,
  type DashboardSearchProps,
} from "./header/search.js";
export { ThemeSwitcher, type ThemeSwitcherProps } from "./header/theme-switcher.js";
export {
  UserMenu,
  type DashboardUser,
  type UserMenuItem,
  type UserMenuProps,
} from "./header/user-menu.js";
export {
  WorkspaceSwitcher,
  type DashboardWorkspace,
  type WorkspaceSwitcherProps,
} from "./header/workspace-switcher.js";
export {
  DashboardAsideDrawer,
  DashboardAsidePanel,
  DashboardAsideToggle,
  useDashboardAside,
  type DashboardAsideState,
} from "./shell/aside.js";
export { DashboardBrandMark, type DashboardBrandMarkProps } from "./shell/brand.js";
export {
  DashboardProvider,
  useDashboard,
  useOptionalDashboard,
  type DashboardContextValue,
  type DashboardLinkComponent,
  type DashboardProviderProps,
} from "./shell/context.js";
export { DashboardHeader, type DashboardHeaderProps } from "./shell/header.js";
export { DashboardLink, type DashboardLinkProps } from "./shell/link.js";
export { DashboardFooter, DashboardMain, type DashboardMainProps } from "./shell/main.js";
export { DashboardMobileNav, type DashboardMobileNavProps } from "./shell/mobile-nav.js";
export { NavTree, type NavTreeProps, type NavTreeVariant } from "./shell/nav-tree.js";
export {
  DashboardBreadcrumbs,
  DashboardPage,
  type DashboardBreadcrumbsProps,
  type DashboardCrumb,
  type DashboardPageProps,
} from "./shell/page.js";
export { DashboardShell, type DashboardShellProps } from "./shell/shell.js";
export {
  DashboardSidebar,
  type DashboardSidebarProps,
  type SidebarSlotState,
} from "./shell/sidebar.js";
export { DashboardSplitNav, type DashboardSplitNavProps } from "./shell/split-nav.js";
export {
  DashboardHorizontalNav,
  DashboardSecondaryNav,
  DashboardTopbarSections,
} from "./shell/top-nav.js";
export {
  SidebarProvider,
  useSidebar,
  type SidebarContextValue,
  type SidebarProviderProps,
  type SidebarState,
} from "./sidebar/context.js";
export {
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  sidebarMenuButtonVariants,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  type SidebarMenuActionProps,
  type SidebarMenuBadgeProps,
  type SidebarMenuButtonProps,
  type SidebarMenuButtonSize,
  type SidebarMenuButtonVariant,
  type SidebarMenuSkeletonProps,
  type SidebarMenuSubButtonProps,
} from "./sidebar/menu.js";
export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  type SidebarCollapsible,
  type SidebarGroupActionProps,
  type SidebarGroupLabelProps,
  type SidebarInsetProps,
  type SidebarProps,
  type SidebarRailProps,
  type SidebarSide,
  type SidebarTriggerProps,
  type SidebarVariant,
} from "./sidebar/sidebar.js";
export {
  defaultWidgetLayout,
  moveWidget,
  reconcileWidgetLayout,
  setWidgetVisible,
  type WidgetLayout,
} from "./widgets/layout.js";
export {
  useWidgetLayout,
  type UseWidgetLayoutOptions,
  type WidgetLayoutController,
} from "./widgets/use-widget-layout.js";
export {
  DashboardWidget,
  type DashboardWidgetLabels,
  type DashboardWidgetProps,
  type WidgetStatus,
} from "./widgets/widget.js";
export {
  WidgetCustomizer,
  WidgetGrid,
  type WidgetCustomizerLabels,
  type WidgetCustomizerProps,
  type WidgetGridProps,
} from "./widgets/widget-grid.js";
