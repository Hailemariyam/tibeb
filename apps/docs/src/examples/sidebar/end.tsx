import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@tibeb-ui/dashboard";
import { Avatar, AvatarFallback, getInitials } from "@tibeb-ui/ui";
import { PanelRight } from "lucide-react";

const drivers = [
  { name: "Dawit Alemu", route: "Modjo → Kality", status: "On route", tone: "info" as const },
  { name: "Selam Tesfaye", route: "Adama depot", status: "Loading", tone: "warning" as const },
  {
    name: "Yonas Bekele",
    route: "Hawassa → Shashemene",
    status: "On route",
    tone: "info" as const,
  },
  { name: "Meron Haile", route: "Kality depot", status: "Free", tone: "success" as const },
];

// The sidebar follows the page in the markup, so the tab order matches what people see.
export default function SidebarEnd() {
  return (
    <SidebarProvider contained shortcut={false} className="h-[26rem] rounded-xl border">
      <SidebarInset landmark={false}>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <h3 className="text-sm font-medium">Load SF-88412</h3>
          <SidebarTrigger label="Drivers on shift" className="ms-auto -me-1.5">
            <PanelRight aria-hidden="true" className="rtl:-scale-x-100" />
          </SidebarTrigger>
        </header>
        <div className="m-4 flex-1 rounded-xl bg-muted/60" />
      </SidebarInset>
      <Sidebar side="end" label="Drivers on shift">
        <SidebarHeader className="border-b px-4 py-3">
          <p className="text-sm font-semibold">Drivers on shift</p>
          <p className="text-xs text-muted-foreground">Assign the load to a free driver.</p>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Addis Ababa region</SidebarGroupLabel>
            <SidebarMenu>
              {drivers.map((driver) => (
                <SidebarMenuItem key={driver.name}>
                  <SidebarMenuButton size="lg">
                    <Avatar size="sm">
                      <AvatarFallback>{getInitials(driver.name)}</AvatarFallback>
                    </Avatar>
                    <span className="grid min-w-0 flex-1 leading-tight">
                      <span className="truncate font-medium text-foreground">{driver.name}</span>
                      <span className="truncate text-xs">{driver.route}</span>
                    </span>
                    <SidebarMenuBadge tone={driver.tone}>{driver.status}</SidebarMenuBadge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}
