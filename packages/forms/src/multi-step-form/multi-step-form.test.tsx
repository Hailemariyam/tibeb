import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider } from "@tibeb-ui/sound";
import { Input } from "@tibeb-ui/ui";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { FormField } from "../form/form-field.js";
import { useZodForm } from "../form/use-zod-form.js";
import { MultiStepForm } from "./multi-step-form.js";

const schema = z
  .object({
    business: z.string().trim().min(1, "Enter the business name"),
    region: z.string().min(1, "Enter a region"),
    contact: z.string().trim().min(1, "Enter a contact name"),
    city: z.string().min(1, "Enter a city"),
  })
  .refine((values) => values.region !== "Addis Ababa" || values.city === "Addis Ababa", {
    path: ["region"],
    message: "Addis Ababa is a city administration: the city must be Addis Ababa",
  });

type Values = z.input<typeof schema>;

function Onboarding({ onSubmit }: { onSubmit: (values: z.output<typeof schema>) => void }) {
  const form = useZodForm(schema, {
    defaultValues: { business: "", region: "", contact: "", city: "Addis Ababa" },
  });
  const text = (name: keyof Values, label: string) => (
    <FormField
      control={form.control}
      name={name}
      label={label}
      render={({ field }) => <Input {...field} />}
    />
  );
  return (
    <MultiStepForm
      form={form}
      onSubmit={onSubmit}
      labels={{ submit: "Create account" }}
      steps={[
        {
          id: "business",
          title: "Business details",
          fields: ["business", "region"],
          content: (
            <>
              {text("business", "Business name")}
              {text("region", "Region")}
            </>
          ),
        },
        {
          id: "contact",
          title: "Contact person",
          description: "Who we call about payouts.",
          fields: ["contact", "city"],
          content: (
            <>
              {text("contact", "Full name")}
              {text("city", "City")}
            </>
          ),
        },
        {
          id: "review",
          title: "Review",
          content: <p>Check your details, then create the account.</p>,
        },
      ]}
    />
  );
}

describe("MultiStepForm", () => {
  it("validates only the current step before continuing", async () => {
    const user = userEvent.setup();
    render(<Onboarding onSubmit={() => {}} />);
    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Continue" }));
    const business = screen.getByRole("textbox", { name: "Business name" });
    await waitFor(() => expect(business).toHaveAttribute("aria-invalid", "true"));
    expect(business).toHaveFocus();
    expect(screen.getByRole("heading", { name: "Business details" })).toBeInTheDocument();
    // Fields on later steps are not validated yet.
    expect(screen.queryByText("Enter a contact name")).not.toBeInTheDocument();
  });

  it("moves on, focuses the new step heading and keeps values when going back", async () => {
    const user = userEvent.setup();
    render(<Onboarding onSubmit={() => {}} />);
    await user.type(screen.getByRole("textbox", { name: "Business name" }), "Abyssinia Logistics");
    await user.type(screen.getByRole("textbox", { name: "Region" }), "Oromia");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    const heading = await screen.findByRole("heading", { name: "Contact person", level: 2 });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByText("Step 2 of 3")).toBeInTheDocument();
    const stepper = screen.getByRole("navigation", { name: "Progress" });
    expect(within(stepper).getAllByRole("listitem")[1]).toHaveAttribute("aria-current", "step");

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(await screen.findByRole("heading", { name: "Business details" })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Business name" })).toHaveValue(
      "Abyssinia Logistics",
    );
  });

  it("treats Enter on an earlier step as Continue, not submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Onboarding onSubmit={onSubmit} />);
    await user.type(screen.getByRole("textbox", { name: "Business name" }), "Abyssinia Logistics");
    await user.type(screen.getByRole("textbox", { name: "Region" }), "Oromia{Enter}");
    expect(await screen.findByRole("heading", { name: "Contact person" })).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits all values from the last step, and lets completed steps be revisited", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Onboarding onSubmit={onSubmit} />);
    await user.type(screen.getByRole("textbox", { name: "Business name" }), "Abyssinia Logistics");
    await user.type(screen.getByRole("textbox", { name: "Region" }), "Oromia");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(await screen.findByRole("textbox", { name: "Full name" }), "Tigist Bekele");
    await user.clear(screen.getByRole("textbox", { name: "City" }));
    await user.type(screen.getByRole("textbox", { name: "City" }), "Adama");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Review" });

    await user.click(screen.getByRole("button", { name: /Business details/ }));
    expect(await screen.findByRole("heading", { name: "Business details" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Create account" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      business: "Abyssinia Logistics",
      region: "Oromia",
      contact: "Tigist Bekele",
      city: "Adama",
    });
  });

  it("returns to the step of an error found only when submitting everything", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Onboarding onSubmit={onSubmit} />);
    await user.type(screen.getByRole("textbox", { name: "Business name" }), "Abyssinia Logistics");
    await user.type(screen.getByRole("textbox", { name: "Region" }), "Addis Ababa");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(await screen.findByRole("textbox", { name: "Full name" }), "Tigist Bekele");
    await user.clear(screen.getByRole("textbox", { name: "City" }));
    await user.type(screen.getByRole("textbox", { name: "City" }), "Hawassa");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("heading", { name: "Business details" })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Region" })).toHaveAccessibleDescription(
      "Addis Ababa is a city administration: the city must be Addis Ababa",
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("multi-step form sounds", () => {
  it("plays error when a step is invalid and step when moving between steps", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <Onboarding onSubmit={() => {}} />
      </SoundProvider>,
    );
    const played = () => engine.play.mock.calls.map(([name]) => name);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(played()).toEqual(["error"]));

    await user.type(screen.getByRole("textbox", { name: "Business name" }), "Abyssinia Logistics");
    await user.type(screen.getByRole("textbox", { name: "Region" }), "Oromia");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Contact person" });
    await user.click(screen.getByRole("button", { name: "Back" }));
    await screen.findByRole("heading", { name: "Business details" });
    expect(played()).toEqual(["error", "step", "step"]);
  });
});
