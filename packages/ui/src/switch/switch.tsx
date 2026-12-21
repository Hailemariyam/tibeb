"use client";

import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { useFieldControlProps } from "../field/field.js";

const sizes = {
  sm: {
    root: "h-4 w-7",
    thumb: "size-3 data-[state=checked]:translate-x-3 rtl:data-[state=checked]:-translate-x-3",
  },
  md: {
    root: "h-5 w-9",
    thumb: "size-4 data-[state=checked]:translate-x-4 rtl:data-[state=checked]:-translate-x-4",
  },
} as const;

export interface SwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  size?: keyof typeof sizes;
  /** Mark the setting as invalid: sets `aria-invalid` and a destructive outline. */
  invalid?: boolean;
}

/**
 * An on/off setting that takes effect immediately. For a choice that is submitted with a
 * form, a `Checkbox` is usually clearer.
 */
export function Switch({
  className,
  size = "md",
  invalid,
  "aria-invalid": ariaInvalid,
  onCheckedChange,
  ...props
}: SwitchProps) {
  const classes = sizes[size];
  const { play } = useSound();
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      aria-invalid={ownInvalid}
      className={cn(
        "peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-input",
        // Grow the pointer target to 24px tall without changing the visual size (WCAG 2.5.8).
        "after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']",
        "transition-colors duration-150 motion-reduce:transition-none",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-[state=checked]:bg-primary",
        // outline-solid is needed: outline-none above sets the outline style to none.
        "aria-invalid:outline-2 aria-invalid:outline-solid aria-invalid:outline-offset-2 aria-invalid:outline-destructive",
        // Forced colors paint both track and thumb in Canvas; draw the track's edge.
        "forced-colors:border-[CanvasText]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        classes.root,
        className,
      )}
      {...props}
      {...fieldProps}
      onCheckedChange={(checked) => {
        play(checked ? "toggleOn" : "toggleOff");
        onCheckedChange?.(checked);
      }}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full bg-background shadow-sm ring-0",
          "transition-transform duration-150 motion-reduce:transition-none",
          "data-[state=checked]:bg-primary-foreground forced-colors:bg-[CanvasText]",
          classes.thumb,
        )}
      />
    </SwitchPrimitive.Root>
  );
}
