"use client";

import { cn } from "@tibeb-ui/utils";
import { Slider as SliderPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { useField } from "../field/field.js";

export interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /**
   * Accessible names for each thumb, in order, for range sliders. A single-thumb slider can use
   * `aria-label` or `aria-labelledby` instead; they are applied to the thumb.
   */
  thumbLabels?: string[];
}

/**
 * Selects a number, or a range with two thumbs, by dragging or with the arrow, Page Up/Down,
 * Home and End keys. Values are arrays: `defaultValue={[40]}` or `defaultValue={[20, 80]}`.
 */
export function Slider({
  className,
  value,
  defaultValue,
  min = 0,
  max = 100,
  thumbLabels,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps) {
  const thumbCount = (value ?? defaultValue ?? [min]).length;
  const field = useField();
  const labelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : field?.labelId);
  const describedBy = field?.hasDescription ? field.descriptionId : undefined;

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      disabled={props.disabled ?? field?.disabled}
      className={cn(
        "relative flex w-full touch-none items-center select-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbCount }, (_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={thumbLabels?.[index] ?? ariaLabel}
          aria-labelledby={thumbLabels?.[index] ? undefined : labelledBy}
          aria-describedby={describedBy}
          className={cn(
            "relative block size-4 shrink-0 rounded-full border-2 border-primary bg-background shadow-sm",
            "after:absolute after:-inset-1.5 after:content-['']",
            "transition-[outline-color] duration-150 motion-reduce:transition-none",
            "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            "data-disabled:pointer-events-none",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
