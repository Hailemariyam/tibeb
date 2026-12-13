import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "./alert.js";

describe("Alert", () => {
  it("renders title and description with a decorative tone icon and no live role", () => {
    render(
      <Alert tone="warning" data-testid="alert">
        <AlertTitle>Payment method expires soon</AlertTitle>
        <AlertDescription>
          Update your card before 31 January to avoid interruption.
        </AlertDescription>
      </Alert>,
    );
    const alert = screen.getByTestId("alert");
    expect(alert).not.toHaveAttribute("role");
    expect(alert).toHaveAttribute("data-tone", "warning");
    expect(alert).toHaveClass("bg-warning-soft");
    const icon = alert.querySelector("[data-slot=alert-icon]");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.querySelector("svg")).not.toBeNull();
    expect(screen.getByText("Payment method expires soon")).toHaveClass("col-start-2");
  });

  it("is announced when given a live role", () => {
    render(
      <Alert tone="destructive" role="alert">
        <AlertTitle>Could not save changes</AlertTitle>
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Could not save changes");
  });

  it("accepts a custom icon or none", () => {
    const { rerender } = render(
      <Alert icon={<svg data-testid="custom" />} data-testid="alert">
        <AlertTitle>Custom</AlertTitle>
      </Alert>,
    );
    expect(screen.getByTestId("custom")).toBeInTheDocument();
    rerender(
      <Alert icon={null} data-testid="alert">
        <AlertTitle>Plain</AlertTitle>
      </Alert>,
    );
    expect(screen.getByTestId("alert").querySelector("[data-slot=alert-icon]")).toBeNull();
  });

  it("calls onDismiss from a labelled button", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <Alert tone="info" onDismiss={onDismiss} dismissLabel="Hide tip">
        <AlertTitle>Tip</AlertTitle>
        <AlertActions>
          <button type="button">Learn more</button>
        </AlertActions>
      </Alert>,
    );
    await user.click(screen.getByRole("button", { name: "Hide tip" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Learn more" })).toBeInTheDocument();
  });
});
