"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import { cn } from "@tibeb-ui/utils";
import { useId, type ComponentProps, type ReactNode } from "react";
import { useField, useFieldControlProps } from "../field/field.js";

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  /** What the option shows: a word, an abbreviation or an icon. */
  label: ReactNode;
  /** The accessible name when `label` is an icon or an abbreviation ("7D" → "Last 7 days"). */
  ariaLabel?: string;
  disabled?: boolean;
}

const sizes = {
  sm: { root: "h-control-sm", item: "px-2.5 text-xs" },
  md: { root: "h-control-md", item: "px-3 text-sm" },
} as const;

export interface SegmentedControlProps<T extends string = string> extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue" | "children"
> {
  options: ReadonlyArray<SegmentedControlOption<T>>;
  /** The chosen option. Leave it out (and use `defaultValue`) to let the control keep it. */
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Matches the height of `sm` and `md` buttons and inputs. Defaults to "md". */
  size?: keyof typeof sizes;
  /** Stretch to the container's width, with equal options. */
  fullWidth?: boolean;
  disabled?: boolean;
  /** Submits the chosen value with a native form under this name. */
  name?: string;
}

/**
 * A row of mutually exclusive options shown side by side, such as a period ("7D", "30D") or a
 * theme mode. It is a group of native radio buttons: Tab moves into it and arrow keys change
 * the choice, so it suits choices that apply at once. Name it with `aria-label`,
 * `aria-labelledby` or a surrounding `Field`.
 *
 * @example
 * <SegmentedControl
 *   aria-label="Period"
 *   value={period}
 *   onValueChange={setPeriod}
 *   options={[
 *     { value: "7", label: "7D", ariaLabel: "Last 7 days" },
 *     { value: "30", label: "30D", ariaLabel: "Last 30 days" },
 *   ]}
 * />
 */
export function SegmentedControl<T extends string = string>({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  size = "md",
  fullWidth = false,
  disabled = false,
  name,
  className,
  ...props
}: SegmentedControlProps<T>) {
  const { play } = useSound();
  const field = useField();
  const fieldProps = useFieldControlProps({ ...props, disabled });
  const generatedName = useId();
  const [value, setValue] = useControllableState<T | undefined>({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  });
  // A label cannot point at a group with htmlFor, so a Field's label names it by id instead.
  const labelledBy =
    field && !props["aria-label"] && !props["aria-labelledby"] ? field.labelId : undefined;
  const groupDisabled = disabled || fieldProps.disabled === true;
  const classes = sizes[size];

  return (
    <div
      role="radiogroup"
      data-slot="segmented-control"
      aria-labelledby={labelledBy}
      aria-disabled={groupDisabled || undefined}
      className={cn(
        "items-stretch gap-0.5 rounded-lg border bg-muted p-0.5",
        // Hug the options, also as a grid item (a Field), unless asked to stretch.
        fullWidth ? "flex w-full" : "inline-flex max-w-full justify-self-start",
        classes.root,
        className,
      )}
      {...props}
      {...(fieldProps["aria-describedby"]
        ? { "aria-describedby": fieldProps["aria-describedby"] }
        : {})}
    >
      {options.map((option) => {
        const checked = option.value === value;
        const optionDisabled = groupDisabled || option.disabled === true;
        return (
          <label
            key={option.value}
            data-slot="segmented-control-option"
            data-state={checked ? "checked" : "unchecked"}
            className={cn(
              "relative inline-flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap select-none",
              "transition-[color,background-color,box-shadow] duration-150 motion-reduce:transition-none",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ring",
              "[&_svg]:size-4 [&_svg]:shrink-0",
              fullWidth && "flex-1",
              classes.item,
              checked
                ? "bg-surface text-foreground shadow-xs ring-1 ring-border forced-colors:outline-2 forced-colors:outline-offset-[-2px] forced-colors:outline-[Highlight]"
                : "text-muted-foreground hover:text-foreground",
              optionDisabled && "cursor-not-allowed opacity-50 hover:text-muted-foreground",
            )}
          >
            <input
              type="radio"
              name={name ?? generatedName}
              value={option.value}
              checked={checked}
              disabled={optionDisabled}
              onChange={() => {
                play("select");
                setValue(option.value);
              }}
              className="sr-only"
              {...(option.ariaLabel ? { "aria-label": option.ariaLabel } : {})}
            />
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
