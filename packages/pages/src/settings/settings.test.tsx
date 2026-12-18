import { toast } from "@tibeb-ui/feedback";
import { FormField } from "@tibeb-ui/forms";
import { Input } from "@tibeb-ui/ui";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  PasswordChangeForm,
  SessionList,
  TwoFactorCard,
  type AccountSession,
} from "./account-security.js";
import { AvatarUpload } from "./avatar-upload.js";
import { InvoiceHistory, PlanCard, UsageList } from "./billing.js";
import { IntegrationList, type Integration } from "./integration-list.js";
import { NotificationMatrix } from "./notification-matrix.js";
import { DangerZone, SettingsForm, ThemeOptionPicker } from "./settings-blocks.js";
import { SettingsPage } from "./settings-page.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("SettingsPage", () => {
  it("marks the current section and names the content after it", async () => {
    const user = userEvent.setup();
    function Example() {
      const [current, setCurrent] = useState("general");
      return (
        <SettingsPage
          sections={[
            { id: "general", label: "General", description: "Business details" },
            { id: "security", label: "Security", description: "Password and devices" },
          ]}
          current={current}
          onSectionChange={setCurrent}
        >
          <p>Content for {current}</p>
        </SettingsPage>
      );
    }
    render(<Example />);
    const nav = screen.getByRole("navigation", { name: "Settings sections" });
    expect(within(nav).getByRole("button", { name: "General" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("region", { name: "General" })).toHaveTextContent("Business details");

    await user.click(within(nav).getByRole("button", { name: "Security" }));
    expect(within(nav).getByRole("button", { name: "Security" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("button", { name: "General" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("region", { name: "Security" })).toHaveTextContent(
      "Content for security",
    );
  });
});

describe("SettingsForm", () => {
  const schema = z.object({ name: z.string().min(1, "Enter a name") });

  function renderForm(onSave = vi.fn<(values: { name: string }) => Promise<void>>()) {
    render(
      <SettingsForm title="Business" schema={schema} values={{ name: "Kuraz" }} onSave={onSave}>
        {(form) => (
          <FormField
            control={form.control}
            name="name"
            label="Business name"
            render={({ field }) => <Input {...field} />}
          />
        )}
      </SettingsForm>,
    );
    return onSave;
  }

  it("shows unsaved changes, discards them and moves focus to Save", async () => {
    const user = userEvent.setup();
    renderForm();
    const input = screen.getByLabelText("Business name");
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();

    await user.type(input, " Ltd");
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Discard" }));

    expect(input).toHaveValue("Kuraz");
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toHaveFocus();
  });

  it("saves, confirms with a toast and makes the saved values the baseline", async () => {
    const user = userEvent.setup();
    const success = vi.spyOn(toast, "success");
    const onSave = renderForm(vi.fn(() => Promise.resolve()));
    await user.type(screen.getByLabelText("Business name"), " Ltd");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ name: "Kuraz Ltd" }));
    await waitFor(() => expect(success).toHaveBeenCalledWith("Changes saved"));
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Business name")).toHaveValue("Kuraz Ltd");
  });
});

describe("PasswordChangeForm", () => {
  it("checks the confirmation, then sends the passwords and clears the form", async () => {
    const user = userEvent.setup();
    const onChangePassword = vi.fn(() => Promise.resolve());
    render(<PasswordChangeForm onChangePassword={onChangePassword} />);

    await user.type(screen.getByLabelText("Current password"), "old-passphrase-1");
    await user.type(screen.getByLabelText("New password"), "Tea at the Piassa 42!");
    await user.type(screen.getByLabelText("Confirm new password"), "Tea at the Piassa 43!");
    await user.click(screen.getByRole("button", { name: "Change password" }));
    expect(await screen.findAllByText("The passwords don't match")).not.toHaveLength(0);
    expect(onChangePassword).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Confirm new password"));
    await user.type(screen.getByLabelText("Confirm new password"), "Tea at the Piassa 42!");
    await user.click(screen.getByRole("button", { name: "Change password" }));
    await waitFor(() =>
      expect(onChangePassword).toHaveBeenCalledWith({
        currentPassword: "old-passphrase-1",
        newPassword: "Tea at the Piassa 42!",
      }),
    );
    await waitFor(() => expect(screen.getByLabelText("Current password")).toHaveValue(""));
  });
});

describe("TwoFactorCard", () => {
  it("asks before turning off and keeps focus on the same button", async () => {
    const user = userEvent.setup();
    function Example() {
      const [enabled, setEnabled] = useState(true);
      return (
        <TwoFactorCard
          enabled={enabled}
          onEnable={() => setEnabled(true)}
          onDisable={() => setEnabled(false)}
        />
      );
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Turn off" }));
    const dialog = await screen.findByRole("alertdialog", {
      name: "Turn off two-step verification?",
    });
    await user.click(within(dialog).getByRole("button", { name: "Turn off" }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(screen.getByText("Off")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Turn on" })).toHaveFocus();
  });
});

describe("SessionList", () => {
  const sessions: AccountSession[] = [
    { id: "a", device: "Chrome on Linux", kind: "desktop", lastActive: new Date(), current: true },
    {
      id: "b",
      device: "Safari on iPhone",
      kind: "mobile",
      location: "Bahir Dar",
      lastActive: new Date(Date.now() - 3 * 3_600_000),
    },
  ];

  it("signs out another device and keeps focus in the list", async () => {
    const user = userEvent.setup();
    function Example() {
      const [list, setList] = useState(sessions);
      return (
        <SessionList
          sessions={list}
          onRevoke={(session) => setList((all) => all.filter((entry) => entry.id !== session.id))}
        />
      );
    }
    render(<Example />);
    expect(screen.queryByRole("button", { name: "Sign out Chrome on Linux" })).toBeNull();
    expect(screen.getByText("This device")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sign out Safari on iPhone" }));
    await waitFor(() => expect(screen.queryByText("Safari on iPhone")).not.toBeInTheDocument());
    expect(screen.getByRole("list")).toHaveFocus();
  });
});

describe("NotificationMatrix", () => {
  const channels = [
    { id: "email", label: "Email" },
    { id: "sms", label: "SMS" },
  ];
  const topics = [
    { id: "paid", label: "Invoice paid", group: "Payments" },
    { id: "digest", label: "Weekly digest", group: "Reports", channels: ["email"] },
  ];

  it("saves one change and shows unavailable channels", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn(() => Promise.resolve());
    render(
      <NotificationMatrix
        channels={channels}
        topics={topics}
        defaultValue={{ paid: ["email"] }}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Email: Invoice paid" })).toBeChecked();
    expect(screen.queryByRole("checkbox", { name: "SMS: Weekly digest" })).toBeNull();
    expect(screen.getByText("Not available")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "SMS: Invoice paid" }));
    expect(screen.getByRole("checkbox", { name: "SMS: Invoice paid" })).toBeChecked();
    expect(onChange).toHaveBeenCalledWith(
      { paid: ["email", "sms"] },
      expect.objectContaining({ enabled: true }),
    );
  });

  it("changes back and reports the error when saving fails", async () => {
    const user = userEvent.setup();
    const error = vi.spyOn(toast, "error");
    render(
      <NotificationMatrix
        channels={channels}
        topics={topics}
        defaultValue={{ paid: ["email"] }}
        onChange={() => Promise.reject(new Error("Offline"))}
      />,
    );
    const box = screen.getByRole("checkbox", { name: "Email: Invoice paid" });
    await user.click(box);
    await waitFor(() => expect(box).toBeChecked());
    expect(error).toHaveBeenCalledWith("Offline");
  });
});

describe("IntegrationList", () => {
  const all: Integration[] = [
    {
      id: "telebirr",
      name: "telebirr",
      description: "Mobile money",
      category: "Payments",
      connected: false,
    },
    {
      id: "ledger",
      name: "Ledger Books",
      description: "Accounting",
      category: "Accounting",
      connected: true,
      detail: "Connected as finance@kuraz.example",
    },
  ];

  function Example({ searchable }: { searchable?: boolean }) {
    const [items, setItems] = useState(all);
    const set = (id: string, connected: boolean) =>
      setItems((list) => list.map((item) => (item.id === id ? { ...item, connected } : item)));
    return (
      <IntegrationList
        integrations={items}
        {...(searchable === undefined ? {} : { searchable })}
        onConnect={(integration) => set(integration.id, true)}
        onDisconnect={(integration) => set(integration.id, false)}
      />
    );
  }

  it("connects and disconnects after confirmation", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Connect telebirr" }));
    expect(await screen.findByRole("button", { name: "Disconnect telebirr" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Disconnect Ledger Books" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Disconnect Ledger Books?" });
    await user.click(within(dialog).getByRole("button", { name: "Disconnect" }));
    expect(await screen.findByRole("button", { name: "Connect Ledger Books" })).toBeInTheDocument();
  });

  it("filters by search", async () => {
    const user = userEvent.setup();
    render(<Example searchable />);
    await user.type(screen.getByRole("searchbox", { name: "Search integrations" }), "ledger");
    expect(screen.queryByRole("heading", { name: "telebirr" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Ledger Books" })).toBeInTheDocument();
    await user.clear(screen.getByRole("searchbox", { name: "Search integrations" }));
    await user.type(screen.getByRole("searchbox", { name: "Search integrations" }), "zzz");
    expect(screen.getByText("No integrations match “zzz”.")).toBeInTheDocument();
  });
});

describe("DangerZone", () => {
  it("asks for the typed name before running the action", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <DangerZone
        actions={[
          {
            id: "delete",
            title: "Delete workspace",
            actionLabel: "Delete workspace",
            confirmTitle: "Delete Kuraz?",
            confirmText: "Kuraz",
            onConfirm,
          },
        ]}
      />,
    );
    expect(screen.getByRole("region", { name: "Danger zone" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete workspace" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Delete Kuraz?" });
    await user.click(within(dialog).getByRole("button", { name: "Delete workspace" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(within(dialog).getByText("Type Kuraz exactly to confirm.")).toBeInTheDocument();

    await user.type(within(dialog).getByRole("textbox"), "Kuraz");
    await user.click(within(dialog).getByRole("button", { name: "Delete workspace" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
  });
});

describe("ThemeOptionPicker", () => {
  it("is a radio group of options", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ThemeOptionPicker
        aria-label="Brand theme"
        options={[
          { value: "tibeb", label: "Tibeb", colors: ["#1f4d3a"] },
          { value: "aksum", label: "Aksum", colors: ["#6b3e1f"] },
        ]}
        value="tibeb"
        onValueChange={onValueChange}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Brand theme" });
    expect(within(group).getByRole("radio", { name: "Tibeb" })).toBeChecked();
    await user.click(within(group).getByText("Aksum"));
    expect(onValueChange).toHaveBeenCalledWith("aksum");
  });
});

describe("billing", () => {
  it("shows the plan status, usage near the limit and invoices", () => {
    render(
      <>
        <PlanCard
          plan={{
            name: "Growth",
            price: "ETB 1,450",
            interval: "per month",
            status: "trialing",
            periodEnd: new Date(2027, 0, 5),
            features: ["5 team members"],
          }}
          locale="en-GB"
        />
        <UsageList
          items={[
            { id: "invoices", label: "Invoices", used: 450, limit: 500 },
            { id: "members", label: "Team members", used: 5, limit: 5 },
            { id: "reminders", label: "SMS reminders", used: 1200 },
          ]}
        />
        <InvoiceHistory
          invoices={[
            {
              id: "1",
              number: "KZ-0112",
              date: new Date(2026, 11, 1),
              amount: "ETB 1,450",
              status: "paid",
              href: "/invoices/kz-0112.pdf",
            },
          ]}
        />
      </>,
    );
    expect(screen.getByText("Trial")).toBeInTheDocument();
    expect(screen.getByText("Trial ends on 5 Jan 2027")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Invoices" })).toHaveAttribute(
      "aria-valuenow",
      "90",
    );
    expect(screen.getByText("Almost at the limit")).toBeInTheDocument();
    expect(screen.getByText("Limit reached")).toBeInTheDocument();
    expect(screen.getByText("1,200 used · no limit")).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "Invoices" });
    expect(within(table).getByRole("link", { name: "PDF of KZ-0112" })).toHaveAttribute(
      "href",
      "/invoices/kz-0112.pdf",
    );
  });
});

describe("AvatarUpload", () => {
  it("rejects files that are too large and uploads a valid one", async () => {
    const user = userEvent.setup({ applyAccept: false });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:preview");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const onUpload = vi.fn(() => Promise.resolve());
    const { container } = render(
      <AvatarUpload name="Selam Bekele" onUpload={onUpload} maxSize={1024} />,
    );
    expect(screen.getByText("SB")).toBeInTheDocument();
    const input = container.querySelector<HTMLInputElement>("input[type=file]");
    if (!input) throw new Error("no input");

    await user.upload(input, new File(["x".repeat(2048)], "big.png", { type: "image/png" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "That image is 2 kB. Choose one up to 1 kB.",
    );
    expect(onUpload).not.toHaveBeenCalled();

    await user.upload(input, new File(["%PDF"], "doc.pdf", { type: "application/pdf" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a PNG, JPG or WebP image.");

    const photo = new File(["x"], "me.png", { type: "image/png" });
    await user.upload(input, photo);
    await waitFor(() => expect(onUpload).toHaveBeenCalledWith(photo));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("removes the photo and moves focus to the upload button", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn(() => Promise.resolve());
    function Example() {
      const [src, setSrc] = useState<string | null>("/me.png");
      return (
        <AvatarUpload
          name="Selam Bekele"
          src={src}
          onUpload={() => Promise.resolve()}
          onRemove={async () => {
            await onRemove();
            setSrc(null);
          }}
        />
      );
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(onRemove).toHaveBeenCalled());
    expect(await screen.findByRole("button", { name: "Upload photo" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  });
});
