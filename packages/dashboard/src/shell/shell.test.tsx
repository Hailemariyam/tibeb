import { act, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Activity, HandCoins, Landmark, LayoutDashboard } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDashboard } from "../config/create-dashboard.js";
import type { DashboardConfig, DashboardLayoutConfig } from "../config/types.js";
import { DashboardProvider } from "./context.js";
import { DashboardMain } from "./main.js";
import { DashboardBreadcrumbs, DashboardPage } from "./page.js";
import { DashboardShell, type DashboardShellProps } from "./shell.js";
import { DashboardSidebar } from "./sidebar.js";

const config: DashboardConfig = {
  brand: { name: "Kaleb Lending", titleTemplate: "%s · Kaleb Lending" },
  navigation: [
    {
      title: "Overview",
      items: [{ label: "Dashboard", href: "/", exact: true, icon: LayoutDashboard }],
    },
    {
      title: "Lending",
      icon: Landmark,
      items: [
        {
          label: "Loans",
          icon: Landmark,
          items: [
            {
              label: "Applications",
              href: "/loans/applications",
              badge: { value: 12, label: "12 waiting for review" },
            },
            { label: "Disbursed", href: "/loans/disbursed" },
          ],
        },
        { label: "Collections", href: "/collections", icon: HandCoins, roles: ["collector"] },
      ],
    },
    {
      title: "Help",
      icon: Activity,
      items: [{ label: "Status page", href: "https://status.example.com", icon: Activity }],
    },
  ],
  footer: { text: "© 2026 Kaleb Microfinance", links: [{ label: "Privacy", href: "/privacy" }] },
};

function dashboardWith(layout: DashboardLayoutConfig = {}) {
  return createDashboard({ ...config, layout });
}

type AppProps = Partial<DashboardShellProps> & { initialPath?: string };

function App({
  initialPath = "/loans/applications",
  dashboard = dashboardWith(),
  ...props
}: AppProps) {
  const [path, setPath] = useState(initialPath);
  return (
    <DashboardShell dashboard={dashboard} currentPath={path} onNavigate={setPath} {...props}>
      <DashboardPage title={path === "/" ? "Dashboard" : path} description="Branch portfolio.">
        <a href="#report">Download report</a>
      </DashboardPage>
    </DashboardShell>
  );
}

const sidebarNav = () => screen.getByRole("navigation", { name: "Main" });

afterEach(() => {
  document.title = "";
});

describe("DashboardShell: sidebar layout", () => {
  it("renders the configured navigation and marks the current page", () => {
    render(<App />);
    const nav = sidebarNav();
    expect(within(nav).getByText("Overview")).toBeInTheDocument();
    const current = within(nav).getByRole("link", { name: "Applications, 12 waiting for review" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("href", "/loans/applications");
    // The branch holding the current page starts open.
    expect(within(nav).getByRole("button", { name: "Loans" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(within(nav).getByRole("link", { name: "Dashboard" })).not.toHaveAttribute(
      "aria-current",
    );
    // Collections needs the collector role.
    expect(within(nav).queryByRole("link", { name: "Collections" })).not.toBeInTheDocument();
  });

  it("navigates on a plain click and leaves modified clicks to the browser", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<DashboardShell dashboard={dashboardWith()} currentPath="/" onNavigate={onNavigate} />);
    // Off its pages, the Loans branch starts closed.
    expect(
      within(sidebarNav()).queryByRole("link", { name: /Applications/ }),
    ).not.toBeInTheDocument();
    await user.click(within(sidebarNav()).getByRole("button", { name: "Loans" }));
    await user.click(within(sidebarNav()).getByRole("link", { name: /Applications/ }));
    expect(onNavigate).toHaveBeenCalledWith("/loans/applications");

    onNavigate.mockClear();
    const disbursed = within(sidebarNav()).getByRole("link", { name: "Disbursed" });
    disbursed.addEventListener("click", (event) => event.preventDefault());
    await user.keyboard("{Control>}");
    await user.click(disbursed);
    await user.keyboard("{/Control}");
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("uses the router's link component", () => {
    function RouterLink({ href, children, ...props }: ComponentProps<"a"> & { href: string }) {
      return (
        <a data-router="" href={`/app${href}`} {...props}>
          {children}
        </a>
      );
    }
    render(
      <DashboardShell
        dashboard={dashboardWith()}
        currentPath="/loans/disbursed"
        linkComponent={RouterLink}
      />,
    );
    expect(within(sidebarNav()).getByRole("link", { name: "Disbursed" })).toHaveAttribute(
      "href",
      "/app/loans/disbursed",
    );
  });

  it("opens external links in a new tab and says so", () => {
    render(<App />);
    const status = within(sidebarNav()).getByRole("link", {
      name: "Status page (opens in a new tab)",
    });
    expect(status).toHaveAttribute("target", "_blank");
    expect(status).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("follows the user's access", () => {
    const { rerender } = render(
      <DashboardShell
        dashboard={dashboardWith()}
        currentPath="/"
        access={{ roles: ["collector"] }}
      />,
    );
    expect(within(sidebarNav()).getByRole("link", { name: "Collections" })).toBeInTheDocument();
    rerender(
      <DashboardShell dashboard={dashboardWith()} currentPath="/" access={{ roles: ["teller"] }} />,
    );
    expect(
      within(sidebarNav()).queryByRole("link", { name: "Collections" }),
    ).not.toBeInTheDocument();
  });

  it("collapses to icons, keeps focus on the toggle and remembers the choice", async () => {
    const user = userEvent.setup();
    const dashboard = dashboardWith({ storageKey: "test-lending" });
    const { unmount } = render(<App dashboard={dashboard} />);
    const toggle = screen.getByRole("button", { name: "Collapse sidebar" });
    await user.click(toggle);

    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAccessibleName("Expand sidebar");
    expect(
      screen.getByText("Kaleb Lending", { selector: "[data-slot=dashboard-sidebar] .sr-only" }),
    ).toBeInTheDocument();
    // In icon mode, a branch opens its pages in a flyout.
    const loans = within(sidebarNav()).getByRole("button", { name: "Loans" });
    expect(loans).toHaveAttribute("aria-haspopup", "dialog");
    expect(window.localStorage.getItem("test-lending:sidebar")).toBe("collapsed");

    unmount();
    render(<App dashboard={dashboard} />);
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
    window.localStorage.clear();
  });

  it("opens a mini sidebar's flyout and navigates from it", async () => {
    const user = userEvent.setup();
    render(<App dashboard={dashboardWith({ sidebar: "mini" })} initialPath="/" />);
    expect(screen.queryByRole("button", { name: /sidebar/ })).not.toBeInTheDocument();
    await user.click(within(sidebarNav()).getByRole("button", { name: "Loans" }));
    const flyout = await screen.findByRole("dialog", { name: "Loans" });
    await user.click(within(flyout).getByRole("link", { name: "Disbursed" }));
    expect(screen.queryByRole("dialog", { name: "Loans" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("/loans/disbursed");
    await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());
  });

  it("returns focus to the menu button when the drawer closes without navigating", async () => {
    const user = userEvent.setup();
    render(<App initialPath="/" />);
    const menu = screen.getByRole("button", { name: "Open navigation" });
    await user.click(menu);
    await screen.findByRole("dialog", { name: "Kaleb Lending" });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Kaleb Lending" })).not.toBeInTheDocument();
    await waitFor(() => expect(menu).toHaveFocus());
  });

  it("toggles with Ctrl+B, except while typing", async () => {
    const user = userEvent.setup();
    render(
      <>
        <App />
        <input aria-label="Note" />
      </>,
    );
    await user.keyboard("{Control>}b{/Control}");
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
    await user.click(screen.getByRole("textbox", { name: "Note" }));
    await user.keyboard("{Control>}b{/Control}");
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
  });

  it("moves focus to the content after navigating, and the skip link does too", async () => {
    const user = userEvent.setup();
    render(<App initialPath="/" />);
    const main = screen.getByRole("main");
    await user.click(within(sidebarNav()).getByRole("button", { name: "Loans" }));
    await user.click(within(sidebarNav()).getByRole("link", { name: "Disbursed" }));
    expect(main).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Skip to content" }));
    expect(main).toHaveFocus();
  });

  it("opens the navigation drawer and closes it after navigating", async () => {
    const user = userEvent.setup();
    render(<App initialPath="/" />);
    const menu = screen.getByRole("button", { name: "Open navigation" });
    await user.click(menu);
    const drawer = await screen.findByRole("dialog", { name: "Kaleb Lending" });
    expect(menu).toHaveAttribute("aria-expanded", "true");
    await user.click(within(drawer).getByRole("button", { name: "Loans" }));
    await user.click(within(drawer).getByRole("link", { name: "Disbursed" }));
    expect(screen.queryByRole("dialog", { name: "Kaleb Lending" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("/loans/disbursed");
  });

  it("renders the footer and can leave out the main landmark", () => {
    render(<App landmarks={false} />);
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
    expect(screen.getByText("© 2026 Kaleb Microfinance")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
  });
});

describe("DashboardShell: other layouts", () => {
  it("topbar: sections in the header and the section's pages below", () => {
    render(<App dashboard={dashboardWith({ type: "topbar" })} />);
    const sections = screen.getByRole("navigation", { name: "Main" });
    expect(within(sections).getByRole("link", { name: "Loans" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(within(sections).getByRole("link", { name: "Loans" })).toHaveAttribute(
      "href",
      "/loans/applications",
    );
    const pages = screen.getByRole("navigation", { name: "Loans pages" });
    expect(within(pages).getByRole("link", { name: /Applications/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(pages).getByRole("link", { name: "Disbursed" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("horizontal: nested pages open in a dropdown", async () => {
    const user = userEvent.setup();
    render(<App dashboard={dashboardWith({ type: "horizontal" })} initialPath="/" />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    await user.click(within(nav).getByRole("button", { name: "Loans" }));
    const menu = await screen.findByRole("dialog", { name: "Loans" });
    await user.click(within(menu).getByRole("link", { name: "Disbursed" }));
    expect(screen.queryByRole("dialog", { name: "Loans" })).not.toBeInTheDocument();
    expect(within(nav).getByRole("button", { name: "Loans" })).toHaveAttribute("data-current");
  });

  it("split: a rail of sections beside the chosen section's pages", async () => {
    const user = userEvent.setup();
    render(<App dashboard={dashboardWith({ type: "split" })} />);
    const rail = screen.getByRole("tablist", { name: "Sections" });
    expect(within(rail).getByRole("tab", { name: "Lending" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("navigation", { name: "Lending pages" })).toBeInTheDocument();

    within(rail).getByRole("tab", { name: "Lending" }).focus();
    await user.keyboard("{ArrowDown}");
    expect(within(rail).getByRole("tab", { name: "Help" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("navigation", { name: "Help pages" })).toBeInTheDocument();
  });

  it("full-width: no sidebar, a menu button and the full width for content", () => {
    render(<App dashboard={dashboardWith({ type: "full-width" })} />);
    expect(screen.queryByRole("navigation", { name: "Main" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open navigation" })).toBeInTheDocument();
    expect(screen.getByRole("main").firstElementChild).not.toHaveClass("max-w-page");
  });

  it("keeps the page mounted, with its state and focus, when the layout changes", async () => {
    const user = userEvent.setup();
    const Page = ({ type }: { type: DashboardLayoutConfig["type"] }) => (
      <DashboardShell dashboard={dashboardWith({ type })} currentPath="/">
        <label>
          Note <input />
        </label>
      </DashboardShell>
    );
    const { rerender } = render(<Page type="sidebar" />);
    const field = screen.getByRole("textbox", { name: "Note" });
    await user.type(field, "Bole branch");
    for (const type of ["topbar", "split", "horizontal", "full-width", "sidebar"] as const) {
      rerender(<Page type={type} />);
      expect(screen.getByRole("textbox", { name: "Note" })).toBe(field);
      expect(field).toHaveValue("Bole branch");
      expect(field).toHaveFocus();
    }
  });

  it("custom: the provider and frame, with parts you compose", () => {
    render(
      <DashboardShell dashboard={dashboardWith({ type: "custom" })} currentPath="/collections">
        <DashboardSidebar />
        <DashboardMain>Custom content</DashboardMain>
      </DashboardShell>,
    );
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Custom content");
    expect(screen.queryByRole("button", { name: "Open navigation" })).not.toBeInTheDocument();
  });

  it("applies the configured theme to its own region when scoped", () => {
    const dashboard = createDashboard({ ...config, appearance: { preset: "creative" } });
    const { container } = render(<App dashboard={dashboard} scopeTheme />);
    const root = container.querySelector<HTMLElement>("[data-slot=dashboard]");
    expect(root?.style.getPropertyValue("--tb-primary")).not.toBe("");
  });
});

describe("DashboardPage", () => {
  it("shows breadcrumbs from the navigation, the heading, actions and the document title", () => {
    render(
      <DashboardProvider dashboard={dashboardWith()} currentPath="/loans/applications/1043">
        <DashboardPage
          title="Loan LN-1043"
          description="Abebe Kebede · ETB 85,000"
          actions={<button type="button">Approve</button>}
          breadcrumbs={[{ label: "LN-1043" }]}
        />
      </DashboardProvider>,
    );
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getByRole("link", { name: "Loans" })).toHaveAttribute(
      "href",
      "/loans/applications",
    );
    expect(within(crumbs).getByRole("link", { name: "Applications" })).toHaveAttribute(
      "href",
      "/loans/applications",
    );
    expect(within(crumbs).getByText("LN-1043")).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { level: 1, name: "Loan LN-1043" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(document.title).toBe("Loan LN-1043 · Kaleb Lending");
  });

  it("can hide breadcrumbs, and renders none off the navigation", () => {
    const { rerender } = render(
      <DashboardProvider dashboard={dashboardWith()} currentPath="/">
        <DashboardPage title="Dashboard" breadcrumbs={false} />
      </DashboardProvider>,
    );
    expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).not.toBeInTheDocument();
    rerender(
      <DashboardProvider dashboard={dashboardWith()} currentPath="/settings">
        <DashboardBreadcrumbs />
      </DashboardProvider>,
    );
    expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).not.toBeInTheDocument();
  });

  it("leaves out breadcrumbs that would only repeat a top-level page's heading", () => {
    const { rerender } = render(
      <DashboardProvider dashboard={dashboardWith()} currentPath="/">
        <DashboardPage title="Dashboard" />
      </DashboardProvider>,
    );
    expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).not.toBeInTheDocument();
    rerender(
      <DashboardProvider dashboard={dashboardWith()} currentPath="/">
        <DashboardPage title="Dashboard" breadcrumbs={[{ label: "Weekly summary" }]} />
      </DashboardProvider>,
    );
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/");
    expect(within(crumbs).getByText("Weekly summary")).toHaveAttribute("aria-current", "page");
  });

  it("restores the document title when it unmounts", () => {
    document.title = "Before";
    const { unmount } = render(
      <DashboardProvider dashboard={dashboardWith()} currentPath="/">
        <DashboardPage title="Dashboard" />
      </DashboardProvider>,
    );
    expect(document.title).toBe("Dashboard · Kaleb Lending");
    act(() => unmount());
    expect(document.title).toBe("Before");
  });
});

describe("DashboardShell: side panel", () => {
  const panel = (
    <ul>
      <li>Hirut approved loan 1043</li>
      <li>
        <a href="/loans/disbursed">See disbursed loans</a>
      </li>
    </ul>
  );

  it("shows a panel beside the page that a header button hides and remembers", async () => {
    const user = userEvent.setup();
    const dashboard = dashboardWith({ storageKey: "test-aside" });
    const { unmount } = render(<App dashboard={dashboard} aside={panel} asideTitle="Activity" />);
    const aside = screen.getByRole("complementary", { name: "Activity" });
    expect(aside).toHaveTextContent("Hirut approved loan 1043");

    const toggle = screen.getByRole("button", { name: "Activity", expanded: true });
    expect(toggle).toHaveAttribute("aria-controls", aside.id);
    await user.click(within(aside).getByRole("button", { name: "Hide Activity" }));
    expect(aside).not.toBeVisible();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(window.localStorage.getItem("test-aside:aside")).toBe("closed");

    unmount();
    render(<App dashboard={dashboard} aside={panel} asideTitle="Activity" />);
    // The wide-screen toggle controls the panel; the narrow-screen one opens a drawer.
    const reopened = screen
      .getAllByRole("button", { name: "Activity" })
      .find((button) => button.hasAttribute("aria-controls"))!;
    expect(reopened).toHaveAttribute("aria-expanded", "false");
    await user.click(reopened);
    expect(screen.getByRole("complementary", { name: "Activity" })).toBeVisible();
    window.localStorage.clear();
  });

  it("opens the panel in a drawer on narrow screens and returns focus", async () => {
    const user = userEvent.setup();
    render(<App aside={panel} />);
    const opener = screen
      .getAllByRole("button", { name: "Details" })
      .find((button) => button.getAttribute("aria-haspopup") === "dialog")!;
    await user.click(opener);
    const drawer = await screen.findByRole("dialog", { name: "Details" });
    expect(drawer).toHaveTextContent("Hirut approved loan 1043");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("is a section rather than a landmark when the dashboard is embedded", () => {
    render(<App aside={panel} landmarks={false} />);
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Details" })).toBeInTheDocument();
  });
});

describe("DashboardMain", () => {
  it("treats a query-only change as the same page and leaves focus alone", async () => {
    const user = userEvent.setup();
    function QueryApp() {
      const [path, setPath] = useState("/loans/applications");
      return (
        <DashboardShell dashboard={dashboardWith()} currentPath={path} onNavigate={setPath}>
          <DashboardPage title="Applications">
            <button type="button" onClick={() => setPath("/loans/applications?new")}>
              New application
            </button>
          </DashboardPage>
        </DashboardShell>
      );
    }
    render(<QueryApp />);
    const button = screen.getByRole("button", { name: "New application" });
    await user.click(button);
    expect(button).toHaveFocus();
  });
});
