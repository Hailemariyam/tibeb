import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderAdmin } from "../test-utils.js";

const settingsNav = () => screen.getByRole("navigation", { name: "Settings" });

describe("SettingsPage", () => {
  it("marks the current section and switches between sections", async () => {
    const { user } = renderAdmin("/settings");
    expect(screen.getByRole("heading", { level: 1, name: "General" })).toBeInTheDocument();
    expect(within(settingsNav()).getByRole("link", { name: /^General/ })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await user.click(within(settingsNav()).getByRole("link", { name: /^Security/ }));
    expect(screen.getByRole("heading", { level: 1, name: "Security" })).toBeInTheDocument();
    expect(within(settingsNav()).getByRole("link", { name: /^Security/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(settingsNav()).getByRole("link", { name: /^General/ })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("validates the store details and saves them", async () => {
    const { user } = renderAdmin("/settings/general");
    const form = screen.getByRole("form", { name: "Store details" });
    const email = within(form).getByRole("textbox", { name: /Customer care email/ });
    await user.clear(email);
    await user.type(email, "care-at-aksum");
    expect(screen.getByText("You have unsaved changes.")).toBeInTheDocument();
    await user.click(within(form).getByRole("button", { name: "Save changes" }));
    expect(
      (await within(form).findAllByText("Enter an email like care@aksumatelier.example")).length,
    ).toBeGreaterThan(0);
    expect(email).toHaveAttribute("aria-invalid", "true");

    await user.clear(email);
    await user.type(email, "concierge@aksumatelier.example");
    await user.click(within(form).getByRole("button", { name: "Save changes" }));
    expect(await within(form).findByText(/Store details saved at/)).toBeInTheDocument();
    expect(screen.queryByText("You have unsaved changes.")).not.toBeInTheDocument();
  });

  it("asks for the store name before closing the store", async () => {
    const { user } = renderAdmin("/settings/general");
    await user.click(screen.getByRole("button", { name: "Close store…" }));
    const dialog = await screen.findByRole("dialog", { name: /Close Aksum Atelier/ });
    const close = within(dialog).getByRole("button", { name: "Close the store" });
    expect(close).toBeDisabled();
    await user.type(within(dialog).getByRole("textbox", { name: /to confirm/ }), "Aksum Atelier");
    expect(close).toBeEnabled();
    await user.click(close);
    expect(await screen.findByText(/Closing is scheduled for/)).toBeInTheDocument();
  });

  it("turns on two-factor authentication with a code from the app", async () => {
    const { user } = renderAdmin("/settings/security");
    const toggle = screen.getByRole("switch", { name: "Two-factor authentication" });
    // The owner in the sample data already uses it; turn it off first.
    if (toggle.getAttribute("aria-checked") === "true") {
      await user.click(toggle);
      const confirm = await screen.findByRole("alertdialog", {
        name: "Turn off two-factor authentication?",
      });
      await user.click(within(confirm).getByRole("button", { name: "Turn off" }));
      await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "false"));
    }

    await user.click(toggle);
    const dialog = await screen.findByRole("dialog", { name: "Scan the QR code" });
    expect(within(dialog).getByRole("img", { name: /QR code/ })).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "I've scanned it" }));

    const code = within(dialog).getByRole("textbox", { name: "6-digit code" });
    await user.type(code, "000000");
    await user.click(within(dialog).getByRole("button", { name: "Verify" }));
    expect(await within(dialog).findByText(/That code has expired/)).toBeInTheDocument();

    await user.clear(code);
    await user.type(code, "482913");
    await user.click(within(dialog).getByRole("button", { name: "Verify" }));
    expect(await within(dialog).findByRole("list", { name: "Recovery codes" })).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Turn on two-factor" }));
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));
  });

  it("shows password strength as the new password grows", async () => {
    const { user } = renderAdmin("/settings/security");
    const next = screen.getByLabelText(/^New password/);
    await user.type(next, "abc");
    expect(screen.getByText("Too weak")).toBeInTheDocument();
    await user.type(next, "DEF-2026-gold");
    expect(screen.getByText("Strong")).toBeInTheDocument();
    expect(screen.getByText("At least 12 characters").closest("li")).toHaveTextContent(", met");
  });

  it("toggles a notification channel and saves the preferences", async () => {
    const { user } = renderAdmin("/settings/notifications");
    const sms = screen.getByRole("checkbox", { name: "Low stock, sms" });
    expect(sms).not.toBeChecked();
    await user.click(sms);
    expect(sms).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Save preferences" }));
    expect(await screen.findByText("Notification preferences saved.")).toBeInTheDocument();
  });

  it("changes the plan from a dialog", async () => {
    const { user } = renderAdmin("/settings/billing");
    expect(screen.getByRole("heading", { level: 2, name: "Maison" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Change plan" }));
    const dialog = await screen.findByRole("dialog", { name: "Choose a plan" });
    await user.click(within(dialog).getByRole("radio", { name: /^Haute/ }));
    await user.click(within(dialog).getByRole("button", { name: "Switch to Haute" }));
    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 2, name: "Haute" })).toBeInTheDocument(),
    );
    expect(screen.getByRole("table", { name: /Invoices/ })).toBeInTheDocument();
  });

  it("confirms before disconnecting an integration", async () => {
    const { user } = renderAdmin("/settings/integrations");
    const telebirr = screen.getByRole("switch", { name: "telebirr payments" });
    await user.click(telebirr);
    const confirm = await screen.findByRole("alertdialog", { name: /Disconnect telebirr/ });
    await user.click(within(confirm).getByRole("button", { name: "Disconnect" }));
    await waitFor(() => expect(telebirr).toHaveAttribute("aria-checked", "false"));
  });

  it("shows the appearance controls on the Appearance page", () => {
    renderAdmin("/settings/appearance");
    expect(screen.getByRole("group", { name: "Color theme" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open the customizer" })).toBeInTheDocument();
  });
});
