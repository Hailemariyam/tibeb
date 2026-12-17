import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Timeline, TimelineItem } from "./timeline.js";

describe("Timeline", () => {
  it("lists events with machine-readable times", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    render(
      <Timeline aria-label="Invoice INV-1042 history">
        <TimelineItem
          tone="success"
          title="Payment received"
          description="ETB 48,250.00 by telebirr"
          time={new Date("2026-12-13T09:00:00Z")}
          timeFormat="relative"
          now={now}
          locale="en-US"
        />
        <TimelineItem
          title="Invoice sent to Selam Coffee Export"
          time="2026-12-10T08:30:00Z"
          timeFormat={{ month: "short", day: "numeric", timeZone: "UTC" }}
          locale="en-US"
        />
      </Timeline>,
    );
    const list = screen.getByRole("list", { name: "Invoice INV-1042 history" });
    const [paid, sent] = within(list).getAllByRole("listitem");
    expect(paid).toHaveTextContent("Payment received");
    expect(paid).toHaveTextContent("ETB 48,250.00 by telebirr");
    const ago = within(paid!).getByText("3 hours ago");
    expect(ago.tagName).toBe("TIME");
    expect(ago).toHaveAttribute("datetime", "2026-12-13T09:00:00.000Z");
    expect(ago).toHaveAttribute("title");
    expect(within(sent!).getByText("Dec 10")).toHaveAttribute(
      "datetime",
      "2026-12-10T08:30:00.000Z",
    );
  });

  it("marks progress steps in words, not only color", () => {
    render(
      <Timeline aria-label="Delivery to Bahir Dar">
        <TimelineItem status="complete" title="Picked up in Addis Ababa" />
        <TimelineItem status="current" title="In transit" />
        <TimelineItem status="upcoming" title="Delivered" />
      </Timeline>,
    );
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Completed: Picked up in Addis Ababa",
      "Current: In transit",
      "Upcoming: Delivered",
    ]);
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]!.querySelector("svg")).toBeInTheDocument();
  });
});
