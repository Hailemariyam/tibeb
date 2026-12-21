import { SoundProvider } from "@tibeb-ui/sound";
import { Field, FieldLabel } from "@tibeb-ui/ui";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { FormField } from "../form/form-field.js";
import { FormSubmit } from "../form/form-submit.js";
import { Form } from "../form/form.js";
import { useZodForm } from "../form/use-zod-form.js";
import { Combobox, groupOptions, type ComboboxOption } from "./combobox.js";

const branches: ComboboxOption[] = [
  { value: "bole", label: "Bole", description: "Addis Ababa", group: "Addis Ababa" },
  { value: "piassa", label: "Piassa", description: "Addis Ababa", group: "Addis Ababa" },
  {
    value: "hawassa",
    label: "Hawassa",
    description: "Sidama",
    keywords: ["ሀዋሳ", "Awasa"],
    group: "Regions",
  },
  { value: "mekelle", label: "Mekelle", description: "Tigray", group: "Regions", disabled: true },
  { value: "bahir-dar", label: "Bahir Dar", description: "Amhara", group: "Regions" },
];

describe("Combobox", () => {
  it("groups options in their original order", () => {
    expect(groupOptions(branches).map(({ heading, options }) => [heading, options.length])).toEqual(
      [
        ["Addis Ababa", 2],
        ["Regions", 3],
      ],
    );
  });

  it("searches by label, keyword or description and selects with Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <form aria-label="Transfer">
        <Field>
          <FieldLabel>Branch</FieldLabel>
          <Combobox
            name="branch"
            options={branches}
            onValueChange={onValueChange}
            placeholder="Choose a branch"
            searchPlaceholder="Search branches…"
            searchLabel="Search branches"
          />
        </Field>
      </form>,
    );
    const trigger = screen.getByRole("combobox", { name: "Branch" });
    expect(trigger).toHaveTextContent("Choose a branch");
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Branch" });
    const search = within(dialog).getByRole("combobox", { name: "Search branches" });
    expect(search).toHaveFocus();
    expect(within(dialog).getByRole("group", { name: "Regions" })).toBeInTheDocument();

    await user.type(search, "ሀዋሳ");
    expect(within(dialog).getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Enter}");

    expect(onValueChange).toHaveBeenCalledWith("hawassa");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveTextContent("Hawassa");
    expect(screen.getByRole("form", { name: "Transfer" })).toHaveFormValues({
      branch: "hawassa",
    });
  });

  it("highlights the selected option on open and skips disabled ones", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Branch" options={branches} defaultValue="bahir-dar" />);
    await user.click(screen.getByRole("combobox", { name: "Branch" }));
    expect(screen.getByRole("option", { name: /Bahir Dar/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("option", { name: /Mekelle/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("option", { name: /Hawassa/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("shows the empty message and a loading row", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const { rerender } = render(
      <Combobox
        aria-label="Customer"
        options={[]}
        defaultOpen
        shouldFilter={false}
        onSearchChange={onSearchChange}
        loading
        loadingText="Searching customers…"
      />,
    );
    expect(screen.getByText("Searching customers…")).toBeInTheDocument();
    await user.keyboard("Abeba");
    expect(onSearchChange).toHaveBeenLastCalledWith("Abeba");
    rerender(
      <Combobox
        aria-label="Customer"
        options={[]}
        defaultOpen
        shouldFilter={false}
        emptyText="No customers match."
      />,
    );
    expect(screen.getByText("No customers match.")).toBeInTheDocument();
  });

  it("keeps the chosen label when server results no longer include it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const first = [{ value: "c-1042", label: "Abebe Kebede Trading" }];
    const { rerender } = render(
      <Combobox
        aria-label="Customer"
        options={first}
        shouldFilter={false}
        onValueChange={onValueChange}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Customer" });
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "Abebe Kebede Trading" }));
    rerender(
      <Combobox
        aria-label="Customer"
        options={[{ value: "c-2210", label: "Selam Coffee Export" }]}
        shouldFilter={false}
        onValueChange={onValueChange}
      />,
    );
    expect(onValueChange).toHaveBeenCalledWith("c-1042");
    expect(trigger).toHaveTextContent("Abebe Kebede Trading");
  });

  it("shows the chosen option's icon in the field, hidden from screen readers", () => {
    render(
      <Combobox
        aria-label="Approver"
        options={[
          { value: "hana", label: "Hana Tesfaye", icon: <span data-testid="avatar">HT</span> },
          { value: "dawit", label: "Dawit Alemu" },
        ]}
        defaultValue="hana"
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Approver" });
    const icon = within(trigger).getByTestId("avatar");
    expect(icon.parentElement).toHaveAttribute("aria-hidden", "true");
    expect(within(trigger).getByText("Hana Tesfaye")).toBeInTheDocument();
  });

  it("validates with React Hook Form and Zod", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const schema = z.object({
      branch: z.string({ error: "Choose the branch that holds the account" }),
    });
    function TransferForm() {
      const form = useZodForm(schema);
      return (
        <Form form={form} onSubmit={onSubmit} aria-label="Transfer">
          <FormField
            control={form.control}
            name="branch"
            label="Branch"
            required
            render={({ field: { value, onChange, ...field } }) => (
              <Combobox
                options={branches}
                value={value ?? null}
                onValueChange={onChange}
                {...field}
              />
            )}
          />
          <FormSubmit>Continue</FormSubmit>
        </Form>
      );
    }
    render(<TransferForm />);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    const trigger = await screen.findByRole("combobox", { name: "Branch" });
    expect(trigger).toHaveAccessibleDescription("Choose the branch that holds the account");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(trigger).toHaveFocus());

    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: /Piassa/ }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ branch: "piassa" }, expect.anything()),
    );
  });

  it("plays open and select without a close sound after choosing", async () => {
    const user = userEvent.setup();
    const engine = { play: vi.fn(), setVolume: vi.fn(), setSounds: vi.fn(), supported: true };
    render(
      <SoundProvider engine={engine} storageKey={null}>
        <Combobox aria-label="Branch" options={branches} />
      </SoundProvider>,
    );
    await user.click(screen.getByRole("combobox", { name: "Branch" }));
    await user.click(screen.getByRole("option", { name: /Bole/ }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(engine.play.mock.calls).toEqual([["open"], ["select"]]);
  });
});
