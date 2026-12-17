import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Prose, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const composeHeader = `// Inside DashboardShell (or a DashboardProvider), header tools find the configuration themselves.
<DashboardHeader
  tools={
    <>
      <DashboardSearch commands={commands} />
      <NotificationCenter notifications={notifications} onMarkRead={markRead} />
      <ThemeSwitcher />
      <UserMenu user={user} onSignOut={signOut} />
    </>
  }
/>`;

export function DashboardHeaderPage() {
  return (
    <DocPage
      eyebrow="Dashboard"
      title="Header tools"
      description="Search with a command palette, notifications, workspace, theme and account menus. DashboardShell places them from its props; each also works on its own."
    >
      <Section
        title="Search and command palette"
        description="Finds every page the user can open, by name, section, keywords or description, followed by your actions. Choosing a page navigates to it; actions run their onSelect. In a shell, Ctrl/⌘+K opens it."
      >
        <Example name="dashboard/search" />
        <Prose>
          <p>
            Search needs the navigation, so it sits inside a <InlineCode>DashboardShell</InlineCode>{" "}
            or <InlineCode>DashboardProvider</InlineCode>. Actions take the same access rules as
            navigation items: the reminder action above requires{" "}
            <InlineCode>fees:remind</InlineCode>, and the payroll page{" "}
            <InlineCode>payroll:view</InlineCode>, which this user lacks.
          </p>
        </Prose>
      </Section>
      <Section
        title="Notifications"
        description="A count on the bell, a panel of recent notifications with unread markers and relative times, and “Mark all as read”. New notifications are announced and play the notification sound when sound is on."
      >
        <Example name="dashboard/notifications" />
      </Section>
      <Section
        title="Workspace, theme and account"
        description="The workspace switcher moves between organizations or environments. The theme switcher offers light, dark, system and any custom modes of the current theme. The user menu shows who is signed in, your links and sign out."
      >
        <Example name="dashboard/account-menus" />
        <Prose>
          <p>
            In the sidebar layout the workspace switcher sits at the top of the sidebar, in the
            split layout at the foot of the rail, and elsewhere in the header. The theme switcher
            needs a <InlineCode>ThemeProvider</InlineCode> and renders nothing without one.
          </p>
        </Prose>
      </Section>
      <Section title="Composing a header yourself">
        <CodeBlock code={composeHeader} label="Header tools in a custom layout" />
      </Section>
      <Section title="DashboardCommand">
        <PropsTable
          caption="DashboardCommand"
          rows={[
            {
              name: "id / label",
              type: "string",
              description: "A stable id and the visible name.",
            },
            {
              name: "onSelect",
              type: "() => void",
              description: "Runs when the action is chosen. The palette closes first.",
            },
            {
              name: "group",
              type: "string",
              default: '"Actions"',
              description: "The heading it is listed under.",
            },
            {
              name: "icon / keywords / shortcut",
              type: "ReactNode · string[] · string",
              description: "Decoration, extra search words and a displayed shortcut.",
            },
            {
              name: "permission / roles / feature",
              type: "AccessRules",
              description: "Hide the action from users without access.",
            },
          ]}
        />
      </Section>
      <Section title="DashboardNotification">
        <PropsTable
          caption="DashboardNotification"
          rows={[
            { name: "id / title", type: "string", description: "Required." },
            { name: "description", type: "string", description: "One line of detail." },
            {
              name: "time",
              type: "Date | string | number",
              description: "Shown relative to now: “5 minutes ago”.",
            },
            { name: "read", type: "boolean", description: "Read notifications lose the marker." },
            {
              name: "href",
              type: "string",
              description: "Choosing it navigates there and marks it read.",
            },
            {
              name: "tone / icon",
              type: "Tone · ReactNode",
              description: "The marker's color, always with the title in words.",
            },
          ]}
        />
      </Section>
      <Section title="Other props">
        <PropsTable
          caption="Header tool props"
          rows={[
            {
              name: "NotificationCenter",
              type: "notifications, onMarkRead, onMarkAllRead, onSelect, footer, locale",
              description: "Handlers update your own state or call your API.",
            },
            {
              name: "UserMenu",
              type: "user, items, onSignOut, showName",
              description:
                "user is { name, email?, avatar?, role? }. Items take href or onSelect, an icon, a shortcut and a destructive variant.",
            },
            {
              name: "WorkspaceSwitcher",
              type: "workspaces, value, onValueChange, onCreate, compact",
              description: "compact shows only the workspace's logo, with its name in a tooltip.",
            },
            {
              name: "ThemeSwitcher",
              type: "className",
              description: "Reads and sets the mode of the surrounding ThemeProvider.",
            },
            {
              name: "DashboardSearch",
              type: "commands, shortcut",
              description: 'shortcut defaults to "mod+k"; false turns it off.',
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Icon buttons have names that include their state: “Notifications, 2 unread”, “Theme: System”, “Workspace: Kaleb Lending”, “Account: Hana Tesfaye”.",
          "The search button announces its shortcut with aria-keyshortcuts. The palette is a dialog; arrow keys move through results and Enter chooses.",
          "After search navigates, focus moves to the new page rather than back to the button.",
          "Notifications that arrive while the page is open are announced in a polite live region, once each.",
          "Unread notifications say “Unread” to screen readers, not only with a colored dot.",
          "Menus are Radix dropdowns: arrow keys, typeahead, Escape to close, and focus returns to the trigger.",
        ]}
      />
    </DocPage>
  );
}
