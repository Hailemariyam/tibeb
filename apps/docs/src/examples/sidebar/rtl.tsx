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
  SidebarRail,
  SidebarTrigger,
} from "@tibeb-ui/dashboard";
import { DirectionScope } from "@tibeb-ui/ui";
import { FileCheck, LayoutDashboard, Package, Settings, Sun, Truck } from "lucide-react";
import { useState } from "react";

const items = [
  { title: "لوحة التحكم", icon: LayoutDashboard },
  { title: "الشحنات", icon: Package, badge: "٢٣", label: "٢٣ قيد النقل" },
  { title: "الأسطول", icon: Truck },
  { title: "التخليص الجمركي", icon: FileCheck, badge: "٤", label: "٤ مستندات للمراجعة" },
  { title: "الإعدادات", icon: Settings },
];

// The sidebar sits at the start edge, which is the right in Arabic; chevrons and tooltips follow.
export default function SidebarRtl() {
  const [page, setPage] = useState("الشحنات");
  return (
    <DirectionScope dir="rtl" lang="ar" className="w-full">
      <SidebarProvider contained shortcut={false} className="h-[26rem] rounded-xl border">
        <Sidebar label="شمس للشحن" closeLabel="إغلاق" collapsible="icon">
          <SidebarHeader>
            <SidebarMenuButton asChild size="lg" tooltip="شمس للشحن">
              <a href="#/components/sidebar">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <Sun aria-hidden="true" />
                </span>
                <span className="font-semibold text-foreground">شمس للشحن</span>
              </a>
            </SidebarMenuButton>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>المنصة</SidebarGroupLabel>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={page === item.title}
                      tooltip={item.title}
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
          <SidebarRail label="إظهار الشريط الجانبي أو إخفاؤه" />
        </Sidebar>
        <SidebarInset landmark={false}>
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger label="إظهار الشريط الجانبي أو إخفاؤه" className="-ms-1.5" />
            <h3 className="text-sm font-medium">{page}</h3>
          </header>
          <div className="m-4 flex-1 rounded-xl bg-muted/60" />
        </SidebarInset>
      </SidebarProvider>
    </DirectionScope>
  );
}
