import { act, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider } from "@tibeb-ui/sound";
import { Checkbox, Input } from "@tibeb-ui/ui";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { FormErrorSummary, collectFieldErrors, collectRootErrors } from "./form-error-summary.js";
import { FormField } from "./form-field.js";
import { FormSubmit } from "./form-submit.js";
import { Form } from "./form.js";
import { useZodForm } from "./use-zod-form.js";

const schema = z.object({
  name: z.string().trim().min(1, "Enter the business name"),
  email: z.email("Enter an email like name@company.example"),
  terms: z.boolean().refine((value) => value, "Accept the terms to continue"),
});

function SignupForm({
  onSubmit,
  summary = false,
  shouldFocusError,
}: {
  onSubmit: (values: z.output<typeof schema>) => unknown;
  summary?: boolean;
  shouldFocusError?: boolean;
}) {
  const form = useZodForm(schema, {
    defaultValues: { name: "", email: "", terms: false },
    ...(shouldFocusError === undefined ? {} : { shouldFocusError }),
  });
  return (
    <Form form={form} onSubmit={onSubmit} aria-label="Register business">
      {summary ? <FormErrorSummary /> : null}
      <FormField
        control={form.control}
        name="name"
        label="Business name"
        required
        render={({ field }) => <Input {...field} />}
      />
      <FormField
        control={form.control}
        name="email"
        label="Work email"
        description="Invoices are sent here."
        render={({ field }) => <Input type="email" {...field} />}
      />
      <FormField
        control={form.control}
        name="terms"
        label="I accept the terms of service"
        orientation="horizontal"
        render={({ field: { value, onChange, ...field } }) => (
          <Checkbox
            checked={value}
            onCheckedChange={(checked) => onChange(checked === true)}
            {...field}
          />
        )}
      />
      <FormSubmit loadingText="Registering…">Register</FormSubmit>
    </Form>
  );
}

describe("Form and FormField", () => {
  it("wires labels, descriptions and the required marker", () => {
    render(<SignupForm onSubmit={() => {}} />);
    const name = screen.getByRole("textbox", { name: /Business name/ });
    expect(name).toBeRequired();
    expect(name).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("textbox", { name: "Work email" })).toHaveAccessibleDescription(
      "Invoices are sent here.",
    );
    expect(
      screen.getByRole("checkbox", { name: "I accept the terms of service" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Register business" })).toHaveAttribute("novalidate");
  });

  it("shows errors on submit, focuses the first invalid field and does not submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupForm onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "Register" }));

    const name = screen.getByRole("textbox", { name: /Business name/ });
    await waitFor(() => expect(name).toHaveFocus());
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Enter the business name");
    expect(screen.getByRole("textbox", { name: "Work email" })).toHaveAccessibleDescription(
      "Invoices are sent here. Enter an email like name@company.example",
    );
    expect(screen.getByRole("checkbox")).toHaveAccessibleDescription(
      "Accept the terms to continue",
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("validates a field when it loses focus, then as the user types", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSubmit={() => {}} />);
    const email = screen.getByRole("textbox", { name: "Work email" });

    await user.type(email, "tigist@");
    expect(email).not.toHaveAttribute("aria-invalid");
    await user.tab();
    await waitFor(() => expect(email).toHaveAttribute("aria-invalid", "true"));

    await user.type(email, "abyssinia.et");
    await waitFor(() => expect(email).not.toHaveAttribute("aria-invalid"));
  });

  it("submits the parsed values", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupForm onSubmit={onSubmit} />);
    await user.type(
      screen.getByRole("textbox", { name: /Business name/ }),
      "  Abyssinia Logistics ",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Work email" }),
      "tigist@abyssinia.example",
    );
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      name: "Abyssinia Logistics",
      email: "tigist@abyssinia.example",
      terms: true,
    });
  });

  it("shows a busy submit button while onSubmit runs, and reports a failure", async () => {
    const user = userEvent.setup();
    let reject!: (reason: unknown) => void;
    const onSubmit = vi.fn(() => new Promise((_, rej) => (reject = rej)));
    render(<SignupForm onSubmit={onSubmit} summary />);
    await user.type(screen.getByRole("textbox", { name: /Business name/ }), "Abyssinia Logistics");
    await user.type(
      screen.getByRole("textbox", { name: "Work email" }),
      "tigist@abyssinia.example",
    );
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Register" }));

    const button = await screen.findByRole("button", { name: /Registering/ });
    expect(button).toHaveAttribute("aria-busy", "true");

    await act(async () => reject(new Error("This TIN is already registered.")));
    expect(await screen.findByRole("alert")).toHaveTextContent("This TIN is already registered.");
    expect(document.querySelector("[data-slot=form-error-summary]")).toHaveFocus();
  });
});

describe("FormErrorSummary", () => {
  it("announces itself but leaves focus on the first invalid field by default", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSubmit={() => {}} summary />);
    await user.click(screen.getByRole("button", { name: "Register" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter the business name");
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: /Business name/ })).toHaveFocus(),
    );
  });

  it("takes focus with shouldFocusError: false, and links to each field", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSubmit={() => {}} summary shouldFocusError={false} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Register" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("There is a problem");
    const summary = document.querySelector<HTMLElement>("[data-slot=form-error-summary]")!;
    await waitFor(() => expect(summary).toHaveFocus());
    expect(summary).toHaveAccessibleName("There is a problem");

    const link = screen.getByRole("link", { name: "Enter an email like name@company.example" });
    const email = screen.getByRole("textbox", { name: "Work email" });
    expect(link).toHaveAttribute("href", `#${email.id}`);
    await user.click(link);
    expect(email).toHaveFocus();

    // Fixing a field updates the list without moving focus.
    await user.type(email, "tigist@abyssinia.example");
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: /Enter an email/ })).not.toBeInTheDocument(),
    );
    expect(email).toHaveFocus();
  });
});

describe("collectFieldErrors / collectRootErrors", () => {
  it("flattens nested errors and separates form-level ones", () => {
    const errors = {
      root: {
        message: "Network error",
        type: "server",
        submit: { type: "submit", message: "Try again" },
      },
      contact: { phone: { type: "too_small", message: "Enter a phone number" } },
      items: [undefined, { quantity: { type: "too_small", message: "Enter at least 1" } }],
    };
    expect(collectFieldErrors(errors as never)).toEqual([
      { name: "contact.phone", message: "Enter a phone number" },
      { name: "items.1.quantity", message: "Enter at least 1" },
    ]);
    expect(collectRootErrors(errors as never)).toEqual(["Network error", "Try again"]);
  });
});

describe("form sounds", () => {
  it("plays the error sound when a submit fails validation or throws", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <SignupForm
          onSubmit={() => {
            throw new Error("Server unavailable");
          }}
          summary
        />
      </SoundProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Register" }));
    await waitFor(() => expect(engine.play).toHaveBeenCalledWith("error"));

    engine.play.mockClear();
    await user.type(screen.getByRole("textbox", { name: /Business name/ }), "Abyssinia Logistics");
    await user.type(
      screen.getByRole("textbox", { name: "Work email" }),
      "tigist@abyssinia.example",
    );
    await user.click(screen.getByRole("checkbox"));
    engine.play.mockClear();
    await user.click(screen.getByRole("button", { name: "Register" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable");
    expect(engine.play.mock.calls).toEqual([["error"]]);
  });
});
