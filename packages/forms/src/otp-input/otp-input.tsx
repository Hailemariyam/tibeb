"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useFieldControlProps } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import {
  OTPInput as OTPInputPrimitive,
  REGEXP_ONLY_DIGITS,
  type OTPInputProps as PrimitiveProps,
} from "input-otp";
import { Fragment } from "react";

export { REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";

const slotVariants = cva(
  [
    "relative flex items-center justify-center border-y border-e border-input bg-surface font-medium text-surface-foreground tabular-nums shadow-xs",
    "first:rounded-s-lg first:border-s last:rounded-e-lg",
    "transition-[border-color,outline-color,box-shadow] duration-150 motion-reduce:transition-none",
  ],
  {
    variants: {
      size: {
        md: "size-control-md text-base",
        lg: "size-control-lg text-lg",
      },
      // Like a focused Input: the ring color on the edge and a soft halo. The outline also
      // draws the edge that the neighbouring box owns, and survives forced-colors mode.
      active: {
        true: "z-10 outline-1 outline-solid -outline-offset-1 outline-ring ring-3 ring-ring/20",
      },
      invalid: { true: "border-destructive" },
    },
    compoundVariants: [
      {
        active: true,
        invalid: true,
        className: "outline-destructive ring-destructive/20",
      },
    ],
    defaultVariants: { size: "md" },
  },
);

export interface OTPInputProps extends Omit<
  PrimitiveProps,
  "value" | "defaultValue" | "onChange" | "maxLength" | "render" | "children" | "size"
> {
  /** Number of characters. Defaults to 6. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once every slot is filled, e.g. to submit the code. */
  onComplete?: (value: string) => void;
  /**
   * Slot counts per visual group, e.g. `[3, 3]` for "123 456". The groups are visual only; the
   * value is one string. Defaults to a single group.
   */
  groups?: number[];
  size?: "md" | "lg";
  /** Mark the value as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
}

/**
 * A one-time code field with one box per character, for sign-in and payment confirmation
 * codes. It is a single native input underneath, so typing, pasting, autofill from SMS
 * (`autocomplete="one-time-code"`) and screen readers all work as for any text field. Accepts
 * digits only unless you pass another `pattern`.
 *
 * @example
 * <Field>
 *   <FieldLabel>Verification code</FieldLabel>
 *   <OTPInput onComplete={verify} groups={[3, 3]} />
 * </Field>
 */
export function OTPInput({
  length = 6,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  groups,
  size,
  invalid,
  "aria-invalid": ariaInvalid,
  pattern = REGEXP_ONLY_DIGITS,
  className,
  containerClassName,
  ...props
}: OTPInputProps) {
  const [code, setCode] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const ownInvalid = invalid || ariaInvalid || undefined;
  const fieldProps = useFieldControlProps({ ...props, "aria-invalid": ownInvalid });
  const isInvalid =
    (ownInvalid !== undefined && ownInvalid !== "false") || fieldProps["aria-invalid"] === true;
  const layout = groups && groups.length > 0 ? groups : [length];

  return (
    <OTPInputPrimitive
      data-slot="otp-input"
      maxLength={length}
      value={code}
      onChange={setCode}
      onComplete={onComplete}
      pattern={pattern}
      inputMode={pattern === REGEXP_ONLY_DIGITS ? "numeric" : "text"}
      aria-invalid={ownInvalid}
      containerClassName={cn(
        // Codes are digit sequences, which read left to right in right-to-left languages too.
        "flex items-center gap-2 [direction:ltr] has-disabled:cursor-not-allowed has-disabled:opacity-50",
        containerClassName,
      )}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
      {...fieldProps}
      render={({ slots }) => {
        let offset = 0;
        return layout.map((count, groupIndex) => {
          const start = offset;
          offset += count;
          return (
            <Fragment key={groupIndex}>
              {groupIndex > 0 ? (
                <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-input" />
              ) : null}
              <div data-slot="otp-group" className="flex items-center">
                {slots.slice(start, start + count).map((slot, index) => (
                  <div
                    key={start + index}
                    data-slot="otp-slot"
                    data-active={slot.isActive || undefined}
                    // cn lets the invalid and active colors replace the base ones.
                    className={cn(
                      slotVariants({ size, active: slot.isActive, invalid: isInvalid }),
                    )}
                  >
                    {slot.char ?? (
                      <span className="text-muted-foreground">{slot.placeholderChar}</span>
                    )}
                    {slot.hasFakeCaret ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <span className="h-4 w-px animate-caret-blink bg-foreground motion-reduce:animate-none" />
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </Fragment>
          );
        });
      }}
    />
  );
}
