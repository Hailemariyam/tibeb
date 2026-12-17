import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderAdmin } from "../test-utils.js";

const membersTable = () => screen.getByRole("table", { name: "Team members" });

describe("TeamPage", () => {
  it("invites a member, who is listed as invited", async () => {
    const { user } = renderAdmin("/team");
    const invite = screen.getByRole("button", { name: "Invite member" });
    await user.click(invite);
    const dialog = await screen.findByRole("dialog", { name: "Invite a team member" });

    const email = within(dialog).getByRole("textbox", { name: /Email/ });
    await user.type(email, "selamawit@aksumatelier.example");
    await user.click(within(dialog).getByRole("button", { name: "Send invitation" }));
    await waitFor(() => expect(email).toHaveAccessibleDescription(/already on the team/));

    await user.clear(email);
    await user.type(email, "kidist.ayele@aksumatelier.example");
    await user.click(within(dialog).getByRole("combobox", { name: /Role/ }));
    await user.click(await screen.findByRole("option", { name: "Manager" }));
    expect(within(dialog).getByRole("combobox", { name: /Role/ })).toHaveAccessibleDescription(
      /Runs a boutique/,
    );
    await user.click(within(dialog).getByRole("button", { name: "Send invitation" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(invite).toHaveFocus());
    const row = within(membersTable()).getByText("Kidist Ayele").closest("tr")!;
    expect(row).toHaveTextContent("Invited");
    expect(row).toHaveTextContent("kidist.ayele@aksumatelier.example");
    expect(within(row).getByRole("combobox", { name: "Role for Kidist Ayele" })).toHaveTextContent(
      "Manager",
    );
  });

  it("protects the owner and removes another member after confirmation", async () => {
    const { user } = renderAdmin("/team");
    const table = membersTable();
    const owner = within(table).getByText("Selamawit Getachew").closest("tr")!;
    expect(within(owner).queryByRole("combobox")).not.toBeInTheDocument();
    expect(within(owner).queryByRole("button", { name: /Actions for/ })).not.toBeInTheDocument();

    await user.click(within(table).getByRole("button", { name: "Actions for Robel Assefa" }));
    await user.click(await screen.findByRole("menuitem", { name: "Remove from team" }));
    const confirm = await screen.findByRole("alertdialog", { name: "Remove Robel Assefa?" });
    await user.click(within(confirm).getByRole("button", { name: "Remove from team" }));
    await waitFor(() =>
      expect(within(membersTable()).queryByText("Robel Assefa")).not.toBeInTheDocument(),
    );
  });

  it("explains each role's permissions in a table with headers", () => {
    renderAdmin("/team");
    const matrix = screen.getByRole("table", { name: "Permissions by role" });
    expect(
      within(matrix)
        .getAllByRole("columnheader")
        .map((th) => th.textContent),
    ).toEqual([
      "Role",
      "View analytics",
      "Manage orders",
      "Issue refunds",
      "Edit products",
      "Manage team",
      "Billing",
    ]);
    const analyst = within(matrix)
      .getByRole("rowheader", { name: /^Analyst/ })
      .closest("tr")!;
    const cells = within(analyst).getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("Allowed");
    expect(cells[5]).toHaveTextContent("Not allowed");
  });
});
