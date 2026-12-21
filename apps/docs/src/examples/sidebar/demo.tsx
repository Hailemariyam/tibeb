import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@tibeb-ui/dashboard";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@tibeb-ui/navigation";
import {
  Avatar,
  AvatarFallback,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Separator,
} from "@tibeb-ui/ui";
import {
  ChevronRight,
  ChevronsUpDown,
  Container,
  FileCheck,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Package,
  Plus,
  Route,
  Snowflake,
  Truck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

const href = "#/components/sidebar";
const freight = { name: "Tsehay Freight", place: "Addis Ababa" };
const teams = [
  freight,
  { name: "Tsehay Cold Chain", place: "Adama" },
  { name: "Tsehay Last Mile", place: "Hawassa" },
];
interface SubPage {
  title: string;
  badge?: string;
  label?: string;
  tone?: "warning";
}
interface Page extends SubPage {
  icon: LucideIcon;
  items?: SubPage[];
}
const platform: Page[] = [
  { title: "Overview", icon: LayoutDashboard },
  {
    title: "Shipments",
    icon: Package,
    items: [
      { title: "In transit", badge: "23", label: "23 in transit" },
      { title: "Delayed", badge: "2", label: "2 delayed", tone: "warning" },
    ],
  },
  { title: "Fleet", icon: Truck, items: [{ title: "Trucks" }, { title: "Drivers" }] },
  { title: "Customs", icon: FileCheck, badge: "4", label: "4 documents to review" },
];
const projects = [
  { title: "Modjo dry port", icon: Container },
  { title: "Djibouti corridor", icon: Route },
  { title: "Hawassa cold store", icon: Snowflake },
];

export default function SidebarDemo() {
  const [team, setTeam] = useState(freight);
  const [page, setPage] = useState("In transit");
  return (
    <SidebarProvider contained className="h-[32rem] rounded-xl border">
      <Sidebar label="Tsehay Freight" collapsible="icon">
        <SidebarHeader>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton size="lg" tooltip={team.name}>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <Truck aria-hidden="true" />
                </span>
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate font-semibold text-foreground">{team.name}</span>
                  <span className="truncate text-xs">{team.place}</span>
                </span>
                <ChevronsUpDown aria-hidden="true" className="ms-auto" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Teams</DropdownMenuLabel>
              {teams.map((item) => (
                <DropdownMenuItem key={item.name} onSelect={() => setTeam(item)}>
                  {item.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {platform.map((item) =>
                item.items ? (
                  <Collapsible key={item.title} asChild defaultOpen={item.title === "Shipments"}>
                    <SidebarMenuItem className="group/collapsible">
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip={item.title}>
                          <item.icon aria-hidden="true" />
                          <span>{item.title}</span>
                          <ChevronRight
                            aria-hidden="true"
                            className="ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 motion-reduce:transition-none rtl:rotate-180 rtl:group-data-[state=open]/collapsible:rotate-90"
                          />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items.map((sub) => (
                            <SidebarMenuSubItem key={sub.title}>
                              <SidebarMenuSubButton
                                href={href}
                                isActive={page === sub.title}
                                onClick={() => setPage(sub.title)}
                              >
                                <span>{sub.title}</span>
                                {sub.badge ? (
                                  <SidebarMenuBadge tone={sub.tone} label={sub.label}>
                                    {sub.badge}
                                  </SidebarMenuBadge>
                                ) : null}
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={page === item.title} tooltip={item.title}>
                      <a href={href} onClick={() => setPage(item.title)}>
                        <item.icon aria-hidden="true" />
                        <span>{item.title}</span>
                        {item.badge ? (
                          <SidebarMenuBadge label={item.label}>{item.badge}</SidebarMenuBadge>
                        ) : null}
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ),
              )}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add project">
              <Plus aria-hidden="true" />
            </SidebarGroupAction>
            <SidebarMenu>
              {projects.map((project) => (
                <SidebarMenuItem key={project.title}>
                  <SidebarMenuButton asChild tooltip={project.title}>
                    <a href={href}>
                      <project.icon aria-hidden="true" />
                      <span>{project.title}</span>
                    </a>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuAction showOnHover aria-label={`More for ${project.title}`}>
                        <MoreHorizontal aria-hidden="true" />
                      </SidebarMenuAction>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem>Open board</DropdownMenuItem>
                      <DropdownMenuItem>Share with a carrier</DropdownMenuItem>
                      <DropdownMenuItem>Archive</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton size="lg" tooltip="Hana Girma">
                <Avatar size="sm" shape="square" className="rounded-lg">
                  <AvatarFallback>HG</AvatarFallback>
                </Avatar>
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate font-medium text-foreground">Hana Girma</span>
                  <span className="truncate text-xs">hana@tsehay.example</span>
                </span>
                <ChevronsUpDown aria-hidden="true" className="ms-auto" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuItem>
                <UserRound aria-hidden="true" /> Account
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <LogOut aria-hidden="true" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset landmark={false}>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ms-1.5" />
          <Separator
            orientation="vertical"
            className="me-1 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:inline-flex">{team.name}</BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:inline-flex" />
              <BreadcrumbItem>
                <BreadcrumbPage>{page}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="grid flex-1 auto-rows-min gap-4 p-4 sm:grid-cols-3">
          {["a", "b", "c"].map((key) => (
            <div key={key} className="aspect-video rounded-xl bg-muted/60" />
          ))}
          <div className="min-h-64 rounded-xl bg-muted/60 sm:col-span-3" />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
