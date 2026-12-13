import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination.js";

describe("Pagination", () => {
  it("renders a named navigation landmark with the current page marked", () => {
    render(<Pagination totalPages={10} defaultPage={5} />);
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(nav).toBeInTheDocument();
    const current = screen.getByRole("button", { name: "Page 5" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Page 4" })).not.toHaveAttribute("aria-current");
    // Previous, 1, 4, 5, 6, 10, Next. The two ellipses are hidden from assistive technology.
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
  });

  it("moves between pages and disables Previous and Next at the ends", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination totalPages={3} onPageChange={onPageChange} />);

    const previous = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    expect(previous).toBeDisabled();

    await user.click(next);
    await user.click(screen.getByRole("button", { name: "Page 3" }));
    expect(next).toBeDisabled();
    expect(previous).toBeEnabled();
    expect(onPageChange.mock.calls).toEqual([[2], [3]]);
  });

  it("follows a controlled page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination totalPages={8} page={2} onPageChange={onPageChange} />);
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });

  it("renders links when given page URLs", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <Pagination
        totalPages={4}
        defaultPage={1}
        onPageChange={onPageChange}
        getPageHref={(page) => `#/orders?page=${page}`}
      />,
    );
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "#/orders?page=3");
    const previous = screen.getByRole("link", { name: "Previous" });
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(previous).not.toHaveAttribute("href");

    await user.click(screen.getByRole("link", { name: "Next" }));
    // jsdom cannot reproduce the browser ordering bug (React re-rendering the href before the
    // browser follows it); e2e/interactions.spec.ts in apps/docs guards that in Chrome.
    expect(window.location.hash).toBe("#/orders?page=2");
    await waitFor(() => expect(onPageChange).toHaveBeenCalledWith(2));
    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "#/orders?page=3");
  });

  it("translates its labels", () => {
    render(
      <Pagination
        totalPages={2}
        labels={{ nav: "ገጾች", previous: "ቀዳሚ", next: "ቀጣይ", page: (page) => `ገጽ ${page}` }}
      />,
    );
    expect(screen.getByRole("navigation", { name: "ገጾች" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ቀዳሚ" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ገጽ 2" })).toBeInTheDocument();
  });

  it("renders nothing without pages", () => {
    const { container } = render(<Pagination totalPages={0} />);
    expect(container).toBeEmptyDOMElement();
  });
});
