import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarTrigger,
} from "@tibeb-ui/dashboard";
import { SegmentedControl } from "@tibeb-ui/ui";
import { Warehouse } from "lucide-react";
import { useState } from "react";

const depots = ["Kality, Addis Ababa", "Modjo dry port", "Adama", "Dire Dawa", "Hawassa"];

export default function SidebarVariants() {
  const [variant, setVariant] = useState<"floating" | "inset">("floating");
  const [query, setQuery] = useState("");
  const shown = depots.filter((depot) => depot.toLowerCase().includes(query.toLowerCase()));
  return (
    <SidebarProvider contained shortcut={false} className="h-[28rem] rounded-xl border">
      <Sidebar label="Depots" variant={variant}>
        <SidebarHeader>
          <SidebarInput
            type="search"
            aria-label="Filter depots"
            placeholder="Filter depots…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Depots</SidebarGroupLabel>
            <SidebarMenu>
              {shown.map((depot, index) => (
                <SidebarMenuItem key={depot}>
                  <SidebarMenuButton isActive={index === 0}>
                    <Warehouse aria-hidden="true" />
                    <span>{depot}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup aria-busy="true">
            <SidebarGroupLabel>Recent loads</SidebarGroupLabel>
            <span className="sr-only">Loading recent loads…</span>
            <SidebarMenu>
              {["one", "two", "three"].map((key) => (
                <SidebarMenuItem key={key}>
                  <SidebarMenuSkeleton showIcon />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset landmark={false}>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ms-1.5" />
          <SegmentedControl
            aria-label="Variant"
            size="sm"
            value={variant}
            onValueChange={setVariant}
            options={[
              { value: "floating", label: "Floating" },
              { value: "inset", label: "Inset" },
            ]}
            className="ms-auto"
          />
        </header>
        <div className="m-4 flex-1 rounded-xl bg-muted/60" />
      </SidebarInset>
    </SidebarProvider>
  );
}
