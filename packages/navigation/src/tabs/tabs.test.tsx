import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from "./tabs.js";

function Example(props: Omit<TabsProps, "children">) {
  return (
    <Tabs defaultValue="overview" {...props}>
      <TabsList aria-label="Account">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="audit" disabled>
          Audit log
        </TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Plan: Growth</TabsContent>
      <TabsContent value="billing">Next invoice on 1 January</TabsContent>
      <TabsContent value="members">12 members</TabsContent>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("connects tabs to their panels", () => {
    render(<Example />);
    expect(screen.getByRole("tablist", { name: "Account" })).toBeInTheDocument();
    const tab = screen.getByRole("tab", { name: "Overview" });
    expect(tab).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel", { name: "Overview" });
    expect(panel).toHaveTextContent("Plan: Growth");
    expect(screen.queryByText("12 members")).not.toBeInTheDocument();
  });

  it("moves with arrow keys, skips disabled tabs and activates on focus", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);

    await user.tab();
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Next invoice");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Members" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
    expect(onValueChange.mock.calls).toEqual([["billing"], ["members"], ["overview"]]);
  });

  it("moves focus to the panel with Tab", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    await user.tab();
    expect(screen.getByRole("tabpanel")).toHaveFocus();
  });

  it("styles the line and segmented variants", () => {
    const { rerender } = render(<Example />);
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveClass(
      "border-b-2",
      "data-[state=active]:border-primary",
    );

    rerender(<Example variant="segmented" />);
    expect(screen.getByRole("tablist")).toHaveClass("bg-muted", "rounded-lg");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveClass(
      "data-[state=active]:bg-surface",
    );
  });

  it("supports vertical orientation", () => {
    render(<Example orientation="vertical" />);
    const list = screen.getByRole("tablist");
    expect(list).toHaveAttribute("aria-orientation", "vertical");
    expect(list).toHaveClass("flex-col", "border-e");
  });
});
