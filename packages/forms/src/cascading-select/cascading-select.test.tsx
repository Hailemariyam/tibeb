import { Field, FieldLabel } from "@tibeb-ui/ui";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CascadingSelect, type CascadeOption } from "./cascading-select.js";

const regions: CascadeOption[] = [
  {
    value: "amhara",
    label: "Amhara",
    children: [
      {
        value: "bahir-dar",
        label: "Bahir Dar",
        children: [
          { value: "belay-zeleke", label: "Belay Zeleke" },
          { value: "tana", label: "Tana", keywords: ["ጣና"] },
        ],
      },
      { value: "gondar", label: "Gondar", children: [{ value: "azezo", label: "Azezo" }] },
    ],
  },
  {
    value: "oromia",
    label: "Oromia",
    children: [{ value: "adama", label: "Adama" }],
  },
  { value: "addis-ababa", label: "Addis Ababa" },
];

function setup(props: Partial<Parameters<typeof CascadingSelect>[0]> = {}) {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(
    <form aria-label="Branch">
      <Field>
        <FieldLabel>Location</FieldLabel>
        <CascadingSelect
          options={regions}
          name="location"
          onValueChange={onValueChange}
          {...props}
        />
      </Field>
    </form>,
  );
  return { user, onValueChange, trigger: screen.getByRole("combobox", { name: "Location" }) };
}

const optionNames = () =>
  within(screen.getByRole("listbox"))
    .getAllByRole("option")
    .map((option) => option.textContent);

describe("CascadingSelect", () => {
  it("drills through levels and chooses a leaf", async () => {
    const { user, onValueChange, trigger } = setup();
    await user.click(trigger);
    expect(optionNames()).toEqual(["Amhara2, 2 options", "Oromia1, 1 option", "Addis Ababa"]);

    await user.click(screen.getByRole("option", { name: /^Amhara/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Amhara, 2 options");
    expect(optionNames()).toEqual(["Back", "Bahir Dar2, 2 options", "Gondar1, 1 option"]);

    await user.click(screen.getByRole("option", { name: /^Bahir Dar/ }));
    expect(screen.getByRole("option", { name: "Back to Amhara" })).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "Tana" }));

    expect(onValueChange).toHaveBeenLastCalledWith(
      ["amhara", "bahir-dar", "tana"],
      [
        expect.objectContaining({ label: "Amhara" }),
        expect.objectContaining({ label: "Bahir Dar" }),
        expect.objectContaining({ label: "Tana" }),
      ],
    );
    expect(trigger).toHaveTextContent("Amhara / Bahir Dar / Tana");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    const form = screen.getByRole("form", { name: "Branch" }) as HTMLFormElement;
    expect(new FormData(form).get("location")).toBe("tana");
  });

  it("opens at the level of the current choice and goes back with the keyboard", async () => {
    const { user, trigger } = setup({ defaultValue: ["amhara", "gondar", "azezo"] });
    expect(trigger).toHaveTextContent("Amhara / Gondar / Azezo");
    await user.click(trigger);
    expect(optionNames()).toEqual(["Back to Amhara", "Azezo"]);

    await user.keyboard("{ArrowLeft}");
    expect(optionNames()).toEqual(["Back", "Bahir Dar2, 2 options", "Gondar1, 1 option"]);
    expect(screen.getByRole("option", { name: /^Gondar/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("status")).toHaveTextContent("First level");
    expect(screen.getByRole("option", { name: /^Amhara/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await user.keyboard("{ArrowRight}");
    expect(optionNames()).toEqual(["Back", "Bahir Dar2, 2 options", "Gondar1, 1 option"]);
    // Drilling in lands on the first option, not on Back.
    expect(screen.getByRole("option", { name: /^Bahir Dar/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("searches whole paths across levels, keywords included", async () => {
    const { user, onValueChange, trigger } = setup();
    await user.click(trigger);
    await user.keyboard("ጣና");
    expect(optionNames()).toEqual(["Amhara / Bahir Dar / Tana"]);
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(
      ["amhara", "bahir-dar", "tana"],
      expect.any(Array),
    );
  });

  it("lets any level be chosen with changeOnSelect", async () => {
    const { user, onValueChange, trigger } = setup({ changeOnSelect: true });
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: /^Oromia/ }));
    await user.click(screen.getByRole("option", { name: "All of Oromia" }));
    expect(onValueChange).toHaveBeenLastCalledWith(
      ["oromia"],
      [expect.objectContaining({ label: "Oromia" })],
    );
    expect(trigger).toHaveTextContent("Oromia");
  });

  it("loads children on demand", async () => {
    const loadChildren = vi.fn(async (option: CascadeOption) => [
      { value: `${option.value}-1`, label: "Kebele 01" },
      { value: `${option.value}-2`, label: "Kebele 02" },
    ]);
    const { user, onValueChange, trigger } = setup({
      options: [{ value: "dire-dawa", label: "Dire Dawa", hasChildren: true }],
      loadChildren,
    });
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: /^Dire Dawa/ }));
    expect(loadChildren).toHaveBeenCalledWith(expect.objectContaining({ value: "dire-dawa" }), [
      "dire-dawa",
    ]);
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Dire Dawa, 2 options"),
    );
    await user.click(screen.getByRole("option", { name: "Kebele 02" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["dire-dawa", "dire-dawa-2"], expect.any(Array));
    expect(trigger).toHaveTextContent("Dire Dawa / Kebele 02");
  });
});
