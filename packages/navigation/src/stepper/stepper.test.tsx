import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getStepStatus, Stepper } from "./stepper.js";

const steps = [
  { title: "Business", description: "Name and TIN" },
  { title: "Contact", description: "Who we call" },
  { title: "Payout", description: "Bank details" },
  { title: "Review" },
];

describe("getStepStatus", () => {
  it("marks steps before the current one complete", () => {
    expect([0, 1, 2, 3].map((index) => getStepStatus(index, 2))).toEqual([
      "complete",
      "complete",
      "current",
      "upcoming",
    ]);
  });
});

describe("Stepper", () => {
  it("is a labelled list with the current step marked and every status in words", () => {
    render(<Stepper steps={steps} current={1} />);
    const nav = screen.getByRole("navigation", { name: "Progress" });
    const items = within(nav).getAllByRole("listitem");
    expect(items).toHaveLength(4);

    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items.filter((item) => item.hasAttribute("aria-current"))).toHaveLength(1);
    expect(items[0]).toHaveTextContent("Completed: Business");
    expect(items[1]).toHaveTextContent("Current: Contact");
    expect(items[3]).toHaveTextContent("Not started: Review");
    expect(nav.querySelectorAll("[data-slot=stepper-connector]")).toHaveLength(3);
  });

  it("makes only completed steps selectable when onStepSelect is given", async () => {
    const user = userEvent.setup();
    const onStepSelect = vi.fn();
    render(<Stepper steps={steps} current={2} onStepSelect={onStepSelect} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: /Contact/ }));
    expect(onStepSelect).toHaveBeenCalledWith(1);
  });

  it("renders no buttons without onStepSelect", () => {
    render(<Stepper steps={steps} current={3} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("accepts translated status words and label", () => {
    render(
      <Stepper
        aria-label="የምዝገባ ሂደት"
        steps={steps}
        current={0}
        statusLabels={{ complete: "ተጠናቋል", current: "አሁን", upcoming: "ያልተጀመረ" }}
        orientation="vertical"
      />,
    );
    const nav = screen.getByRole("navigation", { name: "የምዝገባ ሂደት" });
    expect(nav).toHaveAttribute("data-orientation", "vertical");
    expect(within(nav).getAllByRole("listitem")[0]).toHaveTextContent("አሁን: Business");
  });
});
