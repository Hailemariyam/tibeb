import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  type HoverCardProps,
} from "./hover-card.js";

function Profile({
  arrow,
  className,
  ...props
}: Omit<HoverCardProps, "children"> & { arrow?: boolean; className?: string }) {
  return (
    <HoverCard {...props}>
      <HoverCardTrigger href="#/people/mekdes">@mekdes</HoverCardTrigger>
      <HoverCardContent arrow={arrow} className={className}>
        <p>Mekdes Alemu, product designer in Addis Ababa.</p>
        <a href="#/people/mekdes/followers">1,248 followers</a>
      </HoverCardContent>
    </HoverCard>
  );
}

const bio = "Mekdes Alemu, product designer in Addis Ababa.";
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("HoverCard", () => {
  it("opens after the pointer rests on the link for 500ms and closes 300ms after it leaves", () => {
    render(<Profile />);
    const link = screen.getByRole("link", { name: "@mekdes" });
    expect(link).toHaveAttribute("href", "#/people/mekdes");

    fireEvent.pointerOver(link);
    wait(450);
    expect(screen.queryByText(bio)).not.toBeInTheDocument();
    wait(50);
    expect(screen.getByText(bio)).toBeInTheDocument();
    expect(link).toHaveAttribute("data-state", "open");

    fireEvent.pointerOut(link);
    wait(250);
    expect(screen.getByText(bio)).toBeInTheDocument();
    wait(50);
    expect(screen.queryByText(bio)).not.toBeInTheDocument();
  });

  it("opens when the link gets keyboard focus and closes with Escape, keeping focus on the link", () => {
    render(<Profile openDelay={100} />);
    const link = screen.getByRole("link", { name: "@mekdes" });
    act(() => link.focus());
    wait(100);
    expect(screen.getByText(bio)).toBeInTheDocument();

    fireEvent.keyDown(link, { key: "Escape" });
    expect(screen.queryByText(bio)).not.toBeInTheDocument();
    expect(link).toHaveFocus();
  });

  it("follows a controlled open state and reports hover changes", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Profile open={false} onOpenChange={onOpenChange} openDelay={0} />);
    fireEvent.pointerOver(screen.getByRole("link", { name: "@mekdes" }));
    wait(0);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText(bio)).not.toBeInTheDocument();

    rerender(<Profile open onOpenChange={onOpenChange} />);
    expect(screen.getByText(bio)).toBeInTheDocument();
  });

  it("renders the card surface with its slot, merged classes, an optional arrow and untabbable links", () => {
    const { unmount } = render(<Profile open className="w-80" />);
    const card = document.querySelector("[data-slot=hover-card-content]");
    expect(card).toHaveClass("w-80", "rounded-lg", "border", "bg-surface");
    expect(card).not.toHaveClass("w-72");
    expect(document.querySelector("[data-slot=hover-card-arrow]")).toBeNull();
    // Radix keeps links inside the card out of the tab order: the card is a preview only.
    expect(screen.getByRole("link", { name: "1,248 followers" })).toHaveAttribute("tabindex", "-1");
    unmount();

    render(<Profile open arrow />);
    expect(document.querySelector("[data-slot=hover-card-arrow]")).not.toBeNull();
  });
});
