import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TreeView, type TreeNode } from "../index.js";

const documents: TreeNode[] = [
  {
    id: "loans",
    label: "Loans",
    children: [
      { id: "loan-policy", label: "Loan policy.pdf" },
      { id: "rates", label: "Interest rates.xlsx" },
      {
        id: "forms",
        label: "Forms",
        children: [
          { id: "application", label: "Application.docx" },
          { id: "guarantor", label: "Guarantor.docx" },
        ],
      },
    ],
  },
  { id: "branches", label: "Branches", children: [{ id: "bole", label: "Bole.pdf" }] },
  { id: "readme", label: "Read me.txt" },
  { id: "archive", label: "Archive", disabled: true },
];

const visibleNames = () => screen.getAllByRole("treeitem").map((item) => item.textContent);

describe("TreeView", () => {
  it("exposes levels, positions and expanded state", () => {
    render(<TreeView aria-label="Documents" nodes={documents} defaultExpandedIds={["loans"]} />);
    const tree = screen.getByRole("tree", { name: "Documents" });
    const loans = within(tree).getByRole("treeitem", { name: "Loans" });
    expect(loans).toHaveAttribute("aria-expanded", "true");
    expect(loans).toHaveAttribute("aria-level", "1");
    expect(loans).toHaveAttribute("aria-posinset", "1");
    expect(loans).toHaveAttribute("aria-setsize", "4");
    const rates = within(tree).getByRole("treeitem", { name: "Interest rates.xlsx" });
    expect(rates).toHaveAttribute("aria-level", "2");
    expect(rates).not.toHaveAttribute("aria-expanded");
    expect(within(tree).getByRole("treeitem", { name: "Archive" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(visibleNames()).toEqual([
      "Loans",
      "Loan policy.pdf",
      "Interest rates.xlsx",
      "Forms",
      "Branches",
      "Read me.txt",
      "Archive",
    ]);
  });

  it("moves with the arrow keys, expands, collapses and jumps", async () => {
    const user = userEvent.setup();
    render(<TreeView aria-label="Documents" nodes={documents} />);
    await user.tab();
    const loans = screen.getByRole("treeitem", { name: "Loans" });
    expect(loans).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(loans).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: "Loan policy.pdf" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(loans).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(loans).toHaveAttribute("aria-expanded", "false");

    await user.keyboard("{End}");
    // The disabled Archive is skipped.
    expect(screen.getByRole("treeitem", { name: "Read me.txt" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(loans).toHaveFocus();
    await user.keyboard("br");
    expect(screen.getByRole("treeitem", { name: "Branches" })).toHaveFocus();
    await user.keyboard("*");
    expect(loans).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("treeitem", { name: "Branches" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("selects one node and runs the action on Enter", async () => {
    const user = userEvent.setup();
    const onSelectedIdsChange = vi.fn();
    const onAction = vi.fn();
    render(
      <TreeView
        aria-label="Documents"
        nodes={documents}
        onSelectedIdsChange={onSelectedIdsChange}
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole("treeitem", { name: "Read me.txt" }));
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["readme"]);
    expect(screen.getByRole("treeitem", { name: "Read me.txt" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await user.keyboard("{ArrowUp}{Enter}");
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["branches"]);
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ id: "branches" }));
  });

  it("checks leaves in multiple mode and rolls the state up", async () => {
    const user = userEvent.setup();
    const onSelectedIdsChange = vi.fn();
    render(
      <TreeView
        aria-label="Documents"
        nodes={documents}
        selectionMode="multiple"
        defaultExpandedIds={["loans", "forms"]}
        onSelectedIdsChange={onSelectedIdsChange}
      />,
    );
    expect(screen.getByRole("tree")).toHaveAttribute("aria-multiselectable", "true");
    await user.click(screen.getByRole("treeitem", { name: "Application.docx" }));
    expect(screen.getByRole("treeitem", { name: "Forms" })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
    expect(screen.getByRole("treeitem", { name: "Loans" })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
    await user.click(screen.getByRole("treeitem", { name: "Forms" }));
    expect(screen.getByRole("treeitem", { name: "Forms" })).toHaveAttribute("aria-checked", "true");
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["application", "guarantor"]);

    screen.getByRole("treeitem", { name: "Loans" }).focus();
    await user.keyboard(" ");
    expect(screen.getByRole("treeitem", { name: "Loans" })).toHaveAttribute("aria-checked", "true");
    expect(onSelectedIdsChange.mock.lastCall?.[0]).toHaveLength(4);
  });

  it("expands with the chevron and loads children on demand", async () => {
    const user = userEvent.setup();
    const loadChildren = vi.fn(async () => [
      { id: "2026", label: "2026 contracts" },
      { id: "2025", label: "2025 contracts" },
    ]);
    const { container } = render(
      <TreeView
        aria-label="Archive"
        selectionMode="none"
        nodes={[{ id: "contracts", label: "Contracts", hasChildren: true }]}
        loadChildren={loadChildren}
      />,
    );
    const contracts = screen.getByRole("treeitem", { name: "Contracts" });
    expect(contracts).toHaveAttribute("aria-expanded", "false");
    await user.click(container.querySelector("[data-slot='tree-toggle']")!);
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole("treeitem", { name: "2026 contracts" })).toBeInTheDocument();
    await waitFor(() => expect(contracts).not.toHaveAttribute("aria-busy"));
    expect(contracts).not.toHaveAttribute("aria-selected");
  });
});
