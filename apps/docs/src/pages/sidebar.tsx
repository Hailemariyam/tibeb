import { CodeBlock, InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";
import { href } from "../router.js";

const structure = `<SidebarProvider storageKey="tsehay:sidebar">
  <Sidebar label="Tsehay Freight" collapsible="icon">
    <SidebarHeader>{/* team switcher, search */}</SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Platform</SidebarGroupLabel>
        <SidebarGroupAction aria-label="Add project"><Plus /></SidebarGroupAction>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive tooltip="Shipments">
              <Link href="/shipments"><Package /><span>Shipments</span></Link>
            </SidebarMenuButton>
            <SidebarMenuAction aria-label="More for Shipments"><MoreHorizontal /></SidebarMenuAction>
            <SidebarMenuSub>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton href="/shipments/delayed">Delayed</SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>{/* user menu */}</SidebarFooter>
    <SidebarRail />
  </Sidebar>
  <SidebarInset>
    <header><SidebarTrigger /></header>
    {children}
  </SidebarInset>
</SidebarProvider>`;

const contained = `// Full page (the default): the sidebar sticks to the viewport while the document scrolls.
<SidebarProvider>…</SidebarProvider>

// Inside a panel, a dialog or a preview: fill the parent, and SidebarInset scrolls on its own.
<div className="h-[32rem]">
  <SidebarProvider contained>…</SidebarProvider>
</div>

// Wider or narrower: set the CSS variables on the provider.
<SidebarProvider style={{ "--sidebar-width": "18rem", "--sidebar-width-icon": "3.5rem" }}>`;

export function SidebarPage() {
  return (
    <DocPage
      eyebrow="Navigation"
      title="Sidebar"
      description="Composable parts for an application's side navigation: it collapses to icons or slides away, remembers its state, answers Ctrl/⌘+B and becomes a drawer on phones."
    >
      <ImportSection
        code={`import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@tibeb-ui/dashboard";`}
      />
      <Section
        title="App layout"
        description="A logistics company's app: a team switcher, collapsible sections with counts, project actions and a user menu. Collapse it with the button, the rail on its edge or Ctrl/⌘+B; on a phone the button opens it as a drawer."
      >
        <Example name="sidebar/demo" />
      </Section>
      <Section
        title="Collapse to icons"
        description='With collapsible="icon" the sidebar shrinks to a rail of icons. Each button keeps its label as its accessible name, the tooltip appears only while collapsed, and a badge inside a button turns into a dot.'
      >
        <Example name="sidebar/icon" />
      </Section>
      <Section
        title="Floating and inset"
        description="floating raises the sidebar on a rounded panel; inset sets it on a tinted ground and raises the page instead. SidebarInput filters the menu, and SidebarMenuSkeleton holds the place of items that are still loading."
      >
        <Example name="sidebar/variants" />
      </Section>
      <Section
        title="On the end side"
        description='side="end" puts it on the right in left-to-right layouts, for a panel of details or people beside the page. Place it after SidebarInset so the tab order matches what people see, and give the trigger a fitting icon and label.'
      >
        <Example name="sidebar/end" />
      </Section>
      <Section
        title="Right to left"
        description="Sides are logical: in Arabic the sidebar starts on the right, tooltips open to the left and the drawer slides in from the right. Translate the trigger, rail and close labels."
      >
        <Example name="sidebar/rtl" />
      </Section>
      <Section title="Sidebar or DashboardShell?">
        <Prose>
          <p>
            Both come from <InlineCode>@tibeb-ui/dashboard</InlineCode> and look the same. The{" "}
            <a href={href("/dashboard")}>dashboard shell</a> builds a whole application from one
            configuration: navigation with access rules, active-page detection, breadcrumbs, search,
            notifications and the user menu, in <a href={href("/dashboard/layouts")}>six layouts</a>
            . Choose it when your navigation is data, for example when items depend on roles or{" "}
            <a href={href("/dashboard/navigation")}>feature flags</a>.
          </p>
          <p>
            Choose these parts when you want to write the markup yourself: a team switcher, a custom
            footer, project actions, a second sidebar for details, or a sidebar inside a dialog. You
            decide which item is active and what each row contains.
          </p>
        </Prose>
      </Section>
      <Section
        title="Structure"
        description="A provider around the sidebar and the page. Groups hold menus; menu items hold a button, an optional action, badge and sub-menu."
      >
        <CodeBlock code={structure} label="Sidebar structure" />
        <CodeBlock code={contained} label="Full page or contained" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="SidebarProvider props"
          rows={[
            {
              name: "defaultOpen",
              type: "boolean",
              default: "true",
              description: "Start expanded on wide screens.",
            },
            {
              name: "open / onOpenChange",
              type: "boolean · (open) => void",
              description: "Control the expanded state, for example to store it on your server.",
            },
            {
              name: "storageKey",
              type: "string",
              description:
                "Remember the state in localStorage under this key, across visits and tabs. Leave it out to start from defaultOpen every time.",
            },
            {
              name: "shortcut",
              type: "string | false",
              default: '"mod+b"',
              description:
                "The shortcut that toggles the sidebar (Ctrl/⌘+B), or false for none. It is ignored while typing.",
            },
            {
              name: "contained",
              type: "boolean",
              default: "false",
              description:
                "Fill the parent instead of the viewport; SidebarInset scrolls on its own.",
            },
            {
              name: "style",
              type: "CSSProperties",
              description:
                "Set --sidebar-width and --sidebar-width-icon. They default to the theme's sidebar widths, 16rem and 4rem.",
            },
          ]}
        />
        <PropsTable
          caption="Sidebar props"
          rows={[
            {
              name: "side",
              type: '"start" | "end"',
              default: '"start"',
              description: "The edge it sits on, mirrored in right-to-left layouts.",
            },
            {
              name: "variant",
              type: '"sidebar" | "floating" | "inset"',
              default: '"sidebar"',
              description: "Flush with a border, a raised panel, or a raised page beside it.",
            },
            {
              name: "collapsible",
              type: '"offcanvas" | "icon" | "none"',
              default: '"offcanvas"',
              description:
                "Slide away, shrink to icons or stay open on wide screens. none also stays in place on phones.",
            },
            {
              name: "label",
              type: "string",
              description:
                "Names the sidebar: it becomes a navigation landmark and titles the drawer on phones.",
            },
            {
              name: "closeLabel",
              type: "string",
              default: '"Close"',
              description: "The name of the drawer's close button.",
            },
          ]}
        />
        <PropsTable
          caption="SidebarMenuButton props"
          rows={[
            {
              name: "isActive",
              type: "boolean",
              default: "false",
              description: 'The current page: sets aria-current="page" and the highlight.',
            },
            {
              name: "tooltip",
              type: "string | TooltipContentProps",
              description: "Shown on hover and focus while the sidebar is collapsed to icons.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Row height from the theme's control heights; lg fits two lines.",
            },
            {
              name: "variant",
              type: '"default" | "outline"',
              default: '"default"',
              description: "outline draws a raised row for an action.",
            },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: "Render your router's link with the button's look and behavior.",
            },
          ]}
        />
        <PropsTable
          caption="Other parts"
          rows={[
            {
              name: "SidebarTrigger",
              type: "label?, children?",
              description:
                'Toggles the sidebar or opens the drawer. Defaults to the label "Toggle sidebar" and a panel icon.',
            },
            {
              name: "SidebarRail",
              type: "label?",
              description: "A strip on the sidebar's edge that toggles it with a click.",
            },
            {
              name: "SidebarInset",
              type: "landmark?: boolean",
              description: "The page beside the sidebar, a main landmark unless landmark is false.",
            },
            {
              name: "SidebarMenuBadge",
              type: "tone?, label?",
              description:
                "A count or status. Inside the button it joins the item's name and becomes a dot when collapsed; label replaces the bare number for screen readers.",
            },
            {
              name: "SidebarMenuAction",
              type: "showOnHover?, asChild?",
              description: "An icon button at the end of an item, such as More. Needs aria-label.",
            },
            {
              name: "SidebarMenuSubButton",
              type: 'isActive?, size?: "sm" | "md", asChild?',
              description: "A link in a nested SidebarMenuSub.",
            },
            {
              name: "SidebarMenuSkeleton",
              type: "showIcon?",
              description: "A placeholder row while items load.",
            },
            {
              name: "useSidebar()",
              type: "{ state, open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }",
              description:
                'The state of the nearest provider: state is "expanded" or "collapsed", isMobile is true below 48rem.',
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Give the Sidebar a label and it is a navigation landmark with that name; the drawer on phones is a dialog with the same name.",
          "SidebarTrigger reports the state with aria-expanded, points at the sidebar with aria-controls and announces Ctrl/⌘+B with aria-keyshortcuts. The shortcut does nothing while typing in a field, where it means bold.",
          "Collapsed to icons, every button keeps its text label as its accessible name, and a badge's label stays part of it. Tooltips show the name to sighted pointer and keyboard users.",
          "A collapsed off-canvas sidebar is hidden from the tab order and from screen readers. If focus was inside when it collapsed, it moves to the trigger.",
          "On phones the drawer moves focus inside, keeps it there, closes with Escape, the close button or a tap outside, and closes when a link is followed. Focus then returns to the trigger.",
          'isActive sets aria-current="page", and in Windows High Contrast the current item is outlined, not only filled. Group labels name their groups.',
          "SidebarRail is for pointer users and stays out of the tab order; the trigger and the shortcut do the same from the keyboard.",
        ]}
      />
    </DocPage>
  );
}
