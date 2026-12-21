"use client";

import { usePrefersReducedMotion } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import { IconButton, useDirection, type IconButtonProps } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import {
  Children,
  createContext,
  isValidElement,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

/** The Embla instance, from `setApi` or `useCarousel()`. Undefined until the carousel mounts. */
export type CarouselApi = UseEmblaCarouselType[1];
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>;
/** Embla options, such as `loop`, `align`, `slidesToScroll` and `startIndex`. */
export type CarouselOptions = UseCarouselParameters[0];
/** Embla plugins, such as `embla-carousel-autoplay`. */
export type CarouselPlugin = UseCarouselParameters[1];
export type CarouselOrientation = "horizontal" | "vertical";

export interface CarouselLabels {
  previous: string;
  next: string;
  /** Names each slide: "2 of 5". */
  slide: (position: number, total: number) => string;
  /** Read out when the slide changes: "Slide 2 of 5". */
  announcement: (position: number, total: number) => string;
  /** Names the group of dots. */
  dots: string;
  /** Names one dot: "Go to slide 2". */
  goTo: (position: number, total: number) => string;
}

const defaultLabels: CarouselLabels = {
  previous: "Previous slide",
  next: "Next slide",
  slide: (position, total) => `${position} of ${total}`,
  announcement: (position, total) => `Slide ${position} of ${total}`,
  dots: "Choose slide",
  goTo: (position) => `Go to slide ${position}`,
};

interface CarouselContextValue {
  carouselRef: UseEmblaCarouselType[0];
  api: CarouselApi;
  orientation: CarouselOrientation;
  labels: CarouselLabels;
  /** The selected snap (page) and how many there are. */
  selectedIndex: number;
  snapCount: number;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
}

const CarouselContext = createContext<CarouselContextValue | null>(null);
const SlideContext = createContext<{ index: number; total: number } | null>(null);

/**
 * The state and actions of the nearest `Carousel`: the Embla `api`, the selected snap, whether
 * it can move, and `scrollPrev`, `scrollNext` and `scrollTo`. Use it to build your own controls.
 */
export function useCarousel(): CarouselContextValue {
  const context = use(CarouselContext);
  if (!context) throw new Error("useCarousel must be used inside a <Carousel>.");
  return context;
}

// Keys typed here belong to the control, not to the carousel.
const OWN_KEYS =
  "input, textarea, select, [contenteditable=''], [contenteditable='true'], [role=slider], [role=textbox], [role=combobox], [role=listbox], [role=radiogroup], [role=tablist], [role=menu], [role=grid]";

export interface CarouselProps extends ComponentProps<"div"> {
  /** Embla options: `loop`, `align`, `slidesToScroll`, `startIndex` and more. */
  opts?: CarouselOptions;
  /** Embla plugins, such as autoplay or wheel gestures. */
  plugins?: CarouselPlugin;
  /** Slides side by side ("horizontal", the default) or stacked ("vertical"). */
  orientation?: CarouselOrientation;
  /** Receives the Embla instance once it is ready, to read or drive the carousel. */
  setApi?: (api: CarouselApi) => void;
  /** Text for the buttons, slides and announcements, for translation. */
  labels?: Partial<CarouselLabels>;
}

/**
 * A row of slides that moves one at a time, by dragging or swiping, with the previous and next
 * buttons, with optional dots, or with the arrow keys while focus is inside it (Home and End
 * jump to the ends). Built on Embla Carousel: pass its options as `opts` and plugins as
 * `plugins`, and get the instance with `setApi`.
 *
 * It is a `region` with `aria-roledescription="carousel"`, so name it with `aria-label`. Each
 * `CarouselItem` is a group labelled "2 of 5", and a polite live region reads "Slide 2 of 5"
 * when the slide changes. In a right-to-left scope it scrolls from the right; with reduced
 * motion, buttons, dots and keys move without animation.
 *
 * @example
 * <Carousel aria-label="New arrivals">
 *   <CarouselContent>
 *     <CarouselItem>…</CarouselItem>
 *     <CarouselItem>…</CarouselItem>
 *   </CarouselContent>
 *   <CarouselPrevious />
 *   <CarouselNext />
 * </Carousel>
 */
export function Carousel({
  opts,
  plugins,
  orientation = "horizontal",
  setApi,
  labels: labelsProp,
  className,
  onKeyDown,
  children,
  ...props
}: CarouselProps) {
  const direction = useDirection();
  const reducedMotion = usePrefersReducedMotion();
  const { play } = useSound();
  const options = useMemo(
    () => ({
      direction,
      ...opts,
      axis: orientation === "horizontal" ? ("x" as const) : ("y" as const),
      // Embla treats a duration of 0 as a jump.
      ...(reducedMotion ? { duration: 0 } : {}),
    }),
    [direction, opts, orientation, reducedMotion],
  );
  const [carouselRef, api] = useEmblaCarousel(options, plugins);
  const labels = { ...defaultLabels, ...labelsProp };
  const [state, setState] = useState({
    selectedIndex: 0,
    snapCount: 0,
    canScrollPrev: false,
    canScrollNext: false,
  });
  const [announcement, setAnnouncement] = useState("");

  const announce = useEffectEvent((position: number, total: number) => {
    setAnnouncement(labels.announcement(position, total));
  });

  useEffect(() => {
    if (!api) return;
    setApi?.(api);
  }, [api, setApi]);

  useEffect(() => {
    if (!api) return;
    const sync = () =>
      setState({
        selectedIndex: api.selectedScrollSnap(),
        snapCount: api.scrollSnapList().length,
        canScrollPrev: api.canScrollPrev(),
        canScrollNext: api.canScrollNext(),
      });
    const onSelect = () => {
      sync();
      announce(api.selectedScrollSnap() + 1, api.scrollSnapList().length);
    };
    sync();
    api.on("reInit", sync).on("select", onSelect);
    return () => {
      api.off("reInit", sync).off("select", onSelect);
    };
  }, [api]);

  const scrollPrev = useCallback(() => api?.scrollPrev(), [api]);
  const scrollNext = useCallback(() => api?.scrollNext(), [api]);
  const scrollTo = useCallback((index: number) => api?.scrollTo(index), [api]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !api) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const control = event.target instanceof Element ? event.target.closest(OWN_KEYS) : null;
    if (control && event.currentTarget.contains(control)) return;
    const steps: Record<string, -1 | 1> =
      orientation === "vertical"
        ? { ArrowUp: -1, ArrowDown: 1 }
        : options.direction === "rtl"
          ? { ArrowRight: -1, ArrowLeft: 1 }
          : { ArrowLeft: -1, ArrowRight: 1 };
    const step = steps[event.key];
    const current = api.selectedScrollSnap();
    const last = api.scrollSnapList().length - 1;
    let move: (() => void) | null;
    if (step === -1) move = api.canScrollPrev() ? () => api.scrollPrev() : null;
    else if (step === 1) move = api.canScrollNext() ? () => api.scrollNext() : null;
    else if (event.key === "Home") move = current > 0 ? () => api.scrollTo(0) : null;
    else if (event.key === "End") move = current < last ? () => api.scrollTo(last) : null;
    else return;
    event.preventDefault();
    if (!move) return;
    move();
    play("tap");
  };

  return (
    <CarouselContext
      value={{
        carouselRef,
        api,
        orientation,
        labels,
        ...state,
        scrollPrev,
        scrollNext,
        scrollTo,
      }}
    >
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions -- arrow keys pressed on the buttons and slides inside bubble up to the region */}
      <div
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        data-orientation={orientation}
        className={cn("relative min-w-0", className)}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
        <div data-slot="carousel-status" aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </div>
      </div>
    </CarouselContext>
  );
}

export interface CarouselContentProps extends ComponentProps<"div"> {
  /** Classes for the clipping viewport around the row of slides. */
  viewportClassName?: string;
}

/**
 * The viewport and the row (or column) of slides. Put `CarouselItem`s in it; it numbers them
 * so each is labelled "2 of 5". The row has a negative margin that the items' padding cancels,
 * so change the gap with `-ms-*` here and `ps-*` on the items (`-mt-*` and `pt-*` vertically).
 *
 * @example
 * <CarouselContent className="-ms-2"><CarouselItem className="ps-2">…</CarouselItem></CarouselContent>
 */
export function CarouselContent({
  className,
  viewportClassName,
  children,
  ...props
}: CarouselContentProps) {
  const { carouselRef, orientation } = useCarousel();
  // Embla moves the elements in the row, so text between slides is left out.
  const slides = Children.toArray(children).filter(isValidElement);
  return (
    <div
      ref={carouselRef}
      data-slot="carousel-viewport"
      className={cn("overflow-hidden", viewportClassName)}
    >
      <div
        data-slot="carousel-content"
        className={cn("flex", orientation === "horizontal" ? "-ms-4" : "-mt-4 flex-col", className)}
        {...props}
      >
        {slides.map((slide, index) => (
          <SlideContext key={slide.key} value={{ index, total: slides.length }}>
            {slide}
          </SlideContext>
        ))}
      </div>
    </div>
  );
}

/**
 * One slide: a `group` labelled with its position, "2 of 5" (pass `aria-label` to name it
 * instead). It fills the viewport; set a `basis-*` class such as `basis-1/3` to show several.
 *
 * @example
 * <CarouselItem className="md:basis-1/2 lg:basis-1/3">…</CarouselItem>
 */
export function CarouselItem({ className, ...props }: ComponentProps<"div">) {
  const { orientation, labels } = useCarousel();
  const slide = use(SlideContext);
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={slide ? labels.slide(slide.index + 1, slide.total) : undefined}
      data-slot="carousel-item"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "ps-4" : "pt-4",
        className,
      )}
      {...props}
    />
  );
}

export interface CarouselButtonProps extends Omit<IconButtonProps, "label" | "children"> {
  /**
   * Where the button sits: beside the slides ("outside", the default; leave room with margin
   * or padding), over their edges ("inside"), or wherever you render it ("inline").
   */
  placement?: "outside" | "inside" | "inline";
  /** The accessible name. Defaults to the carousel's `labels.previous` or `labels.next`. */
  label?: string;
}

const placements = {
  outside: {
    horizontal: ["absolute inset-y-0 my-auto -start-12", "absolute inset-y-0 my-auto -end-12"],
    vertical: ["absolute inset-x-0 mx-auto -top-12", "absolute inset-x-0 mx-auto -bottom-12"],
  },
  inside: {
    horizontal: ["absolute inset-y-0 my-auto start-3", "absolute inset-y-0 my-auto end-3"],
    vertical: ["absolute inset-x-0 mx-auto top-3", "absolute inset-x-0 mx-auto bottom-3"],
  },
  inline: { horizontal: ["", ""], vertical: ["", ""] },
} as const;

function CarouselButton({
  step,
  placement = "outside",
  label,
  size = "sm",
  variant = "outline",
  className,
  onClick,
  ...props
}: CarouselButtonProps & { step: "previous" | "next" }) {
  const carousel = useCarousel();
  const { orientation } = carousel;
  const enabled = step === "previous" ? carousel.canScrollPrev : carousel.canScrollNext;
  const Icon =
    orientation === "vertical"
      ? step === "previous"
        ? ChevronUp
        : ChevronDown
      : step === "previous"
        ? ChevronLeft
        : ChevronRight;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    // At the ends the button stays focusable (aria-disabled), so a press must do nothing.
    if (!enabled) event.preventDefault();
    if (event.defaultPrevented) return;
    if (step === "previous") carousel.scrollPrev();
    else carousel.scrollNext();
  };

  return (
    <IconButton
      data-slot={`carousel-${step}`}
      label={label ?? carousel.labels[step]}
      size={size}
      variant={variant}
      aria-disabled={!enabled || undefined}
      data-disabled={enabled ? undefined : ""}
      className={cn(
        "rounded-full",
        placements[placement][orientation][step === "previous" ? 0 : 1],
        className,
      )}
      onClick={handleClick}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className={orientation === "horizontal" ? "rtl:rotate-180" : undefined}
      />
    </IconButton>
  );
}

/**
 * A round button that moves to the previous slide. It is dimmed and `aria-disabled` at the
 * start (unless the carousel loops), but keeps focus, so pressing it repeatedly with the
 * keyboard never drops focus. The chevron points the other way in right-to-left scopes.
 *
 * @example
 * <CarouselPrevious placement="inside" />
 */
export function CarouselPrevious(props: CarouselButtonProps) {
  return <CarouselButton step="previous" {...props} />;
}

/**
 * A round button that moves to the next slide; `aria-disabled` at the end unless the carousel
 * loops. See `CarouselPrevious`.
 *
 * @example
 * <CarouselNext placement="inside" />
 */
export function CarouselNext(props: CarouselButtonProps) {
  return <CarouselButton step="next" {...props} />;
}

/**
 * A row of dots, one per position the carousel can stop at. Each is a button named "Go to
 * slide 2"; the current one is marked with `aria-current` and drawn as a wider pill, so it does
 * not rely on color. Each dot has a 24px target around the small mark.
 *
 * @example
 * <CarouselDots className="mt-4" />
 */
export function CarouselDots({ className, ...props }: ComponentProps<"div">) {
  const { snapCount, selectedIndex, scrollTo, labels } = useCarousel();
  const { play } = useSound();
  if (snapCount < 2) return null;
  return (
    <div
      role="group"
      aria-label={labels.dots}
      data-slot="carousel-dots"
      className={cn("flex items-center justify-center", className)}
      {...props}
    >
      {Array.from({ length: snapCount }, (_, index) => (
        <button
          key={index}
          type="button"
          data-slot="carousel-dot"
          aria-label={labels.goTo(index + 1, snapCount)}
          aria-current={index === selectedIndex || undefined}
          onClick={() => {
            if (index === selectedIndex) return;
            play("select");
            scrollTo(index);
          }}
          className="group/dot flex size-6 items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full bg-input transition-[width,background-color] duration-200 motion-reduce:transition-none",
              "group-hover/dot:bg-muted-foreground",
              "group-aria-[current=true]/dot:w-4 group-aria-[current=true]/dot:bg-primary",
              "forced-colors:bg-[CanvasText] forced-colors:group-aria-[current=true]/dot:bg-[Highlight]",
            )}
          />
        </button>
      ))}
    </div>
  );
}
