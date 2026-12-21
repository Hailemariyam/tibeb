import { act, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider, type SoundEngine } from "@tibeb-ui/sound";
import { createTheme, ThemeProvider } from "@tibeb-ui/themes";
import { FileDown, Landmark } from "lucide-react";
import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { createDashboard } from "../config/create-dashboard.js";
import { DashboardProvider } from "../shell/context.js";
import { NotificationCenter, type DashboardNotification } from "./notification-center.js";
import { DashboardSearch } from "./search.js";
import { ThemeSwitcher } from "./theme-switcher.js";
import { UserMenu } from "./user-menu.js";
import { WorkspaceSwitcher } from "./workspace-switcher.js";

const dashboard = createDashboard({
  brand: { name: "Kaleb Lending" },
  navigation: [
    { title: "Overview", items: [{ label: "Dashboard", href: "/" }] },
    {
      title: "Lending",
      items: [
        {
          label: "Loans",
          icon: Landmark,
          items: [
            { label: "Applications", href: "/loans/applications", keywords: ["pipeline"] },
            { label: "Disbursed", href: "/loans/disbursed" },
          ],
        },
        { label: "Write-offs", href: "/loans/write-offs", permission: "loans.write-off" },
      ],
    },
  ],
});

function withDashboard(ui: ReactNode, onNavigate = vi.fn()) {
  return render(
    <DashboardProvider dashboard={dashboard} currentPath="/" onNavigate={onNavigate}>
      {ui}
    </DashboardProvider>,
  );
}

describe("DashboardSearch", () => {
  it("finds pages by name, section or keyword and navigates", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    withDashboard(<DashboardSearch />, onNavigate);
    await user.click(screen.getByRole("button", { name: "Search" }));
    const palette = await screen.findByRole("dialog", { name: "Search" });
    // Write-offs needs a permission this user lacks.
    expect(within(palette).queryByText("Write-offs")).not.toBeInTheDocument();
    expect(within(palette).getByRole("group", { name: "Lending" })).toBeInTheDocument();

    await user.keyboard("pipeline");
    const options = within(palette).getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent("Loans / Applications");
    await user.keyboard("{Enter}");
    expect(onNavigate).toHaveBeenCalledWith("/loans/applications");
    expect(screen.queryByRole("dialog", { name: "Search" })).not.toBeInTheDocument();
  });

  it("opens with Ctrl+K and runs the actions the user may use", async () => {
    const user = userEvent.setup();
    const exportReport = vi.fn();
    withDashboard(
      <DashboardSearch
        commands={[
          {
            id: "export",
            label: "Export portfolio report",
            icon: <FileDown />,
            onSelect: exportReport,
          },
          { id: "purge", label: "Purge archive", permission: "admin.purge", onSelect: vi.fn() },
        ]}
      />,
    );
    await user.keyboard("{Control>}k{/Control}");
    const palette = await screen.findByRole("dialog", { name: "Search" });
    expect(within(palette).getByRole("group", { name: "Actions" })).toBeInTheDocument();
    expect(within(palette).queryByText("Purge archive")).not.toBeInTheDocument();
    await user.click(within(palette).getByRole("option", { name: "Export portfolio report" }));
    expect(exportReport).toHaveBeenCalledOnce();
  });

  it("can turn the shortcut off", async () => {
    const user = userEvent.setup();
    withDashboard(<DashboardSearch shortcut={false} />);
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search" })).not.toHaveAttribute("aria-keyshortcuts");
  });
});

const now = new Date("2026-12-14T09:00:00Z");
const initial: DashboardNotification[] = [
  {
    id: "n1",
    title: "Loan LN-1043 approved",
    description: "Abebe Kebede · ETB 85,000",
    time: new Date("2026-12-14T08:55:00Z"),
    href: "/loans/applications/1043",
  },
  {
    id: "n2",
    title: "Repayment received",
    time: new Date("2026-12-13T16:00:00Z"),
    tone: "success",
  },
  { id: "n3", title: "Weekly portfolio report ready", read: true },
];

function Notifications({ onNavigate = vi.fn() }: { onNavigate?: (href: string) => void }) {
  const [items, setItems] = useState(initial);
  const markRead = (id: string) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item)));
  return (
    <DashboardProvider dashboard={dashboard} currentPath="/" onNavigate={onNavigate}>
      <NotificationCenter
        notifications={items}
        now={now}
        locale="en"
        onMarkRead={markRead}
        onMarkAllRead={() =>
          setItems((current) => current.map((item) => ({ ...item, read: true })))
        }
      />
      <button
        type="button"
        onClick={() =>
          setItems((current) => [{ id: "n4", title: "Branch Hawassa hit its target" }, ...current])
        }
      >
        Simulate arrival
      </button>
    </DashboardProvider>
  );
}

describe("NotificationCenter", () => {
  it("names the bell with the unread count and lists notifications", async () => {
    const user = userEvent.setup();
    render(<Notifications />);
    const bell = screen.getByRole("button", { name: "Notifications, 2 unread" });
    await user.click(bell);
    const panel = await screen.findByRole("dialog", { name: "Notifications" });
    expect(panel).toHaveTextContent("2 unread");
    const approved = within(panel).getByRole("link", { name: /Loan LN-1043 approved/ });
    expect(approved).toHaveTextContent("Unread: Loan LN-1043 approved");
    expect(approved).toHaveTextContent("5 minutes ago");
    expect(
      within(panel).getByRole("button", { name: /Weekly portfolio report ready/ }),
    ).not.toHaveTextContent("Unread");
  });

  it("opens a notification, marking it read, and marks all read", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<Notifications onNavigate={onNavigate} />);
    await user.click(screen.getByRole("button", { name: "Notifications, 2 unread" }));
    await user.click(await screen.findByRole("link", { name: /Loan LN-1043 approved/ }));
    expect(onNavigate).toHaveBeenCalledWith("/loans/applications/1043");
    expect(screen.getByRole("button", { name: "Notifications, 1 unread" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    await user.click(await screen.findByRole("button", { name: "Mark all as read" }));
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
  });

  it("announces a new notification and plays its sound once", async () => {
    const user = userEvent.setup();
    const engine = {
      play: vi.fn(),
      setVolume: vi.fn(),
      setSounds: vi.fn(),
      supported: true,
    } satisfies SoundEngine;
    render(
      <SoundProvider engine={engine} defaultEnabled>
        <Notifications />
      </SoundProvider>,
    );
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await user.click(screen.getByRole("button", { name: "Simulate arrival" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "New notification: Branch Hawassa hit its target",
    );
    expect(engine.play.mock.calls.filter(([name]) => name === "notification")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Notifications, 3 unread" })).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    const user = userEvent.setup();
    render(<NotificationCenter notifications={[]} />);
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    expect(await screen.findByText("You're all caught up.")).toBeInTheDocument();
  });
});

describe("UserMenu", () => {
  it("shows who is signed in, account links and sign out", async () => {
    const user = userEvent.setup();
    const onSignOut = vi.fn();
    const onNavigate = vi.fn();
    withDashboard(
      <UserMenu
        user={{ name: "Selam Tesfaye", email: "selam@kaleb.example", role: "Branch manager" }}
        items={[
          { label: "Profile", href: "/profile" },
          { label: "Keyboard shortcuts", onSelect: vi.fn() },
        ]}
        onSignOut={onSignOut}
      />,
      onNavigate,
    );
    const trigger = screen.getByRole("button", { name: "Account: Selam Tesfaye" });
    // Initials are drawn from an attribute, so they never compete with the trigger's label.
    expect(trigger.querySelector("[data-initials]")).toHaveAttribute("data-initials", "ST");
    trigger.focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveTextContent("selam@kaleb.example");
    expect(menu).toHaveTextContent("Branch manager");
    await user.click(within(menu).getByRole("menuitem", { name: "Profile" }));
    expect(onNavigate).toHaveBeenCalledWith("/profile");

    trigger.focus();
    await user.keyboard("{Enter}");
    await user.click(await screen.findByRole("menuitem", { name: "Sign out" }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });
});

describe("WorkspaceSwitcher", () => {
  const branches = [
    { id: "bole", name: "Bole branch", description: "Addis Ababa" },
    { id: "hawassa", name: "Hawassa branch", description: "Sidama" },
  ];

  it("switches workspaces and offers to create one", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onCreate = vi.fn();
    render(
      <WorkspaceSwitcher
        workspaces={branches}
        value="bole"
        onValueChange={onValueChange}
        onCreate={onCreate}
      />,
    );
    // Named by its visible text, after a hidden "Workspace:" prefix.
    const trigger = screen.getByRole("button", { name: "Workspace: Bole branch Addis Ababa" });
    trigger.focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitemradio", { name: /Bole branch/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.click(within(menu).getByRole("menuitemradio", { name: /Hawassa branch/ }));
    expect(onValueChange).toHaveBeenCalledWith("hawassa");

    trigger.focus();
    await user.keyboard("{Enter}");
    await user.click(await screen.findByRole("menuitem", { name: "Create workspace" }));
    expect(onCreate).toHaveBeenCalledOnce();
  });

  it("has a compact form that keeps its name", () => {
    render(
      <WorkspaceSwitcher workspaces={branches} value="hawassa" onValueChange={vi.fn()} compact />,
    );
    expect(screen.getByRole("button", { name: "Workspace: Hawassa branch" })).not.toHaveTextContent(
      "Sidama",
    );
  });
});

describe("ThemeSwitcher", () => {
  it("switches between light, dark, system and custom modes", async () => {
    const user = userEvent.setup();
    const theme = createTheme({
      customModes: { sepia: { label: "Sepia", base: "light", colors: { background: "#F4ECD8" } } },
    });
    render(
      <ThemeProvider theme={theme} defaultMode="light" storageKey={null}>
        <ThemeSwitcher />
      </ThemeProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Theme: Light" });
    trigger.focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(
      within(menu)
        .getAllByRole("menuitemradio")
        .map((item) => item.textContent),
    ).toEqual(["Light", "Dark", "System", "Sepia"]);
    await user.click(within(menu).getByRole("menuitemradio", { name: "Sepia" }));
    expect(document.documentElement.dataset.mode).toBe("sepia");
    expect(screen.getByRole("button", { name: "Theme: Sepia" })).toBeInTheDocument();
    act(() => {
      document.documentElement.removeAttribute("data-mode");
    });
  });

  it("renders nothing without a ThemeProvider", () => {
    const { container } = render(<ThemeSwitcher />);
    expect(container).toBeEmptyDOMElement();
  });
});
