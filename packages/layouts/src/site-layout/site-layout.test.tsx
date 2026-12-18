import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { describe, expect, it } from "vitest";
import { isCurrentLink, SiteFooter, SiteHeader, SiteLayout } from "./site-layout.js";

function RouterLink({ children, ...props }: LinkComponentProps) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  );
}

const links = [
  { label: "Product", href: "/product" },
  { label: "Pricing", href: "/pricing" },
  { label: "Customers", href: "/customers" },
];

describe("SiteLayout", () => {
  it("skips to the content without touching the URL", async () => {
    const user = userEvent.setup();
    const before = window.location.href;
    render(
      <SiteLayout header={<SiteHeader brand="Kuraz" links={links} />} footer={<SiteFooter />}>
        <h1>Home</h1>
      </SiteLayout>,
    );
    await user.tab();
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(skip).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("main")).toHaveFocus();
    expect(window.location.href).toBe(before);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("drops its landmarks when embedded", () => {
    render(
      <SiteLayout landmark={false}>
        <p>Embedded</p>
      </SiteLayout>,
    );
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Skip to content" })).not.toBeInTheDocument();
  });
});

describe("SiteHeader", () => {
  it("marks the current page and routes every link", () => {
    render(
      <LinkProvider linkComponent={RouterLink}>
        <SiteHeader brand="Kuraz" links={links} currentPath="/pricing/teams" />
      </LinkProvider>,
    );
    const nav = screen.getByRole("navigation", { name: "Main" });
    const pricing = within(nav).getByRole("link", { name: "Pricing" });
    expect(pricing).toHaveAttribute("aria-current", "page");
    expect(pricing).toHaveAttribute("data-router");
    expect(within(nav).getByRole("link", { name: "Product" })).not.toHaveAttribute("aria-current");
  });

  it("opens the menu, closes it on Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(
      <SiteHeader
        brand="Kuraz"
        links={links}
        actions={<button type="button">Get started</button>}
      />,
    );
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    const menu = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(menu).not.toBeVisible();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Close menu");
    expect(menu).toBeVisible();

    await user.keyboard("{Escape}");
    expect(menu).not.toBeVisible();
    expect(toggle).toHaveFocus();

    await user.click(toggle);
    await user.click(within(menu as HTMLElement).getByRole("link", { name: "Customers" }));
    expect(menu).not.toBeVisible();
  });
});

describe("SiteFooter", () => {
  it("names each link column and social link", () => {
    render(
      <SiteFooter
        brand="Kuraz"
        description="Invoicing for growing businesses."
        columns={[
          { title: "Product", links: [{ label: "Pricing", href: "/pricing" }] },
          { title: "Company", links: [{ label: "About", href: "/about" }] },
        ]}
        social={[{ label: "Kuraz on LinkedIn", href: "https://example.com/kuraz", icon: <svg /> }]}
        legal={<span>© 2026 Kuraz PLC</span>}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Product" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Company" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kuraz on LinkedIn" })).toBeInTheDocument();
    expect(screen.getByText("© 2026 Kuraz PLC")).toBeInTheDocument();
  });

  it("matches the current link exactly or by section", () => {
    expect(isCurrentLink("/", "/")).toBe(true);
    expect(isCurrentLink("/", "/pricing")).toBe(false);
    expect(isCurrentLink("/blog", "/blog/first-post")).toBe(true);
    expect(isCurrentLink("/blog", "/blogger")).toBe(false);
    expect(isCurrentLink("#pricing", "#pricing/x")).toBe(false);
  });
});
