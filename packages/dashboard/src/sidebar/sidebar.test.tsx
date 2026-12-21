import { act, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Package, Truck } from "lucide-react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SidebarProvider, type SidebarProviderProps } from "./context.js";
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "./menu.js";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarTrigger,
  type SidebarProps,
} from "./sidebar.js";

function stubNarrowScreen() {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}

function Layout({
  sidebar,
  ...props
}: Omit<SidebarProviderProps, "children"> & { sidebar?: Partial<SidebarProps> }) {
  return (
    <SidebarProvider {...props}>
      <Sidebar label="Tsehay Freight" {...sidebar}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Shipments">
                  <Package aria-hidden="true" />
                  <span>Shipments</span>
                  <SidebarMenuBadge label="23 in transit">23</SidebarMenuBadge>
                </SidebarMenuButton>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton href="#delayed">Delayed</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Fleet">
                  <Truck aria-hidden="true" />
                  <span>Fleet</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <input aria-label="Search" />
      </SidebarInset>
    </SidebarProvider>
  );
}

describe("Sidebar", () => {
  it("expands and collapses from the trigger, which reports and points at the sidebar", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Layout onOpenChange={onOpenChange} className="custom-wrapper" />);
    const nav = screen.getByRole("navigation", { name: "Tsehay Freight" });
    const trigger = screen.getByRole("button", { name: "Toggle sidebar" });
    const sidebar = nav.closest('[data-slot="sidebar"]');

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", nav.id);
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Control+B Meta+B");
    expect(sidebar).toHaveAttribute("data-state", "expanded");
    expect(nav.closest('[data-slot="sidebar-wrapper"]')).toHaveClass("custom-wrapper", "flex");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(sidebar).toHaveAttribute("data-collapsible", "offcanvas");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("supports a controlled open state", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <p>{open ? "Open" : "Closed"}</p>
          <Layout open={open} onOpenChange={setOpen} />
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByText("Closed")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Toggle sidebar" }));
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Toggle sidebar" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("remembers the state with storageKey and toggles with Ctrl+B, except while typing", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Layout storageKey="tsehay:sidebar" />);
    const trigger = () => screen.getByRole("button", { name: "Toggle sidebar" });

    await user.keyboard("{Control>}b{/Control}");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(window.localStorage.getItem("tsehay:sidebar")).toBe("collapsed");

    await user.click(screen.getByRole("textbox", { name: "Search" }));
    await user.keyboard("{Control>}b{/Control}");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    unmount();
    render(<Layout storageKey="tsehay:sidebar" />);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps names in icon mode and shows tooltips only while collapsed", async () => {
    const user = userEvent.setup();
    render(<Layout defaultOpen={false} sidebar={{ collapsible: "icon" }} />);
    const nav = screen.getByRole("navigation", { name: "Tsehay Freight" });
    expect(nav.closest('[data-slot="sidebar"]')).toHaveAttribute("data-collapsible", "icon");
    expect(within(nav).getByRole("group", { name: "Platform" })).toBeInTheDocument();

    const shipments = within(nav).getByRole("button", { name: "Shipments, 23 in transit" });
    expect(shipments).toHaveAttribute("aria-current", "page");
    expect(shipments).toHaveAttribute("data-slot", "sidebar-menu-button");

    await user.tab();
    expect(shipments).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Shipments");

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Toggle sidebar" }));
    within(nav).getByRole("button", { name: "Fleet" }).focus();
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("opens as a drawer on narrow screens and returns focus when it closes", async () => {
    stubNarrowScreen();
    const user = userEvent.setup();
    render(<Layout />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: "Toggle sidebar" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(trigger);
    const drawer = screen.getByRole("dialog", { name: "Tsehay Freight" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", drawer.id);
    expect(drawer).toContainElement(document.activeElement as HTMLElement);
    expect(within(drawer).getByRole("navigation", { name: "Tsehay Freight" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Following a link inside closes the drawer.
    await user.click(trigger);
    await user.click(screen.getByRole("link", { name: "Delayed" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
