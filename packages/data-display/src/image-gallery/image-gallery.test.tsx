import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ImageGallery, type GalleryImage } from "../index.js";

const photos: GalleryImage[] = [
  {
    src: "/gallery/netela.svg",
    alt: "White netela with a green and gold border",
    caption: "Netela",
  },
  { src: "/gallery/kemis.svg", alt: "Embroidered kemis on a stand", caption: "Kemis" },
  { src: "/gallery/basket.svg", alt: "Woven mesob basket in red and black" },
];

describe("ImageGallery", () => {
  it("lists lazy thumbnails named by their alt text", () => {
    render(<ImageGallery aria-label="Product photos" images={photos} />);
    const list = screen.getByRole("list", { name: "Product photos" });
    const buttons = within(list).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["", "", ""]);
    expect(buttons[1]).toHaveAccessibleName("Embroidered kemis on a stand");
    expect(buttons[1]).toHaveAttribute("aria-haspopup", "dialog");
    expect(within(list).getAllByRole("img")[0]).toHaveAttribute("loading", "lazy");
  });

  it("opens a lightbox, moves with buttons and keys, and returns focus", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(
      <ImageGallery aria-label="Product photos" images={photos} onIndexChange={onIndexChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Embroidered kemis on a stand" }));

    const dialog = screen.getByRole("dialog", { name: "Product photos" });
    expect(dialog).toHaveAccessibleDescription("Image 2 of 3: Embroidered kemis on a stand");
    expect(within(dialog).getByText("2 of 3")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Next image" })).toHaveFocus();

    await user.click(within(dialog).getByRole("button", { name: "Next image" }));
    expect(within(dialog).getByText("3 of 3")).toBeInTheDocument();
    expect(within(dialog).getByRole("status")).toHaveTextContent(
      "Image 3 of 3: Woven mesob basket in red and black",
    );
    await user.keyboard("{ArrowRight}");
    expect(within(dialog).getByText("1 of 3")).toBeInTheDocument();
    expect(within(dialog).getByText("Netela")).toBeInTheDocument();
    await user.keyboard("{End}");
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    const strip = within(dialog).getByRole("list", { name: "All images" });
    expect(within(strip).getAllByRole("button")[2]).toHaveAttribute("aria-current", "true");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onIndexChange).toHaveBeenLastCalledWith(null);
    expect(
      screen.getByRole("button", { name: "Woven mesob basket in red and black" }),
    ).toHaveFocus();
  });

  it("moves on a touch swipe", async () => {
    const user = userEvent.setup();
    render(<ImageGallery aria-label="Product photos" images={photos} />);
    await user.click(screen.getByRole("button", { name: /^White netela/ }));
    const dialog = screen.getByRole("dialog");
    const stage = within(dialog).getAllByRole("img", { name: /^White netela/ })[0]!.parentElement!;
    fireEvent.pointerDown(stage, { pointerType: "touch", clientX: 300, clientY: 100 });
    fireEvent.pointerUp(stage, { pointerType: "touch", clientX: 120, clientY: 110 });
    expect(within(dialog).getByText("2 of 3")).toBeInTheDocument();
  });
});
