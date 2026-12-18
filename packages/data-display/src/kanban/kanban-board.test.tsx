import { SoundProvider } from "@tibeb-ui/sound";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { KanbanBoard, type KanbanColumn, type KanbanMove } from "./kanban-board.js";
import { moveKanbanItem } from "./move.js";

interface Loan {
  id: string;
  columnId: string;
  reference: string;
  applicant: string;
}

const columns: KanbanColumn[] = [
  { id: "submitted", title: "Submitted" },
  { id: "review", title: "In review", limit: 2 },
  { id: "approved", title: "Approved" },
];

const loans: Loan[] = [
  { id: "1", columnId: "submitted", reference: "LA-2041", applicant: "Abebe Kebede" },
  { id: "2", columnId: "submitted", reference: "LA-2042", applicant: "Tigist Haile" },
  { id: "3", columnId: "review", reference: "LA-2038", applicant: "Hana Girma" },
  { id: "4", columnId: "review", reference: "LA-2039", applicant: "Dawit Alemu" },
  { id: "5", columnId: "submitted", reference: "LA-2043", applicant: "Meron Tesfaye" },
];

describe("moveKanbanItem", () => {
  const ids = (items: Loan[], column: string) =>
    items.filter((item) => item.columnId === column).map((item) => item.reference);

  it("reorders within a column", () => {
    const next = moveKanbanItem(loans, "1", "submitted", 2);
    expect(ids(next, "submitted")).toEqual(["LA-2042", "LA-2043", "LA-2041"]);
    expect(moveKanbanItem(loans, "5", "submitted", 0).map((item) => item.id)).toEqual([
      "5",
      "1",
      "2",
      "3",
      "4",
    ]);
  });

  it("moves across columns, to a position or the end", () => {
    const next = moveKanbanItem(loans, "2", "review", 1);
    expect(ids(next, "review")).toEqual(["LA-2038", "LA-2042", "LA-2039"]);
    expect(next.find((item) => item.id === "2")?.columnId).toBe("review");
    expect(ids(moveKanbanItem(loans, "2", "approved", Infinity), "approved")).toEqual(["LA-2042"]);
    expect(moveKanbanItem(loans, "missing", "approved", 0)).toBe(loans);
  });
});

function Board({ onMove }: { onMove?: (move: KanbanMove) => void }) {
  const [items, setItems] = useState(loans);
  return (
    <KanbanBoard
      label="Loan applications"
      columns={columns}
      items={items}
      onItemsChange={(next, move) => {
        setItems(next);
        onMove?.(move);
      }}
      getItemLabel={(loan) => loan.reference}
      renderItem={(loan) => (
        <div>
          <p className="font-medium">{loan.reference}</p>
          <p>{loan.applicant}</p>
        </div>
      )}
    />
  );
}

function cardsIn(name: RegExp) {
  return within(screen.getByRole("list", { name }))
    .queryAllByRole("listitem")
    .map((item) => item.querySelector("p")?.textContent);
}

describe("KanbanBoard", () => {
  it("renders named columns with counts and limits", () => {
    render(<Board />);
    expect(screen.getByRole("region", { name: "Loan applications" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "In review" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Submitted, 3 cards" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "In review, 2 cards, limit 2" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Approved, 0 cards" })).toHaveTextContent("No cards");
    expect(cardsIn(/^Submitted/)).toEqual(["LA-2041", "LA-2042", "LA-2043"]);
    const handle = screen.getByRole("button", { name: "Drag LA-2041" });
    expect(handle).toHaveAttribute("aria-roledescription", "sortable");
    expect(handle).toHaveAccessibleDescription(/press Space or Enter on its drag handle/);
  });

  it("moves a card to another column from its menu and keeps focus on it", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    render(<Board onMove={onMove} />);
    await user.click(screen.getByRole("button", { name: "Move LA-2042" }));
    const menu = screen.getByRole("menu");
    expect(within(menu).queryByRole("menuitem", { name: "Submitted" })).not.toBeInTheDocument();
    await user.click(within(menu).getByRole("menuitem", { name: "In review" }));

    expect(onMove).toHaveBeenCalledWith({ itemId: "2", from: "submitted", to: "review", index: 2 });
    expect(cardsIn(/^In review/)).toEqual(["LA-2038", "LA-2039", "LA-2042"]);
    expect(screen.getByText("Over limit")).toBeInTheDocument();
    expect(screen.getByText("LA-2042 moved to In review, position 3 of 3.")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Move LA-2042" })).toHaveFocus());
  });

  it("moves a card up and down within its column", async () => {
    const user = userEvent.setup();
    render(<Board />);
    await user.click(screen.getByRole("button", { name: "Move LA-2041" }));
    expect(screen.getByRole("menuitem", { name: "Move up" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(screen.getByRole("menuitem", { name: "Move down" }));
    expect(cardsIn(/^Submitted/)).toEqual(["LA-2042", "LA-2041", "LA-2043"]);

    await user.click(screen.getByRole("button", { name: "Move LA-2043" }));
    await user.click(screen.getByRole("menuitem", { name: "Move up" }));
    expect(cardsIn(/^Submitted/)).toEqual(["LA-2042", "LA-2043", "LA-2041"]);
  });

  it("plays a warning when a move goes past a column limit", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <Board />
      </SoundProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Move LA-2041" }));
    await user.click(screen.getByRole("menuitem", { name: "Approved" }));
    expect(engine.play).toHaveBeenLastCalledWith("select");
    await user.click(screen.getByRole("button", { name: "Move LA-2042" }));
    await user.click(screen.getByRole("menuitem", { name: "In review" }));
    expect(engine.play).toHaveBeenLastCalledWith("warning");
  });
});
