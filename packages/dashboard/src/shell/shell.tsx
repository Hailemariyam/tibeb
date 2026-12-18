"use client";

import { ThemeScope } from "@tibeb-ui/themes";
import { PortalContainerProvider } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import type { ComponentProps, ReactNode } from "react";
import { NotificationCenter, type DashboardNotification } from "../header/notification-center.js";
import { DashboardSearch, type DashboardCommand } from "../header/search.js";
import { ThemeSwitcher } from "../header/theme-switcher.js";
import { UserMenu, type DashboardUser, type UserMenuItem } from "../header/user-menu.js";
import { WorkspaceSwitcher, type DashboardWorkspace } from "../header/workspace-switcher.js";
import {
  DashboardAsideDrawer,
  DashboardAsidePanel,
  DashboardAsideToggle,
  useDashboardAside,
} from "./aside.js";
import { DashboardProvider, useDashboard, type DashboardProviderProps } from "./context.js";
import { DashboardHeader } from "./header.js";
import { DashboardFooter, DashboardMain } from "./main.js";
import { DashboardMobileNav } from "./mobile-nav.js";
import { DashboardSidebar, type SidebarSlotState } from "./sidebar.js";
import { DashboardSplitNav } from "./split-nav.js";
import { DashboardSecondaryNav } from "./top-nav.js";

export interface DashboardShellProps
  extends Omit<DashboardProviderProps, "children">, Omit<ComponentProps<"div">, "children"> {
  /** The current page, usually a `DashboardPage`. In the custom layout, the whole layout. */
  children?: ReactNode;
  /** The signed-in user, for the user menu. */
  user?: DashboardUser;
  userMenuItems?: readonly UserMenuItem[];
  onSignOut?: () => void;
  notifications?: readonly DashboardNotification[];
  onNotificationRead?: (id: string) => void;
  onAllNotificationsRead?: () => void;
  onNotificationSelect?: (notification: DashboardNotification) => void;
  /** Content under the notification list, such as a link to all notifications. */
  notificationsFooter?: ReactNode;
  workspaces?: readonly DashboardWorkspace[];
  /** The active workspace's id. */
  workspace?: string;
  onWorkspaceChange?: (id: string) => void;
  onCreateWorkspace?: () => void;
  /** Actions in the command palette, after the pages. */
  commands?: readonly DashboardCommand[];
  /** Extra header content before the standard tools, such as a "New" button. */
  headerActions?: ReactNode;
  /** Content at the bottom of the sidebar, such as a plan or storage meter. */
  sidebarBottom?: ReactNode | ((state: SidebarSlotState) => ReactNode);
  /**
   * A side panel at the end of every page, such as activity, team presence or goals. It sits
   * beside the page on wide screens, where a header button shows and hides it (remembered with
   * `layout.storageKey`), and opens in a drawer on narrow screens. Not used by the custom layout.
   */
  aside?: ReactNode;
  /** The panel's heading and the name of its button. Defaults to `labels.panel`. */
  asideTitle?: string;
  /** Show the panel beside the page until the user hides it. Defaults to true. */
  defaultAsideOpen?: boolean;
  /**
   * Apply the theme built from the configuration's `appearance` to this dashboard only, overlays
   * included. Usually you pass `dashboard.theme` to your `ThemeProvider` instead.
   */
  scopeTheme?: boolean;
  /**
   * Render a `<main>` landmark. Turn it off when the dashboard is embedded in another page's main
   * content. Defaults to true.
   */
  landmarks?: boolean;
  /** Keyboard shortcuts: Ctrl/⌘+K for search and Ctrl/⌘+B for the sidebar. Defaults to true. */
  shortcuts?: boolean;
}

/**
 * A complete application shell built from a `createDashboard` configuration: navigation in the
 * configured layout, a header with search, notifications, theme and user menus, breadcrumbs
 * through `DashboardPage`, a drawer on narrow screens and an optional footer. Pass the current
 * path from your router and the user's access; the configuration decides the rest.
 */
export function DashboardShell({
  dashboard,
  currentPath,
  onNavigate,
  linkComponent,
  access,
  sidebarCollapsed,
  defaultSidebarCollapsed,
  onSidebarCollapsedChange,
  ...props
}: DashboardShellProps) {
  return (
    <DashboardProvider
      dashboard={dashboard}
      currentPath={currentPath}
      {...(onNavigate ? { onNavigate } : {})}
      {...(linkComponent ? { linkComponent } : {})}
      {...(access ? { access } : {})}
      {...(sidebarCollapsed === undefined ? {} : { sidebarCollapsed })}
      {...(defaultSidebarCollapsed === undefined ? {} : { defaultSidebarCollapsed })}
      {...(onSidebarCollapsedChange ? { onSidebarCollapsedChange } : {})}
    >
      <ShellFrame {...props} />
    </DashboardProvider>
  );
}

type ShellFrameProps = Omit<DashboardShellProps, keyof Omit<DashboardProviderProps, "children">>;

function ShellFrame({
  children,
  user,
  userMenuItems,
  onSignOut,
  notifications,
  onNotificationRead,
  onAllNotificationsRead,
  onNotificationSelect,
  notificationsFooter,
  workspaces,
  workspace,
  onWorkspaceChange,
  onCreateWorkspace,
  commands,
  headerActions,
  sidebarBottom,
  aside,
  asideTitle,
  defaultAsideOpen = true,
  scopeTheme = false,
  landmarks = true,
  shortcuts = true,
  className,
  ...props
}: ShellFrameProps) {
  const { dashboard, labels, portalContainer, setPortalContainer, focusMain } = useDashboard();
  const { type } = dashboard.layout;
  const { header } = dashboard;
  const asideState = useDashboardAside(defaultAsideOpen);
  const hasAside = aside !== undefined && aside !== null && type !== "custom";
  const panelTitle = asideTitle ?? labels.panel;

  const workspaceSwitcher = (compact: boolean, className?: string) =>
    header.workspaceSwitcher &&
    workspaces &&
    workspaces.length > 0 &&
    workspace !== undefined &&
    onWorkspaceChange ? (
      <WorkspaceSwitcher
        workspaces={workspaces}
        value={workspace}
        onValueChange={onWorkspaceChange}
        {...(onCreateWorkspace ? { onCreate: onCreateWorkspace } : {})}
        compact={compact}
        {...(className ? { className } : {})}
      />
    ) : null;

  const tools = (
    <>
      {header.search ? (
        <DashboardSearch commands={commands} shortcut={shortcuts ? "mod+k" : false} />
      ) : null}
      {headerActions}
      {type === "horizontal" || type === "topbar" ? (
        // Navigation shares the header row, so the switcher shows only its logo until there is room.
        <>
          {workspaceSwitcher(true, "hidden @3xl/dashboard:flex @5xl/dashboard:hidden")}
          {workspaceSwitcher(false, "hidden h-control-md w-auto max-w-56 @5xl/dashboard:flex")}
        </>
      ) : type === "full-width" ? (
        workspaceSwitcher(false, "hidden h-control-md w-auto max-w-56 @3xl/dashboard:flex")
      ) : null}
      {header.themeSwitcher ? <ThemeSwitcher /> : null}
      {header.notifications && notifications ? (
        <NotificationCenter
          notifications={notifications}
          {...(onNotificationRead ? { onMarkRead: onNotificationRead } : {})}
          {...(onAllNotificationsRead ? { onMarkAllRead: onAllNotificationsRead } : {})}
          {...(onNotificationSelect ? { onSelect: onNotificationSelect } : {})}
          footer={notificationsFooter}
        />
      ) : null}
      {hasAside ? <DashboardAsideToggle state={asideState} title={panelTitle} /> : null}
      {header.userMenu && user ? (
        <UserMenu user={user} items={userMenuItems} {...(onSignOut ? { onSignOut } : {})} />
      ) : null}
    </>
  );

  const page = (
    <DashboardMain
      landmark={landmarks}
      footer={<DashboardFooter />}
      {...(hasAside ? { className: "min-w-0" } : {})}
    >
      {children}
    </DashboardMain>
  );
  const main = hasAside ? (
    <div className="flex min-h-0 flex-1">
      {page}
      <DashboardAsidePanel state={asideState} title={panelTitle} landmark={landmarks}>
        {aside}
      </DashboardAsidePanel>
    </div>
  ) : (
    page
  );
  const column = (content: ReactNode) => (
    <div className="flex min-w-0 flex-1 flex-col">{content}</div>
  );
  const hasWorkspaces = workspaceSwitcher(false) !== null;

  // One tree shape for every layout: only the navigation slot changes, so switching layouts
  // keeps the header, the page and everything in it mounted, with their state and focus.
  const navigation =
    type === "sidebar" ? (
      <DashboardSidebar
        shortcut={shortcuts}
        {...(hasWorkspaces
          ? { top: ({ collapsed }: SidebarSlotState) => workspaceSwitcher(collapsed) }
          : {})}
        {...(sidebarBottom ? { bottom: sidebarBottom } : {})}
      />
    ) : type === "split" ? (
      <DashboardSplitNav railBottom={workspaceSwitcher(true)} />
    ) : null;
  const layout: ReactNode =
    type === "custom" ? (
      children
    ) : (
      <>
        {navigation}
        {column(
          <>
            <DashboardHeader tools={tools} />
            {type === "topbar" ? <DashboardSecondaryNav /> : null}
            {main}
          </>,
        )}
      </>
    );

  // Every menu and dialog inside renders in the shell, so a scoped theme reaches it.
  const content = (
    <PortalContainerProvider container={portalContainer}>
      <button
        type="button"
        onClick={focusMain}
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
      >
        {labels.skipToContent}
      </button>
      <div className="@container/dashboard flex min-h-0 flex-1">{layout}</div>
      {type === "custom" ? null : <DashboardMobileNav top={workspaceSwitcher(false)} />}
      {hasAside ? (
        <DashboardAsideDrawer state={asideState} title={panelTitle}>
          {aside}
        </DashboardAsideDrawer>
      ) : null}
    </PortalContainerProvider>
  );
  const rootProps = {
    ...props,
    ref: setPortalContainer,
    "data-slot": "dashboard",
    "data-layout": type,
    className: cn(
      "relative flex h-dvh flex-col overflow-hidden bg-background text-foreground",
      className,
    ),
  };
  return scopeTheme && dashboard.theme ? (
    <ThemeScope theme={dashboard.theme} {...rootProps}>
      {content}
    </ThemeScope>
  ) : (
    <div {...rootProps}>{content}</div>
  );
}
