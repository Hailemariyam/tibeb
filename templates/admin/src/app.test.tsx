import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderAdmin } from "./test-utils.js";

describe("AdminApp", () => {
  it("renders the shell with navigation, the pulse panel and the customizer", async () => {
    const { user } = renderAdmin();
    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const name of ["Overview", "Analytics", "Orders", "Products", "Customers", "Team"]) {
      expect(within(nav).getByRole("link", { name: new RegExp(`^${name}`) })).toBeInTheDocument();
    }
    expect(screen.getByRole("region", { name: "Atelier pulse" })).toHaveTextContent("Today's goal");

    await user.click(screen.getByRole("button", { name: "Customize" }));
    const drawer = await screen.findByRole("dialog", { name: "Customize" });
    await user.click(within(drawer).getByRole("radio", { name: /Top bar/ }));
    expect(document.querySelector("[data-slot=dashboard]")).toHaveAttribute(
      "data-layout",
      "topbar",
    );

    // Switching layouts keeps the header mounted, so focus returns to the Customize button.
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Customize" })).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Customize" })).toHaveFocus());
  });

  it("navigates between pages and shows a friendly page for unknown paths", async () => {
    const { user } = renderAdmin("/nowhere");
    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Back to the overview" }));
    expect(screen.getByRole("heading", { level: 1, name: "Overview" })).toBeInTheDocument();
  });
});
