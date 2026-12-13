import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, getInitials } from "./avatar.js";

describe("Avatar", () => {
  it("shows the fallback until the image loads", () => {
    // jsdom never loads images, which is the same path as a broken or slow image.
    render(
      <Avatar size="lg" shape="square">
        <AvatarImage src="/avatars/hanna.jpg" alt="Hanna Tesfaye" />
        <AvatarFallback>{getInitials("Hanna Tesfaye")}</AvatarFallback>
      </Avatar>,
    );
    expect(screen.getByText("HT")).toBeInTheDocument();
    const root = screen.getByText("HT").closest("[data-slot=avatar]");
    expect(root).toHaveClass("size-12", "rounded-md");
  });

  it("stacks avatars in a group", () => {
    render(
      <AvatarGroup data-testid="group">
        <Avatar>
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>CD</AvatarFallback>
        </Avatar>
      </AvatarGroup>,
    );
    expect(screen.getByTestId("group")).toHaveClass("-space-x-2");
  });
});

describe("getInitials", () => {
  it.each([
    ["Abebe Bikila", "AB"],
    ["  tigist  ", "T"],
    ["Mary Jane van der Berg", "MB"],
    ["ሰላም ተስፋዬ", "ሰተ"],
    ["", ""],
  ])("%j → %j", (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});
