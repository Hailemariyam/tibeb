import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "../index.js";

function Menu({ viewport }: { viewport?: boolean }) {
  return (
    <NavigationMenu aria-label="Main" viewport={viewport}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Loans</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul>
              <li>
                <NavigationMenuLink href="#/loans/business">Business loans</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#/loans/housing" active>
                  Housing loans
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#/branches" className={navigationMenuTriggerStyle()}>
            Branches
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

describe("NavigationMenu", () => {
  it("is a named navigation landmark with a list of items", () => {
    render(<Menu />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Branches" })).toHaveAttribute("href", "#/branches");
    expect(screen.getByRole("button", { name: "Loans" })).toHaveAttribute("aria-expanded", "false");
  });

  it("opens a panel from the keyboard and closes it with Escape", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    const trigger = screen.getByRole("button", { name: "Loans" });
    await user.tab();
    expect(trigger).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const housing = await screen.findByRole("link", { name: "Housing loans" });
    expect(housing).toHaveAttribute("aria-current", "page");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(trigger).toHaveFocus();
  });

  it("opens panels under their triggers without the viewport", async () => {
    const user = userEvent.setup();
    const { container } = render(<Menu viewport={false} />);
    expect(container.querySelector("[data-slot='navigation-menu-viewport']")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Loans" }));
    expect(await screen.findByRole("link", { name: "Business loans" })).toBeInTheDocument();
  });
});
