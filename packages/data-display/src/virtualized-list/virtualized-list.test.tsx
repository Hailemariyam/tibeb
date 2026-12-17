import { render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { VirtualizedList } from "../index.js";

// jsdom has no layout: give the scroll box and each row a size.
beforeEach(() => {
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(240);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(320);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(48);
});

const transactions = Array.from({ length: 5000 }, (_, index) => ({
  id: `TX-${String(index + 1).padStart(5, "0")}`,
  amount: 1200 + ((index * 37) % 900),
}));

describe("VirtualizedList", () => {
  it("renders only the items in view, with their position in the whole list", () => {
    render(
      <VirtualizedList
        aria-label="Transactions"
        height={240}
        estimateSize={48}
        items={transactions}
        getItemKey={(item) => item.id}
        renderItem={(item) => <span>{item.id}</span>}
      />,
    );
    const region = screen.getByRole("region", { name: "Transactions" });
    expect(region).toHaveAttribute("tabindex", "0");
    const items = within(region).getAllByRole("listitem");
    expect(items.length).toBeGreaterThan(4);
    expect(items.length).toBeLessThan(20);
    expect(items[0]).toHaveTextContent("TX-00001");
    expect(items[0]).toHaveAttribute("aria-posinset", "1");
    expect(items[0]).toHaveAttribute("aria-setsize", "5000");
  });

  it("asks for the next page near the end and announces it", () => {
    function Paged() {
      const [count, setCount] = useState(8);
      return (
        <VirtualizedList
          aria-label="Customers"
          height={240}
          estimateSize={48}
          items={transactions.slice(0, count)}
          totalCount={40}
          hasMore={count < 40}
          onEndReached={() => setCount((current) => Math.min(40, current + 8))}
          renderItem={(item) => <span>{item.id}</span>}
        />
      );
    }
    render(<Paged />);
    expect(screen.getByRole("status")).toHaveTextContent(/more loaded, \d+ of 40 shown/);
    expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("aria-setsize", "40");
  });

  it("shows the loading row and the empty state", () => {
    const { rerender } = render(
      <VirtualizedList
        aria-label="Results"
        items={[]}
        emptyState="No transactions match these filters."
        renderItem={() => null}
      />,
    );
    expect(screen.getByText("No transactions match these filters.")).toBeInTheDocument();
    rerender(
      <VirtualizedList aria-label="Results" items={[]} loadingMore renderItem={() => null} />,
    );
    expect(screen.getByText("Loading more…")).toBeInTheDocument();
    expect(screen.queryByText("No transactions match these filters.")).not.toBeInTheDocument();
  });
});
