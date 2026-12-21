"use client";

import { useSound } from "@tibeb-ui/sound";
import { Dialog, DialogContent, DialogTitle, IconButton } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

export interface GalleryImage {
  /** The full-size image shown in the lightbox. */
  src: string;
  /** Required. Describe what the image shows, as you would to someone on the phone. */
  alt: string;
  /** A smaller file for the grid. Defaults to `src`. */
  thumbnailSrc?: string;
  /** Responsive sources for the full-size image. */
  srcSet?: string;
  sizes?: string;
  /** Shown under the image in the lightbox, and under the thumbnail with `showCaptions`. */
  caption?: ReactNode;
  /** Intrinsic size, so the browser reserves space before the image loads. */
  width?: number;
  height?: number;
  /** A stable key. Defaults to `src`. */
  id?: string;
}

export interface ImageGalleryLabels {
  previous: string;
  next: string;
  close: string;
  /** The visible counter: "3 of 12". */
  counter: (position: number, total: number) => string;
  /** Announced when the image changes: "Image 3 of 12: Coffee ceremony". */
  announcement: (position: number, total: number, alt: string) => string;
  /** Names the strip of thumbnails in the lightbox. */
  thumbnails: string;
}

const defaultLabels: ImageGalleryLabels = {
  previous: "Previous image",
  next: "Next image",
  close: "Close",
  counter: (position, total) => `${position} of ${total}`,
  announcement: (position, total, alt) => `Image ${position} of ${total}: ${alt}`,
  thumbnails: "All images",
};

export interface ImageGalleryProps {
  images: GalleryImage[];
  /** Names the gallery, and titles the lightbox: "Product photos". */
  "aria-label": string;
  /** Width and height of the thumbnails. Defaults to "4 / 3". */
  aspectRatio?: string;
  /** Smallest thumbnail width; the grid fits as many columns as it can. Defaults to "10rem". */
  minThumbnailWidth?: string;
  /** Show captions under the thumbnails. */
  showCaptions?: boolean;
  /** Show the thumbnail strip in the lightbox. Defaults to true. */
  showThumbnailStrip?: boolean;
  /** Called with the index of the image shown in the lightbox, or null when it closes. */
  onIndexChange?: (index: number | null) => void;
  labels?: Partial<ImageGalleryLabels>;
  className?: string;
}

const SWIPE_DISTANCE = 48;

/**
 * A grid of thumbnails that opens a lightbox: the image at full size with its caption, a
 * counter, previous and next buttons, and a strip of thumbnails. In the lightbox the arrow keys
 * move between images, Home and End jump to the ends, a swipe moves on touch screens, and
 * Escape returns to the thumbnail of the image last shown. Thumbnails load lazily.
 *
 * Every image needs `alt` text: it names the thumbnail button and is announced as the
 * lightbox moves.
 *
 * @example
 * <ImageGallery aria-label="Product photos" images={photos} />
 */
export function ImageGallery({
  images,
  "aria-label": ariaLabel,
  aspectRatio = "4 / 3",
  minThumbnailWidth = "10rem",
  showCaptions = false,
  showThumbnailStrip = true,
  onIndexChange,
  labels: labelsProp,
  className,
}: ImageGalleryProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [index, setIndex] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const thumbnails = useRef(new Map<number, HTMLButtonElement>());
  const strip = useRef(new Map<number, HTMLButtonElement>());
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const lastIndex = useRef<number | null>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();
  const { play } = useSound();
  const total = images.length;
  const current = index === null ? undefined : images[index];

  const show = (next: number | null, announce = true) => {
    if (next !== null) lastIndex.current = next;
    setIndex(next);
    onIndexChange?.(next);
    const image = next === null ? undefined : images[next];
    setAnnouncement(
      image && next !== null && announce ? labels.announcement(next + 1, total, image.alt) : "",
    );
  };

  const go = (next: number) => {
    if (index === null || total === 0) return;
    const wrapped = (next + total) % total;
    if (wrapped === index) return;
    play("tap");
    show(wrapped);
  };

  // Fetch the neighbors so moving on is instant.
  useEffect(() => {
    if (index === null || total < 2) return;
    for (const offset of [1, -1]) {
      const neighbor = images[(index + offset + total) % total];
      if (neighbor) {
        const preload = new Image();
        if (neighbor.srcSet) preload.srcset = neighbor.srcSet;
        preload.src = neighbor.src;
      }
    }
  }, [index, images, total]);

  // Keep the active thumbnail of the strip in view.
  useEffect(() => {
    if (index === null) return;
    strip.current.get(index)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [index]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (index === null) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === forward) go(index + 1);
    else if (event.key === backward) go(index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(total - 1);
    else return;
    event.preventDefault();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    swipe.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || index === null) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    // Swiping toward the start reveals the next image.
    go(index + (dx < 0 !== rtl ? 1 : -1));
  };

  const gridStyle = { "--gallery-min": minThumbnailWidth } as CSSProperties;

  return (
    <div data-slot="image-gallery" className={cn("w-full", className)}>
      <ul
        aria-label={ariaLabel}
        className="grid grid-cols-[repeat(auto-fill,minmax(min(var(--gallery-min),100%),1fr))] gap-3"
        style={gridStyle}
      >
        {images.map((image, position) => (
          <li key={image.id ?? image.src} className="grid content-start gap-1.5">
            <button
              ref={(element) => {
                if (element) thumbnails.current.set(position, element);
                else thumbnails.current.delete(position);
              }}
              type="button"
              aria-haspopup="dialog"
              className={cn(
                "group relative block w-full overflow-hidden rounded-md border bg-muted",
                "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              )}
              style={{ aspectRatio }}
              onClick={() => show(position, false)}
            >
              <img
                src={image.thumbnailSrc ?? image.src}
                alt={image.alt}
                loading="lazy"
                decoding="async"
                width={image.width}
                height={image.height}
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
            {showCaptions && image.caption ? (
              <p className="text-sm text-muted-foreground">{image.caption}</p>
            ) : null}
          </li>
        ))}
      </ul>

      <Dialog
        open={index !== null}
        onOpenChange={(open) => {
          if (!open) show(null);
        }}
      >
        <DialogContent
          size="xl"
          closeLabel={labels.close}
          aria-describedby={descriptionId}
          className="gap-0 overflow-hidden p-0"
          onKeyDown={handleKeyDown}
          onOpenAutoFocus={(event) => {
            // Start on Next, so Enter or Space moves through the images.
            if (nextButton.current) {
              event.preventDefault();
              nextButton.current.focus();
            }
          }}
          onCloseAutoFocus={(event) => {
            // Return to the thumbnail of the image last shown, not the one first opened.
            const last = thumbnails.current.get(lastIndex.current ?? -1);
            if (last) {
              event.preventDefault();
              last.focus();
            }
          }}
        >
          <div className="flex items-baseline gap-3 border-b px-4 py-3 pe-14">
            <DialogTitle className="truncate text-base">{ariaLabel}</DialogTitle>
            {index !== null ? (
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {labels.counter(index + 1, total)}
              </span>
            ) : null}
          </div>
          {current && index !== null ? (
            <figure className="m-0 grid">
              <div
                className="relative grid min-h-48 touch-pan-y place-items-center bg-muted"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => {
                  swipe.current = null;
                }}
              >
                <img
                  key={index}
                  src={current.src}
                  srcSet={current.srcSet}
                  sizes={current.sizes}
                  alt={current.alt}
                  width={current.width}
                  height={current.height}
                  decoding="async"
                  draggable={false}
                  className="max-h-[min(70vh,48rem)] w-auto max-w-full object-contain select-none motion-safe:animate-fade-in"
                />
                {total > 1 ? (
                  <>
                    <IconButton
                      label={labels.previous}
                      variant="outline"
                      className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full shadow-md"
                      onClick={() => go(index - 1)}
                    >
                      <ChevronLeft className="rtl:rotate-180" />
                    </IconButton>
                    <IconButton
                      ref={nextButton}
                      label={labels.next}
                      variant="outline"
                      className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full shadow-md"
                      onClick={() => go(index + 1)}
                    >
                      <ChevronRight className="rtl:rotate-180" />
                    </IconButton>
                  </>
                ) : null}
              </div>
              {current.caption ? (
                <figcaption className="px-4 pt-3 text-sm text-foreground">
                  {current.caption}
                </figcaption>
              ) : null}
            </figure>
          ) : null}
          {showThumbnailStrip && total > 1 && index !== null ? (
            <ul aria-label={labels.thumbnails} className="flex gap-2 overflow-x-auto p-3">
              {images.map((image, position) => (
                <li key={image.id ?? image.src} className="shrink-0">
                  <button
                    ref={(element) => {
                      if (element) strip.current.set(position, element);
                      else strip.current.delete(position);
                    }}
                    type="button"
                    aria-current={position === index ? "true" : undefined}
                    className={cn(
                      "block h-14 overflow-hidden rounded-sm border-2 border-transparent opacity-70 transition-opacity hover:opacity-100 motion-reduce:transition-none",
                      "aria-[current=true]:border-primary aria-[current=true]:opacity-100",
                      "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
                    )}
                    style={{ aspectRatio }}
                    onClick={() => go(position)}
                  >
                    <img
                      src={image.thumbnailSrc ?? image.src}
                      alt={image.alt}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="h-3" />
          )}
          {/* Read when the lightbox opens; later changes are announced by the status below. */}
          <span id={descriptionId} className="sr-only">
            {current && index !== null ? labels.announcement(index + 1, total, current.alt) : ""}
          </span>
          <span role="status" className="sr-only">
            {announcement}
          </span>
        </DialogContent>
      </Dialog>
    </div>
  );
}
