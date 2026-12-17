import { render, renderHook, screen, within, act } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDashboard } from "../config/create-dashboard.js";
import type { WidgetConfig } from "../config/types.js";
import { DashboardProvider } from "../shell/context.js";
import {
  defaultWidgetLayout,
  moveWidget,
  parseWidgetLayout,
  reconcileWidgetLayout,
  resolveWidgets,
  setWidgetVisible,
} from "./layout.js";
import { useWidgetLayout, type UseWidgetLayoutOptions } from "./use-widget-layout.js";
import { DashboardWidget } from "./widget.js";
import { WidgetCustomizer, WidgetGrid } from "./widget-grid.js";

const widgets: WidgetConfig[] = [
  { id: "disbursed", title: "Disbursed this month", size: "sm" },
  { id: "par", title: "Portfolio at risk", description: "Loans 30+ days late", size: "md" },
  { id: "branches", title: "Branch ranking", size: "lg" },
  { id: "audit", title: "Audit log", size: "full", defaultHidden: true, roles: ["auditor"] },
];

afterEach(() => window.localStorage.clear());

describe("widget layout", () => {
  const resolved = resolveWidgets(widgets);

  it("starts from the configured order with default-hidden widgets hidden", () => {
    expect(defaultWidgetLayout(resolved)).toEqual({
      order: ["disbursed", "par", "branches", "audit"],
      hidden: ["audit"],
    });
  });

  it("moves and hides widgets without leaving the list", () => {
    const start = defaultWidgetLayout(resolved);
    expect(moveWidget(start, "branches", -1).order).toEqual([
      "disbursed",
      "branches",
      "par",
      "audit",
    ]);
    expect(moveWidget(start, "disbursed", -1)).toBe(start);
    expect(moveWidget(start, "audit", 5)).toBe(start);
    expect(setWidgetVisible(start, "par", false).hidden).toEqual(["audit", "par"]);
    expect(setWidgetVisible(start, "audit", true).hidden).toEqual([]);
  });

  it("fits a saved layout to widgets added or removed since", () => {
    const saved = { order: ["branches", "retired", "disbursed"], hidden: ["disbursed", "retired"] };
    expect(reconcileWidgetLayout(saved, resolved)).toEqual({
      order: ["branches", "disbursed", "par", "audit"],
      hidden: ["disbursed", "audit"],
    });
  });

  it("reads only well-formed saved layouts", () => {
    expect(parseWidgetLayout('{"order":["a"],"hidden":[]}')).toEqual({ order: ["a"], hidden: [] });
    expect(parseWidgetLayout('{"order":"a"}')).toBeNull();
    expect(parseWidgetLayout("not json")).toBeNull();
    expect(parseWidgetLayout(null)).toBeNull();
  });
});

describe("useWidgetLayout", () => {
  it("saves the layout under its storage key", () => {
    const options: UseWidgetLayoutOptions = { widgets, storageKey: "test-widgets" };
    const { result } = renderHook(() => useWidgetLayout(options));
    expect(result.current.visibleWidgets.map((widget) => widget.id)).toEqual([
      "disbursed",
      "par",
      "branches",
    ]);
    expect(result.current.isDefault).toBe(true);

    act(() => result.current.move("branches", -2));
    expect(result.current.visibleWidgets.map((widget) => widget.id)).toEqual([
      "branches",
      "disbursed",
      "par",
    ]);
    expect(result.current.isDefault).toBe(false);
    expect(JSON.parse(window.localStorage.getItem("test-widgets") ?? "null")).toEqual({
      order: ["branches", "disbursed", "par", "audit"],
      hidden: ["audit"],
    });

    const again = renderHook(() => useWidgetLayout(options));
    expect(again.result.current.visibleWidgets[0]?.id).toBe("branches");
    act(() => result.current.reset());
    expect(window.localStorage.getItem("test-widgets")).toBeNull();
    expect(result.current.isDefault).toBe(true);
  });

  it("is controllable and leaves out widgets the user may not see", () => {
    const onLayoutChange = vi.fn();
    const dashboard = createDashboard({ brand: { name: "Test" }, navigation: [], widgets });
    const { result } = renderHook(
      () =>
        useWidgetLayout({
          widgets: dashboard.widgets,
          layout: { order: [], hidden: [] },
          onLayoutChange,
        }),
      {
        wrapper: ({ children }) => (
          <DashboardProvider dashboard={dashboard} currentPath="/" access={{ roles: ["teller"] }}>
            {children}
          </DashboardProvider>
        ),
      },
    );
    expect(result.current.widgets.map((widget) => widget.id)).toEqual([
      "disbursed",
      "par",
      "branches",
    ]);
    act(() => result.current.setVisible("par", false));
    expect(onLayoutChange).toHaveBeenCalledWith({
      order: ["disbursed", "par", "branches"],
      hidden: ["par"],
    });
    // Controlled: nothing changes until the parent passes the new layout.
    expect(result.current.isVisible("par")).toBe(true);
  });
});

// Outside a DashboardProvider there is no access to check, so the auditor's widget is listed too.
function Board() {
  const controller = useWidgetLayout({ widgets });
  return (
    <>
      <WidgetCustomizer controller={controller} />
      <WidgetGrid
        controller={controller}
        renderWidget={(widget) => (
          <DashboardWidget title={widget.title} description={widget.description}>
            Figures for {widget.title}
          </DashboardWidget>
        )}
      />
    </>
  );
}

describe("WidgetGrid and WidgetCustomizer", () => {
  const regions = () =>
    screen
      .getAllByRole("region")
      .map(
        (region) =>
          region.getAttribute("aria-labelledby") && region.querySelector("h2")?.textContent,
      );

  it("renders visible widgets in order with their sizes", () => {
    const { container } = render(<Board />);
    expect(regions()).toEqual(["Disbursed this month", "Portfolio at risk", "Branch ranking"]);
    expect(container.querySelector("[data-widget=branches]")).toHaveAttribute("data-size", "lg");
  });

  it("hides, reorders and resets widgets, announcing each change and keeping focus", async () => {
    const user = userEvent.setup();
    render(<Board />);
    await user.click(screen.getByRole("button", { name: "Customize" }));
    const panel = await screen.findByRole("dialog", { name: "Customize dashboard" });

    await user.click(within(panel).getByRole("switch", { name: /Portfolio at risk/ }));
    expect(within(panel).getByRole("status")).toHaveTextContent("Portfolio at risk hidden.");

    const moveUp = within(panel).getByRole("button", { name: "Move Branch ranking up" });
    await user.click(moveUp);
    expect(within(panel).getByRole("status")).toHaveTextContent(
      "Branch ranking moved to position 2 of 4.",
    );
    expect(within(panel).getByRole("button", { name: "Move Branch ranking up" })).toHaveFocus();

    // At the top, the up arrow is disabled, so focus moves to the down arrow.
    await user.click(within(panel).getByRole("button", { name: "Move Branch ranking up" }));
    expect(within(panel).getByRole("button", { name: "Move Branch ranking up" })).toBeDisabled();
    expect(within(panel).getByRole("button", { name: "Move Branch ranking down" })).toHaveFocus();

    await user.click(within(panel).getByRole("button", { name: "Done" }));
    expect(regions()).toEqual(["Branch ranking", "Disbursed this month"]);

    await user.click(screen.getByRole("button", { name: "Customize" }));
    await user.click(await screen.findByRole("button", { name: "Reset to default" }));
    expect(screen.getByRole("status")).toHaveTextContent("Dashboard reset to the default layout.");
    expect(screen.getByRole("button", { name: "Reset to default" })).toBeDisabled();
  });

  it("explains an empty grid", () => {
    function Empty() {
      const controller = useWidgetLayout({
        widgets,
        defaultLayout: {
          order: ["disbursed", "par", "branches", "audit"],
          hidden: ["disbursed", "par", "branches", "audit"],
        },
      });
      return (
        <WidgetGrid
          controller={controller}
          renderWidget={() => null}
          empty="Every widget is hidden."
        />
      );
    }
    render(<Empty />);
    expect(screen.getByText("Every widget is hidden.")).toBeInTheDocument();
  });
});

describe("DashboardWidget", () => {
  it("is a named region with loading, error and empty states", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<DashboardWidget title="Collections" status="loading" />);
    const region = screen.getByRole("region", { name: "Collections" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(region).toHaveTextContent("Loading Collections…");

    rerender(
      <DashboardWidget
        title="Collections"
        status="error"
        error="The branch server timed out."
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("The branch server timed out.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();

    rerender(
      <DashboardWidget title="Collections" status="empty" empty="No repayments due today." />,
    );
    expect(screen.getByRole("region", { name: "Collections" })).toHaveTextContent(
      "No repayments due today.",
    );
    expect(screen.getByRole("region", { name: "Collections" })).not.toHaveAttribute("aria-busy");

    rerender(
      <DashboardWidget
        title="Collections"
        headingLevel={3}
        actions={<button type="button">Export</button>}
      >
        ETB 1.2M
      </DashboardWidget>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Collections" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
  });
});
