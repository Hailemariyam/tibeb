"use client";

import type { ControlSize } from "@tibeb-ui/core";
import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import type { ChangeEvent, ComponentProps } from "react";
import { useFieldControlProps } from "../field/field.js";
import { controlSizes, controlSurface } from "../internal/control.js";

export const nativeSelectVariants = cva(
  [
    ...controlSurface,
    "peer block cursor-pointer appearance-none truncate disabled:cursor-not-allowed",
    // While a placeholder option (value "") is chosen, the text is muted like a placeholder.
    "has-[option[value='']:checked]:text-muted-foreground",
    // The open list is drawn by the browser. Solid colors keep options readable in dark mode
    // and with glass themes, where the surface is translucent.
    "[&_optgroup]:bg-background [&_optgroup]:text-foreground [&_option]:bg-background [&_option]:text-foreground",
  ],
  {
    variants: {
      size: {
        sm: [controlSizes.sm, "pe-8"],
        md: [controlSizes.md, "pe-9"],
        lg: [controlSizes.lg, "pe-10"],
      },
    },
    defaultVariants: { size: "md" },
  },
);

const iconPosition = { sm: "end-2.5", md: "end-3", lg: "end-3.5" } as const;

export interface NativeSelectProps extends Omit<ComponentProps<"select">, "size"> {
  /** Control height and text size, matching `Input` and `Button`. Defaults to "md". */
  size?: ControlSize;
  /** The native `size` attribute (rows shown in a list box). Rarely needed. */
  htmlSize?: number;
  /** Mark the value as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
  /** Classes for the `<select>` itself. `className` goes on the wrapper, so it sets the width. */
  selectClassName?: string;
}

/**
 * A styled native `<select>`: the browser's own picker, with TIBEB's field look and a chevron.
 * Choose it over `Select` for long lists, forms that must work before JavaScript loads, and
 * phones, where it opens the platform's wheel or sheet. Keyboard and screen-reader behaviour
 * are the browser's: type to jump, arrow keys to move, the options read as a list. Label it
 * with a `Field`, `<Label htmlFor>` or `aria-label`.
 *
 * `className` sizes the wrapper (and so the whole control); `selectClassName` styles the
 * `<select>`.
 *
 * @example
 * <Field>
 *   <FieldLabel>Region</FieldLabel>
 *   <NativeSelect name="region" defaultValue="">
 *     <NativeSelectOption value="" disabled>Choose a region</NativeSelectOption>
 *     <NativeSelectOption value="addis-ababa">Addis Ababa</NativeSelectOption>
 *     <NativeSelectOption value="sidama">Sidama</NativeSelectOption>
 *   </NativeSelect>
 * </Field>
 */
export function NativeSelect({
  className,
  selectClassName,
  size = "md",
  htmlSize,
  invalid,
  "aria-invalid": ariaInvalid,
  onChange,
  ...props
}: NativeSelectProps) {
  const { play } = useSound();
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    play("select");
    onChange?.(event);
  };

  return (
    <div data-slot="native-select-wrapper" className={cn("relative w-full min-w-0", className)}>
      <select
        data-slot="native-select"
        data-size={size}
        size={htmlSize}
        aria-invalid={ownInvalid}
        className={cn(nativeSelectVariants({ size }), selectClassName)}
        onChange={handleChange}
        {...props}
        {...fieldProps}
      />
      <ChevronDown
        aria-hidden="true"
        data-slot="native-select-icon"
        className={cn(
          "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground peer-disabled:opacity-50",
          iconPosition[size],
        )}
      />
    </div>
  );
}

/**
 * One choice in a `NativeSelect`. A first option with `value=""` and `disabled` works as a
 * placeholder ("Choose a region") and shows muted while chosen.
 *
 * @example
 * <NativeSelectOption value="hawassa">Hawassa</NativeSelectOption>
 */
export function NativeSelectOption(props: ComponentProps<"option">) {
  return <option data-slot="native-select-option" {...props} />;
}

/**
 * A labelled group of options. Screen readers announce the group's `label` with its options.
 *
 * @example
 * <NativeSelectOptGroup label="Chartered cities">
 *   <NativeSelectOption value="addis-ababa">Addis Ababa</NativeSelectOption>
 * </NativeSelectOptGroup>
 */
export function NativeSelectOptGroup(props: ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" {...props} />;
}
