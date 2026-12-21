import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, buttonVariants } from "./button.js";

describe("Button", () => {
  it("renders a native button that does not submit forms by default", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-slot", "button");
  });

  it("allows an explicit submit type", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("calls onClick when activated with mouse or keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);

    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("applies variant and size classes and merges custom classes", () => {
    render(
      <Button variant="destructive" size="lg" className="px-10">
        Delete
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveClass("bg-destructive", "h-control-lg", "px-10");
    expect(button).not.toHaveClass("px-6");
  });

  it("exposes variant classes for other elements", () => {
    expect(buttonVariants({ variant: "outline", size: "sm" })).toContain("border-border");
  });

  it("does not fire onClick when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    await user.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("stays focusable but inert while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading loadingText="Saving…" onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Saving…" });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");

    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not submit its form while loading", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
        <Button type="submit" loading>
          Submit
        </Button>
      </form>,
    );
    await user.click(screen.getByRole("button"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("renders start and end icons and swaps the start icon for a spinner while loading", () => {
    const { rerender } = render(
      <Button startIcon={<svg data-testid="start" />} endIcon={<svg data-testid="end" />}>
        Next
      </Button>,
    );
    expect(screen.getByTestId("start")).toBeInTheDocument();
    expect(screen.getByTestId("end")).toBeInTheDocument();

    rerender(
      <Button loading startIcon={<svg data-testid="start" />} endIcon={<svg data-testid="end" />}>
        Next
      </Button>,
    );
    expect(screen.queryByTestId("start")).not.toBeInTheDocument();
    expect(screen.queryByTestId("end")).not.toBeInTheDocument();
    expect(screen.getByRole("button").querySelector('[data-slot="spinner"]')).toBeInTheDocument();
    // The spinner is decorative: the button itself reports busy.
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("renders its child element with button styling when asChild is set", () => {
    render(
      <Button asChild variant="outline" startIcon={<svg data-testid="icon" />}>
        <a href="/docs">Read the docs</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Read the docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveClass("border-border");
    expect(link).toContainElement(screen.getByTestId("icon"));
  });

  it("takes a disabled asChild link out of the tab order and blocks activation", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button asChild disabled onClick={onClick}>
        <a href="#next">Next</a>
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(link).toHaveAttribute("data-disabled");
    link.click();
    expect(onClick).not.toHaveBeenCalled();
    await user.tab();
    expect(link).not.toHaveFocus();
  });

  it("forwards refs to the button element", () => {
    let element: HTMLButtonElement | null = null;
    render(<Button ref={(node) => void (element = node)}>Ref</Button>);
    expect(element).toBeInstanceOf(HTMLButtonElement);
  });

  it("supports icon-only buttons labelled with aria-label", () => {
    render(
      <Button size="icon" aria-label="Close">
        <svg />
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toHaveClass("size-control-md");
  });
});
