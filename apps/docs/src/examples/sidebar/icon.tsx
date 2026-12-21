import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@tibeb-ui/dashboard";
import {
  BarChart3,
  Map as MapIcon,
  MessagesSquare,
  Package,
  Radio,
  Settings,
  Users,
} from "lucide-react";
import { useState } from "react";

const items = [
  { title: "Live map", icon: MapIcon },
  { title: "Loads", icon: Package, badge: "7", label: "7 unassigned" },
  { title: "Drivers", icon: Users },
  { title: "Messages", icon: MessagesSquare, badge: "3", label: "3 unread" },
  { title: "Reports", icon: BarChart3 },
];

// Starts collapsed: hover or focus an icon for its name. Dots stand in for counts.
export default function SidebarIcon() {
  const [page, setPage] = useState("Live map");
  return (
    <SidebarProvider
      contained
      defaultOpen={false}
      shortcut={false}
      className="h-[28rem] rounded-xl border"
    >
      <Sidebar label="Dispatch" collapsible="icon">
        <SidebarHeader>
          <SidebarMenuButton asChild size="lg" tooltip="Tsehay Dispatch">
            <a href="#/components/sidebar">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Radio aria-hidden="true" />
              </span>
              <span className="font-semibold text-foreground">Tsehay Dispatch</span>
            </a>
          </SidebarMenuButton>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={page === item.title}
                    tooltip={item.badge ? `${item.title} (${item.label})` : item.title}
                    onClick={() => setPage(item.title)}
                  >
                    <item.icon aria-hidden="true" />
                    <span>{item.title}</span>
                    {item.badge ? (
                      <SidebarMenuBadge label={item.label}>{item.badge}</SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings">
                <Settings aria-hidden="true" />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset landmark={false}>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ms-1.5" />
          <h3 className="text-sm font-medium">{page}</h3>
        </header>
        <div className="m-4 flex-1 rounded-xl bg-muted/60" />
      </SidebarInset>
    </SidebarProvider>
  );
}
