import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DeltaIndicator, relativeChange, StatCard } from "./stat-card.js";

describe("StatCard", () => {
  it("shows the figure with a signed change colored by whether it is good", () => {
    const { rerender } = render(
      <StatCard
        label="Loan disbursements"
        value="ETB 4.2M"
        delta={{ value: 0.124, label: "vs last month" }}
        trend={[3.1, 3.4, 3.2, 3.8, 4.2]}
        trendLabel="Monthly disbursements, last 5 months"
        locale="en-US"
      />,
    );
    const card = screen.getByRole("group", { name: "Loan disbursements" });
    expect(card).toHaveTextContent("ETB 4.2M");
    const change = screen.getByText("+12.4%");
    expect(change).toHaveAttribute("data-verdict", "good");
    expect(change.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("vs last month")).toBeInTheDocument();
    expect(screen.getByText("Monthly disbursements, last 5 months")).toHaveClass("sr-only");

    rerender(
      <StatCard
        label="Late repayments"
        value="38"
        delta={{ value: 0.05 }}
        goodDirection="down"
        locale="en-US"
      />,
    );
    expect(screen.getByText("+5%")).toHaveAttribute("data-verdict", "bad");
  });

  it("shows a placeholder while loading", () => {
    render(<StatCard label="Active customers" value="12,904" loading />);
    const card = screen.getByRole("group", { name: "Active customers" });
    expect(card).toHaveAttribute("aria-busy", "true");
    expect(card).not.toHaveTextContent("12,904");
  });
});

describe("DeltaIndicator", () => {
  it("signs the change and colors it by whether it is good", () => {
    const { container, rerender } = render(
      <DeltaIndicator value={-0.032} label="vs last week" locale="en-US" />,
    );
    expect(container).toHaveTextContent("-3.2%vs last week");
    expect(container.querySelector("[data-verdict]")).toHaveAttribute("data-verdict", "bad");

    rerender(<DeltaIndicator value={-0.032} goodDirection="down" locale="en-US" />);
    expect(container.querySelector("[data-verdict]")).toHaveAttribute("data-verdict", "good");

    rerender(<DeltaIndicator value={0.5} format={(value) => `+${String(value * 10)} pts`} />);
    expect(container).toHaveTextContent("+5 pts");
    expect(container.querySelector("[data-verdict]")).toHaveAttribute("data-verdict", "good");
  });

  it("computes a relative change only when there is something to compare with", () => {
    expect(relativeChange(120, 100)).toBeCloseTo(0.2);
    expect(relativeChange(-50, -100)).toBeCloseTo(0.5);
    expect(relativeChange(10, 0)).toBeUndefined();
    expect(relativeChange(10, null)).toBeUndefined();
    expect(relativeChange(10, undefined)).toBeUndefined();
  });
});
