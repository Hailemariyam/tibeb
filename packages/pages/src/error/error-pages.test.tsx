import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { describe, expect, it, vi } from "vitest";
import {
  ErrorPage,
  ForbiddenPage,
  MaintenancePage,
  NotFoundPage,
  OfflinePage,
  ServerErrorPage,
} from "../index.js";

function setOnline(online: boolean) {
  Object.defineProperty(navigator, "onLine", { configurable: true, value: online });
  act(() => void window.dispatchEvent(new Event(online ? "online" : "offline")));
}

describe("ErrorPage", () => {
  it("hides the decorative code and titles the page", () => {
    render(<ErrorPage code={418} title="I'm a teapot" description="Short and stout." />);
    expect(screen.getByRole("heading", { level: 1, name: "I'm a teapot" })).toBeInTheDocument();
    expect(screen.getByText("418")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("NotFoundPage", () => {
  it("searches, goes back and lists helpful links", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onBack = vi.fn();
    render(
      <NotFoundPage
        homeHref="/app"
        onBack={onBack}
        onSearch={onSearch}
        links={[
          { label: "Orders", href: "/orders", description: "Track and manage orders" },
          { label: "Help centre", href: "/help" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/app");
    await user.click(screen.getByRole("button", { name: "Go back" }));
    expect(onBack).toHaveBeenCalled();

    const search = screen.getByRole("search");
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).not.toHaveBeenCalled();
    await user.type(
      screen.getByRole("searchbox", { name: "Search the site" }),
      " invoices {Enter}",
    );
    expect(onSearch).toHaveBeenCalledWith("invoices");
    expect(search).toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: "Popular pages" });
    expect(nav.querySelectorAll("a")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Orders/ })).toHaveAttribute("href", "/orders");
  });

  it("sends every link, buttons included, through the router", () => {
    const RouterLink = ({ children, ...props }: LinkComponentProps) => (
      <a data-router="" {...props}>
        {children}
      </a>
    );
    render(
      <LinkProvider linkComponent={RouterLink}>
        <NotFoundPage links={[{ label: "Orders", href: "/orders" }]} />
      </LinkProvider>,
    );
    const home = screen.getByRole("link", { name: "Go home" });
    expect(home).toHaveAttribute("data-router");
    expect(home).toHaveAttribute("data-slot", "button");
    expect(screen.getByRole("link", { name: "Orders" })).toHaveAttribute("data-router");
  });

  it("can hide the back button", () => {
    render(<NotFoundPage onBack={null} />);
    expect(screen.queryByRole("button", { name: "Go back" })).not.toBeInTheDocument();
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
  });
});

describe("ForbiddenPage", () => {
  it("requests access, retrying after a failure", async () => {
    const user = userEvent.setup();
    const onRequestAccess = vi
      .fn()
      .mockRejectedValueOnce(new Error("Couldn't reach the server."))
      .mockResolvedValueOnce(undefined);
    render(<ForbiddenPage onRequestAccess={onRequestAccess} switchAccountHref="/switch" />);
    await user.click(screen.getByRole("button", { name: "Request access" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Couldn't reach the server.");

    await user.click(screen.getByRole("button", { name: "Request access" }));
    expect(await screen.findByText(/Request sent/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Request access" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Switch account" })).toHaveAttribute("href", "/switch");
  });
});

describe("ServerErrorPage", () => {
  it("retries and copies the reference", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ServerErrorPage onRetry={onRetry} reference="req_9c2e71" statusHref="/status" />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Copy reference" }));
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
    await expect(navigator.clipboard.readText()).resolves.toBe("req_9c2e71");
    expect(screen.getByRole("link", { name: "Check system status" })).toHaveAttribute(
      "href",
      "/status",
    );
  });
});

describe("MaintenancePage", () => {
  it("counts down to the end of the work", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-15T09:00:00Z"));
      render(
        <MaintenancePage
          until={new Date("2026-12-15T10:30:05Z")}
          formatTime={() => "10:30"}
          statusHref="/status"
        />,
      );
      expect(screen.getByText("Expected back at 10:30")).toBeInTheDocument();
      expect(screen.getByText("1h 30m 05s")).toBeInTheDocument();

      act(() => void vi.advanceTimersByTime(90 * 60_000));
      expect(screen.getByText("0m 05s")).toBeInTheDocument();

      act(() => void vi.advanceTimersByTime(5_000));
      expect(screen.getByText("We'll be back any moment now.")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Follow live updates" })).toHaveAttribute(
        "href",
        "/status",
      );
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("OfflinePage", () => {
  it("follows the connection and announces when it is back", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    setOnline(false);
    try {
      render(<OfflinePage onRetry={onRetry} />);
      expect(screen.getByRole("heading", { name: "You're offline" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("You're offline");
      await user.click(screen.getByRole("button", { name: "Try again" }));
      expect(onRetry).toHaveBeenCalledTimes(1);

      setOnline(true);
      expect(screen.getByRole("heading", { name: "You're back online" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("You're back online");
      expect(screen.getByRole("button", { name: "Continue" })).toBeInTheDocument();
    } finally {
      setOnline(true);
    }
  });

  it("trusts the app's own connection check over the browser", () => {
    render(<OfflinePage online={false} />);
    expect(screen.getByRole("heading", { name: "You're offline" })).toBeInTheDocument();
  });
});
