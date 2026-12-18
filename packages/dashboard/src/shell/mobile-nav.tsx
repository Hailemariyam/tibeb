"use client";

import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "@tibeb-ui/overlays";
import type { ReactNode } from "react";
import { BrandLogo } from "./brand.js";
import { useDashboard } from "./context.js";
import { NavTree } from "./nav-tree.js";

export interface DashboardMobileNavProps {
  /** Content above the navigation, such as a workspace switcher. */
  top?: ReactNode;
}

/**
 * The navigation drawer for narrow screens, opened by the header's menu button. Following a link
 * closes it and moves focus to the new page's content; closing it otherwise returns focus to the
 * menu button.
 */
export function DashboardMobileNav({ top }: DashboardMobileNavProps) {
  const {
    dashboard,
    navigation,
    labels,
    mobileNavOpen,
    setMobileNavOpen,
    portalContainer,
    drawerOrigin,
    currentPath,
    focusMain,
  } = useDashboard();
  return (
    <Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <DrawerContent
        side="start"
        size="sm"
        container={portalContainer}
        aria-describedby={undefined}
        // Radix would return focus to a dialog trigger, and the menu button is not one. After
        // choosing a page, focus goes to the new content; otherwise back to what opened the drawer.
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const { path, opener } = drawerOrigin.current;
          if (path !== currentPath || !opener?.isConnected) focusMain();
          else opener.focus();
        }}
      >
        <DrawerHeader className="h-header content-center py-0">
          <DrawerTitle className="flex items-center gap-2.5 text-sm">
            <BrandLogo />
            {dashboard.brand.name}
          </DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="grid content-start gap-3 p-2">
          {top}
          <nav aria-label={labels.navigation}>
            <NavTree groups={navigation} />
          </nav>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
