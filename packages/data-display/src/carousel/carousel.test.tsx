import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { DirectionScope } from "@tibeb-ui/ui";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
  type CarouselProps,
} from "./carousel.js";

const WIDTH = 300;

// jsdom does not lay anything out: give the viewport and each slide the width of one slide, and
// place the slides side by side (or stacked), as a browser would.
beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    },
  );
  const position = (element: HTMLElement) =>
    element.dataset.slot === "carousel-item"
      ? Array.prototype.indexOf.call(element.parentElement?.children ?? [], element) * WIDTH
      : 0;
  const vertical = (element: HTMLElement) =>
    element.closest("[data-orientation=vertical]") !== null;
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(WIDTH);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(WIDTH);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return vertical(this) ? 0 : position(this);
  });
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return vertical(this) ? position(this) : 0;
  });
});

function Slides(props: Partial<CarouselProps> & { dots?: boolean }) {
  const { dots, ...rest } = props;
  return (
    <Carousel aria-label="Crafts" className="mx-12" {...rest}>
      <CarouselContent>
        {["Netela", "Mesob", "Jebena"].map((name) => (
          <CarouselItem key={name}>{name}</CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      {dots ? <CarouselDots /> : null}
    </Carousel>
  );
}

const status = () => document.querySelector("[data-slot=carousel-status]");

describe("Carousel", () => {
  it("is a named carousel of numbered slides that the buttons move through", async () => {
    const user = userEvent.setup();
    render(<Slides />);
    const region = screen.getByRole("region", { name: "Crafts" });
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(region).toHaveAttribute("data-slot", "carousel");
    expect(region).toHaveClass("relative", "mx-12");
    const second = screen.getByRole("group", { name: "2 of 3" });
    expect(second).toHaveAttribute("aria-roledescription", "slide");
    expect(second).toHaveTextContent("Mesob");

    const previous = screen.getByRole("button", { name: "Previous slide" });
    const next = screen.getByRole("button", { name: "Next slide" });
    await waitFor(() => expect(next).not.toHaveAttribute("aria-disabled"));
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(status()).toHaveAttribute("aria-live", "polite");
    expect(status()).toBeEmptyDOMElement();

    await user.click(next);
    expect(status()).toHaveTextContent("Slide 2 of 3");
    expect(previous).not.toHaveAttribute("aria-disabled");

    // At the end the button is dimmed but keeps keyboard focus.
    next.focus();
    await user.keyboard("{Enter}");
    expect(status()).toHaveTextContent("Slide 3 of 3");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(status()).toHaveTextContent("Slide 3 of 3");
  });

  it("moves with the arrow keys, Home and End, mirrored in a right-to-left scope", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Slides />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Next slide" })).not.toHaveAttribute(
        "aria-disabled",
      ),
    );
    screen.getByRole("button", { name: "Next slide" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(status()).toHaveTextContent("Slide 2 of 3");
    await user.keyboard("{End}");
    expect(status()).toHaveTextContent("Slide 3 of 3");
    await user.keyboard("{Home}");
    expect(status()).toHaveTextContent("Slide 1 of 3");
    unmount();

    render(
      <DirectionScope dir="rtl">
        <Slides
          labels={{
            next: "الشريحة التالية",
            announcement: (position, total) => `الشريحة ${position} من ${total}`,
          }}
        />
      </DirectionScope>,
    );
    const next = screen.getByRole("button", { name: "الشريحة التالية" });
    await waitFor(() => expect(next).not.toHaveAttribute("aria-disabled"));
    next.focus();
    await user.keyboard("{ArrowLeft}");
    expect(status()).toHaveTextContent("الشريحة 2 من 3");
    await user.keyboard("{ArrowRight}");
    expect(status()).toHaveTextContent("الشريحة 1 من 3");
  });

  it("marks the current dot and hands the Embla instance to setApi", async () => {
    const user = userEvent.setup();
    let api: CarouselApi;
    render(<Slides dots setApi={(instance) => (api = instance)} />);
    const dots = await screen.findByRole("group", { name: "Choose slide" });
    expect(dots).toHaveAttribute("data-slot", "carousel-dots");
    expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Go to slide 3" }));
    expect(screen.getByRole("button", { name: "Go to slide 3" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("button", { name: "Go to slide 1" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(api!.selectedScrollSnap()).toBe(2);
    expect(api!.scrollSnapList()).toHaveLength(3);
  });

  it("stacks slides vertically and moves them with the up and down arrows", async () => {
    const user = userEvent.setup();
    render(<Slides orientation="vertical" />);
    const region = screen.getByRole("region", { name: "Crafts" });
    expect(region).toHaveAttribute("data-orientation", "vertical");
    expect(document.querySelector("[data-slot=carousel-content]")).toHaveClass("flex-col");
    const next = screen.getByRole("button", { name: "Next slide" });
    await waitFor(() => expect(next).not.toHaveAttribute("aria-disabled"));
    next.focus();
    await user.keyboard("{ArrowDown}");
    expect(status()).toHaveTextContent("Slide 2 of 3");
    await user.keyboard("{ArrowRight}");
    expect(status()).toHaveTextContent("Slide 2 of 3");
    await user.keyboard("{ArrowUp}");
    expect(status()).toHaveTextContent("Slide 1 of 3");
  });
});
