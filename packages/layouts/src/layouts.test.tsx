import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthHighlights, AuthLayout, AuthQuote, StatusLayout } from "./index.js";

describe("AuthLayout", () => {
  it("splits the form from a brand panel with landmarks", () => {
    const { container } = render(
      <AuthLayout
        brand={<span>Aksum</span>}
        topAction={<a href="/register">Create an account</a>}
        aside={<AuthQuote quote="Closing the month takes an hour now." name="Hana Tesfaye" />}
        footer={<a href="/privacy">Privacy</a>}
      >
        <h1>Sign in</h1>
      </AuthLayout>,
    );
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("data-variant", "split");
    expect(screen.getByRole("banner")).toHaveTextContent("AksumCreate an account");
    expect(screen.getByRole("main")).toContainElement(screen.getByRole("heading", { level: 1 }));
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Privacy");
    const quote = screen.getByRole("figure");
    expect(quote).toHaveTextContent("Closing the month takes an hour now.");
    expect(within(quote).getByText("HT")).toBeInTheDocument();
    // The form comes first in reading order, whichever side the panel takes.
    expect(
      screen
        .getByRole("main")
        .compareDocumentPosition(container.querySelector("[data-slot=auth-layout-aside]")!),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("puts the page on a card when centered and can leave out landmarks", () => {
    const { container } = render(
      <AuthLayout variant="centered" landmark={false} brand={<span>Aksum</span>}>
        <h1>Reset your password</h1>
      </AuthLayout>,
    );
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(container.querySelector("[data-slot=auth-layout-main] > .rounded-2xl")).toContainElement(
      screen.getByRole("heading"),
    );
  });

  it("lists highlights with a heading", () => {
    render(
      <AuthHighlights
        title="Everything the atelier needs"
        items={[
          { title: "Orders in one place", description: "Boutiques, online and wholesale." },
          { title: "Paid in birr", description: "telebirr, CBE Birr and cards." },
        ]}
      />,
    );
    expect(screen.getByText("Everything the atelier needs")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("StatusLayout", () => {
  it("centers the page between brand and footer", () => {
    render(
      <StatusLayout brand={<span>Aksum</span>} footer={<a href="/status">System status</a>}>
        <h1>Page not found</h1>
      </StatusLayout>,
    );
    expect(screen.getByRole("banner")).toHaveTextContent("Aksum");
    expect(screen.getByRole("main")).toHaveTextContent("Page not found");
    expect(screen.getByRole("contentinfo")).toHaveTextContent("System status");
  });
});
