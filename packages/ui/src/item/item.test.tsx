import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "./item.js";

describe("Item", () => {
  it("renders every part with its slot, variant and size", () => {
    render(
      <Item variant="outline" size="sm" className="max-w-md" data-testid="item">
        <ItemHeader>Header</ItemHeader>
        <ItemMedia variant="icon" data-testid="media">
          <svg aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Two-factor authentication</ItemTitle>
          <ItemDescription>Ask for a code on new devices.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <button type="button">Turn on</button>
        </ItemActions>
        <ItemFooter>Footer</ItemFooter>
      </Item>,
    );
    const item = screen.getByTestId("item");
    expect(item).toHaveAttribute("data-slot", "item");
    expect(item).toHaveAttribute("data-variant", "outline");
    expect(item).toHaveAttribute("data-size", "sm");
    expect(item).toHaveClass("max-w-md", "border-border");
    expect(item).not.toHaveAttribute("role");
    expect(screen.getByTestId("media")).toHaveAttribute("data-variant", "icon");
    expect(screen.getByText("Two-factor authentication")).toHaveAttribute(
      "data-slot",
      "item-title",
    );
    expect(screen.getByText("Ask for a code on new devices.")).toHaveClass("line-clamp-2");
    expect(screen.getByText("Header")).toHaveAttribute("data-slot", "item-header");
    expect(screen.getByText("Footer")).toHaveAttribute("data-slot", "item-footer");
    expect(screen.getByRole("button", { name: "Turn on" }).parentElement).toHaveAttribute(
      "data-slot",
      "item-actions",
    );
  });

  it("renders a link with asChild, focusable and activated from the keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: Event) => event.preventDefault());
    render(
      <Item asChild variant="muted">
        <a href="#language" onClick={(event) => onClick(event.nativeEvent)}>
          <ItemContent>
            <ItemTitle>Language</ItemTitle>
            <ItemDescription>አማርኛ</ItemDescription>
          </ItemContent>
        </a>
      </Item>,
    );
    const link = screen.getByRole("link", { name: /Language/ });
    expect(link).toHaveAttribute("data-slot", "item");
    expect(link).toHaveAttribute("data-variant", "muted");
    await user.tab();
    expect(link).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("makes a group a list whose items are list items, links included", () => {
    render(
      <ItemGroup aria-label="Team">
        <Item>
          <ItemContent>
            <ItemTitle>Selam Tadesse</ItemTitle>
          </ItemContent>
        </Item>
        <ItemSeparator data-testid="separator" />
        <Item asChild>
          <a href="#dawit">
            <ItemContent>
              <ItemTitle>Dawit Bekele</ItemTitle>
            </ItemContent>
          </a>
        </Item>
      </ItemGroup>,
    );
    const list = screen.getByRole("list", { name: "Team" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[1] as HTMLElement).getByRole("link", { name: "Dawit Bekele" })).toBe(
      screen.getByRole("link"),
    );
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(screen.getByTestId("separator")).toHaveAttribute("data-slot", "item-separator");
  });
});
