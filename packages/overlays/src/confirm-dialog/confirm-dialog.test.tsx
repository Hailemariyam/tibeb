import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Button } from "@tibeb/ui";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog, ConfirmProvider, useConfirm } from "./confirm-dialog.js";

function deferred() {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function renderDialog(onConfirm: () => unknown) {
  return render(
    <ConfirmDialog
      trigger={<Button variant="destructive">Delete invoice</Button>}
      title="Delete invoice INV-1042?"
      description="Tigist Bekele will no longer be able to pay it."
      confirmLabel="Delete invoice"
      tone="destructive"
      onConfirm={onConfirm}
    />,
  );
}

describe("ConfirmDialog", () => {
  it("opens an alert dialog with focus on Cancel, and cancels without confirming", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderDialog(onConfirm);
    await user.click(screen.getByRole("button", { name: "Delete invoice" }));

    const dialog = screen.getByRole("alertdialog", { name: "Delete invoice INV-1042?" });
    expect(dialog).toHaveAccessibleDescription("Tigist Bekele will no longer be able to pay it.");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirms and closes for a synchronous action", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderDialog(onConfirm);
    await user.click(screen.getByRole("button", { name: "Delete invoice" }));
    await user.click(
      screen.getByRole("alertdialog").querySelector("[data-slot=alert-dialog-action]")!,
    );
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("stays open and busy while an async action runs, then closes", async () => {
    const user = userEvent.setup();
    const work = deferred();
    const onConfirm = vi.fn(() => work.promise);
    renderDialog(onConfirm);
    await user.click(screen.getByRole("button", { name: "Delete invoice" }));
    const dialog = screen.getByRole("alertdialog");
    const action = dialog.querySelector<HTMLElement>("[data-slot=alert-dialog-action]")!;

    await user.click(action);
    expect(action).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

    // Neither Escape nor a second click interrupts the pending work.
    await user.keyboard("{Escape}");
    await user.click(action);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(onConfirm).toHaveBeenCalledOnce();

    await act(async () => work.resolve());
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("reports a failed async action in place and lets the user retry", async () => {
    const user = userEvent.setup();
    const work = deferred();
    const onConfirm = vi.fn(() => work.promise);
    renderDialog(onConfirm);
    await user.click(screen.getByRole("button", { name: "Delete invoice" }));
    const action = screen
      .getByRole("alertdialog")
      .querySelector<HTMLElement>("[data-slot=alert-dialog-action]")!;

    await user.click(action);
    await act(async () => work.reject(new Error("The invoice is already paid.")));

    expect(screen.getByRole("alert")).toHaveTextContent("The invoice is already paid.");
    expect(action).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("falls back to a generic message when the rejection has none", async () => {
    const user = userEvent.setup();
    renderDialog(() => Promise.reject(new Error("")));
    await user.click(screen.getByRole("button", { name: "Delete invoice" }));
    await user.click(
      screen
        .getByRole("alertdialog")
        .querySelector<HTMLElement>("[data-slot=alert-dialog-action]")!,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Try again.");
  });
});

function Archive({ onResult }: { onResult: (confirmed: boolean) => void }) {
  const confirm = useConfirm();
  return (
    <Button
      onClick={async () =>
        onResult(
          await confirm({
            title: "Archive project “Lalibela tours”?",
            confirmLabel: "Archive",
          }),
        )
      }
    >
      Archive project
    </Button>
  );
}

describe("useConfirm", () => {
  it("resolves true when confirmed and false when cancelled", async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Archive onResult={onResult} />
      </ConfirmProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Archive project" }));
    expect(screen.getByRole("alertdialog", { name: /Lalibela tours/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Archive" }));
    expect(onResult).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Archive project" }));
    await user.keyboard("{Escape}");
    expect(onResult).toHaveBeenLastCalledWith(false);
    expect(onResult).toHaveBeenCalledTimes(2);
    // There is no trigger, so focus is returned to the button that asked.
    expect(screen.getByRole("button", { name: "Archive project" })).toHaveFocus();
  });

  it("throws outside a ConfirmProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Archive onResult={() => {}} />)).toThrow(/ConfirmProvider/);
    vi.mocked(console.error).mockRestore();
  });
});
