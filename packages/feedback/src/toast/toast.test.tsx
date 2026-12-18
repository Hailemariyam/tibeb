import { act, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider } from "@tibeb-ui/sound";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toast, toastStore } from "./toast-store.js";
import { Toaster } from "./toaster.js";

afterEach(() => {
  act(() => toastStore.reset());
});

function openToasts() {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-slot=toast]"));
}

function toastTitles() {
  return openToasts().map((item) => item.querySelector("[data-slot=toast-title]")?.textContent);
}

// Closing runs through Radix and store timers; give slow CI machines more than the 1s default.
const CLOSE_TIMEOUT = { timeout: 3000 };

describe("toast", () => {
  it("shows a toast with a title and description", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Invoice sent", { description: "Abebe will receive it by email." });
    });
    const item = await screen.findByText("Invoice sent");
    const root = item.closest<HTMLElement>("[data-slot=toast]");
    expect(root).toHaveAttribute("data-tone", "success");
    expect(
      within(root as HTMLElement).getByText("Abebe will receive it by email."),
    ).toBeInTheDocument();
  });

  it("closes from its labelled close button and calls onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Toaster closeLabel="ዝጋ" />);
    act(() => {
      toast({ title: "Draft saved", onClose });
    });
    await user.click(await screen.findByRole("button", { name: "ዝጋ" }));
    await waitFor(() => expect(toastTitles()).not.toContain("Draft saved"), CLOSE_TIMEOUT);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes on its own after its duration", async () => {
    render(<Toaster />);
    act(() => {
      toast({ title: "Copied", duration: 300 });
    });
    // findByText resolving proves the toast appeared. Asserting on the element afterwards would
    // race the auto-close on a slow machine, which is exactly what this test waits for.
    await screen.findByText("Copied");
    await waitFor(() => expect(toastTitles()).not.toContain("Copied"), CLOSE_TIMEOUT);
  });

  it("runs the action and describes an alternative for screen readers", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    render(<Toaster />);
    act(() => {
      toast({
        title: "Order archived",
        duration: Infinity,
        action: { label: "Undo", onClick: onUndo, altText: "Restore it from Archived orders" },
      });
    });
    const undo = await screen.findByRole("button", { name: "Undo" });
    expect(undo).toHaveAttribute(
      "data-radix-toast-announce-alt",
      "Restore it from Archived orders",
    );
    await user.click(undo);
    expect(onUndo).toHaveBeenCalledOnce();
  });

  it("updates a toast in place when given the same id", async () => {
    render(<Toaster />);
    act(() => {
      toast({ id: "sync", title: "Syncing…", tone: "loading", duration: Infinity });
    });
    expect(await screen.findByText("Syncing…")).toBeInTheDocument();
    act(() => {
      toast({ id: "sync", title: "Synced", tone: "success" });
    });
    expect(await screen.findByText("Synced")).toBeInTheDocument();
    expect(screen.queryByText("Syncing…")).not.toBeInTheDocument();
    expect(openToasts()).toHaveLength(1);
  });

  it("follows a promise from loading to success or error", async () => {
    render(<Toaster />);
    let resolve: (value: number) => void = () => {};
    let result: Promise<number> | undefined;
    act(() => {
      result = toast.promise(new Promise<number>((r) => (resolve = r)), {
        loading: "Uploading 3 files…",
        success: (count) => `${count} files uploaded`,
        error: "Upload failed",
      });
    });
    expect(await screen.findByText("Uploading 3 files…")).toBeInTheDocument();
    await act(async () => {
      resolve(3);
      await result;
    });
    expect(await screen.findByText("3 files uploaded")).toBeInTheDocument();

    let failure: Promise<unknown> | undefined;
    act(() => {
      failure = toast.promise(Promise.reject(new Error("offline")), {
        loading: "Retrying…",
        success: "Done",
        error: (error) => `Upload failed: ${(error as Error).message}`,
      });
    });
    await act(async () => {
      await expect(failure).rejects.toThrow("offline");
    });
    const error = await screen.findByText("Upload failed: offline");
    expect(error.closest("[data-slot=toast]")).toHaveAttribute("data-tone", "destructive");
  });

  it("closes the oldest toasts beyond the limit", async () => {
    render(<Toaster limit={2} />);
    act(() => {
      toast("First");
      toast("Second");
      toast("Third");
    });
    expect(await screen.findByText("Third")).toBeInTheDocument();
    await waitFor(() => expect(toastTitles()).toEqual(["Second", "Third"]), CLOSE_TIMEOUT);
  });

  it("dismisses everything with toast.dismiss()", async () => {
    render(<Toaster />);
    act(() => {
      toast("One");
      toast("Two");
    });
    await screen.findByText("Two");
    act(() => toast.dismiss());
    await waitFor(() => expect(openToasts()).toHaveLength(0), CLOSE_TIMEOUT);
  });

  it("renders a focusable, labelled notifications region", () => {
    render(<Toaster label="Alerts ({hotkey})" />);
    expect(screen.getByRole("region", { name: "Alerts (F8)" })).toBeInTheDocument();
  });
});

describe("toast sounds", () => {
  function renderWithSound() {
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <Toaster />
      </SoundProvider>,
    );
    return () => engine.play.mock.calls.map(([name]) => name);
  }

  it("plays a sound matching the tone when a toast appears", async () => {
    const played = renderWithSound();
    act(() => {
      toast.success("Invoice sent");
      toast.error("Payment failed");
      toast("Order archived");
      toast({ title: "Quiet", sound: false });
    });
    await screen.findByText("Quiet");
    expect(played()).toEqual(["success", "error", "notification"]);
  });

  it("stays silent while loading and sounds the outcome", async () => {
    const played = renderWithSound();
    act(() => {
      toast({ id: "upload", title: "Uploading…", tone: "loading", duration: Infinity });
    });
    await screen.findByText("Uploading…");
    expect(played()).toEqual([]);
    act(() => {
      toast({ id: "upload", title: "Uploaded", tone: "success" });
    });
    await screen.findByText("Uploaded");
    act(() => {
      toast({ id: "upload", title: "Uploaded 3 files", tone: "success" });
    });
    await screen.findByText("Uploaded 3 files");
    expect(played()).toEqual(["success"]);
  });
});
