import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContactPanel, ProfileAbout, ProfileCompleteness } from "./profile-blocks.js";
import { defaultProfileLabels, ProfilePage } from "./profile-page.js";

const now = new Date(2026, 11, 17, 10, 30);

describe("ProfilePage", () => {
  it("shows who and where the person is, their numbers and tabs", async () => {
    const user = userEvent.setup();
    const onMessage = vi.fn();
    render(
      <ProfilePage
        person={{
          name: "Selam Bekele",
          pronouns: "she/her",
          headline: "Finance lead at Abol Coffee Roasters",
          location: "Addis Ababa",
          timeZone: "UTC",
          joinedAt: new Date(2024, 2, 4),
        }}
        status={{ label: "Available", tone: "success" }}
        now={now}
        locale="en-US"
        actions={<button type="button">Message</button>}
        menuActions={[{ label: "Copy profile link", onSelect: onMessage }]}
        stats={[
          { label: "Invoices sent", value: "412" },
          { label: "Customers", value: "38", href: "/customers" },
        ]}
        tabs={[
          { id: "overview", label: "Overview", content: <p>Overview content</p> },
          { id: "activity", label: "Activity", count: 12, content: <p>Activity content</p> },
        ]}
        aside={<p>Side column</p>}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Selam Bekele" })).toBeInTheDocument();
    const header = screen.getByRole("region", { name: "Selam Bekele" });
    expect(header).toHaveTextContent("she/her");
    expect(header).toHaveTextContent("Available");
    expect(header).toHaveTextContent("Joined March 2024");

    // UTC, compared with the test machine's own zone.
    const time = new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: "UTC" });
    const hours = now.getTimezoneOffset() / 60;
    expect(header.querySelector("[data-slot=profile-local-time]")).toHaveTextContent(
      `${time.format(now)} local time · ${defaultProfileLabels.timeDifference(hours)}`,
    );

    const invoices = within(header).getByText("Invoices sent").closest("div");
    expect(invoices).toHaveTextContent("412");
    expect(within(header).getByRole("link", { name: "38" })).toHaveAttribute("href", "/customers");

    expect(screen.getByText("Overview content")).toBeVisible();
    await user.click(screen.getByRole("tab", { name: /Activity/ }));
    expect(screen.getByText("Activity content")).toBeVisible();
    expect(screen.getByText("Side column")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "More actions" }));
    await user.click(await screen.findByRole("menuitem", { name: "Copy profile link" }));
    expect(onMessage).toHaveBeenCalledOnce();
  });

  it("describes the time difference in hours", () => {
    expect(defaultProfileLabels.timeDifference(0)).toBe("same time as you");
    expect(defaultProfileLabels.timeDifference(3)).toBe("3 hours ahead");
    expect(defaultProfileLabels.timeDifference(-1)).toBe("1 hour behind");
    expect(defaultProfileLabels.timeDifference(5.5)).toBe("5.5 hours ahead");
  });

  it("leaves out the local time for an unknown time zone", () => {
    render(<ProfilePage person={{ name: "Dawit", timeZone: "Mars/Olympus" }} now={now} />);
    expect(screen.queryByText(/local time/)).toBeNull();
  });

  it("shows placeholders while loading and a retry after an error", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<ProfilePage person={{ name: "" }} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading profile…");
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();

    rerender(<ProfilePage person={{ name: "" }} error onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("This profile couldn't be loaded.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe("profile blocks", () => {
  it("ProfileAbout shows the bio, named tags and facts", () => {
    render(
      <ProfileAbout
        bio="Keeps Abol's books balanced."
        tags={["Reconciliation", "VAT"]}
        fields={[
          { label: "Team", value: "Finance" },
          { label: "Manager", value: null },
        ]}
      />,
    );
    const about = screen.getByRole("region", { name: "About" });
    expect(about).toHaveTextContent("Keeps Abol's books balanced.");
    expect(within(about).getByRole("list", { name: "Skills" })).toHaveTextContent(
      "ReconciliationVAT",
    );
    expect(within(about).getByText("Not set")).toBeInTheDocument();
  });

  it("ContactPanel links each method and copies email and phone", () => {
    render(
      <ContactPanel
        items={[
          {
            id: "email",
            kind: "email",
            label: "Work email",
            value: "selam@abolcoffee.example",
            href: "mailto:selam@abolcoffee.example",
          },
          { id: "site", kind: "website", label: "Website", value: "abolcoffee.example" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "selam@abolcoffee.example" })).toHaveAttribute(
      "href",
      "mailto:selam@abolcoffee.example",
    );
    expect(screen.getByRole("button", { name: "Copy Work email" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Copy Website" })).toBeNull();
  });

  it("ProfileCompleteness tracks progress and offers the next steps", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = render(
      <ProfileCompleteness
        steps={[
          { id: "photo", label: "Add a photo", done: true },
          { id: "bio", label: "Write a short bio", done: false, onSelect },
          { id: "phone", label: "Add a phone number", done: false, href: "/settings/profile" },
          { id: "skills", label: "List your skills", done: true },
        ]}
      />,
    );
    expect(screen.getByRole("progressbar", { name: "2 of 4 done" })).toHaveAttribute(
      "aria-valuenow",
      "50",
    );
    expect(screen.getByText("Add a photo")).toHaveTextContent("Add a photo, done");
    await user.click(screen.getByRole("button", { name: "Write a short bio" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Add a phone number" })).toHaveAttribute(
      "href",
      "/settings/profile",
    );

    rerender(<ProfileCompleteness steps={[{ id: "photo", label: "Add a photo", done: true }]} />);
    expect(screen.getByText(/Your profile is complete/)).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
