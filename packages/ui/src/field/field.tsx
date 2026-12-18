"use client";

import { cn } from "@tibeb-ui/utils";
import { Slot } from "radix-ui";
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Label, type LabelProps } from "../label/label.js";

interface FieldContextValue {
  controlId: string;
  labelId: string;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  error: ReactNode;
  hasDescription: boolean;
  registerDescription: () => () => void;
}

const FieldContext = createContext<FieldContextValue | null>(null);

/** The surrounding `Field`, or null outside one. */
export function useField(): FieldContextValue | null {
  return use(FieldContext);
}

export interface FieldProps extends ComponentProps<"div"> {
  /** Id for the control. Generated when omitted. */
  controlId?: string;
  /** Marks the control invalid and shows `error`. Defaults to true when `error` is set. */
  invalid?: boolean;
  /** Error message, shown by `FieldError` and announced with the control. */
  error?: ReactNode;
  /** Sets `required` on the control and shows the label's required marker. */
  required?: boolean;
  /** Disables the control and dims the label. */
  disabled?: boolean;
  /** `vertical` stacks label, control and messages; `horizontal` puts the control first, for checkboxes and switches. */
  orientation?: "vertical" | "horizontal";
}

/**
 * Connects a label, a control, a description and an error message. TIBEB controls inside a
 * Field pick up their id, `aria-describedby`, `aria-invalid`, `required` and `disabled`
 * automatically, so the accessible wiring cannot be forgotten.
 *
 * @example
 * <Field error={errors.email}>
 *   <FieldLabel>Work email</FieldLabel>
 *   <Input type="email" />
 *   <FieldDescription>We send invoices here.</FieldDescription>
 *   <FieldError />
 * </Field>
 */
export function Field({
  controlId,
  invalid,
  error,
  required = false,
  disabled = false,
  orientation = "vertical",
  className,
  ...props
}: FieldProps) {
  const generated = useId();
  const id = controlId ?? `${generated}-control`;
  const [descriptions, setDescriptions] = useState(0);
  const isInvalid = invalid ?? hasContent(error);

  const value = useMemo<FieldContextValue>(
    () => ({
      controlId: id,
      labelId: `${generated}-label`,
      descriptionId: `${generated}-description`,
      errorId: `${generated}-error`,
      invalid: isInvalid,
      required,
      disabled,
      error,
      hasDescription: descriptions > 0,
      registerDescription: () => {
        setDescriptions((count) => count + 1);
        return () => setDescriptions((count) => count - 1);
      },
    }),
    [id, generated, isInvalid, required, disabled, error, descriptions],
  );

  return (
    <FieldContext value={value}>
      <div
        data-slot="field"
        data-orientation={orientation}
        data-invalid={isInvalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          orientation === "horizontal"
            ? "grid grid-cols-[auto_1fr] content-start items-start gap-x-3 gap-y-1 *:not-first:col-start-2"
            : "grid content-start gap-2",
          className,
        )}
        {...props}
      />
    </FieldContext>
  );
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}

/** The field's label. Points at the control and shows the required marker. */
export function FieldLabel({ className, ...props }: LabelProps) {
  const field = useField();
  return (
    <Label
      data-slot="field-label"
      id={field?.labelId}
      htmlFor={field?.controlId}
      required={field?.required}
      className={cn(field?.disabled && "cursor-not-allowed opacity-50", className)}
      {...props}
    />
  );
}

/** Hint text, read after the label when the control is focused. */
export function FieldDescription({ className, ...props }: ComponentProps<"p">) {
  const field = useField();
  const register = field?.registerDescription;
  useLayoutEffect(() => register?.(), [register]);
  return (
    <p
      data-slot="field-description"
      id={field?.descriptionId}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

/**
 * The error message. Shows `children`, or the Field's `error`, and renders nothing when there
 * is none. Say how to fix the problem: "Enter an email like name@company.et".
 */
export function FieldError({ className, children, ...props }: ComponentProps<"p">) {
  const field = useField();
  const content = children ?? field?.error;
  if (!hasContent(content) || (field && !field.invalid)) return null;
  return (
    <p
      data-slot="field-error"
      id={field?.errorId}
      className={cn("text-sm font-medium text-destructive", className)}
      {...props}
    >
      {content}
    </p>
  );
}

/**
 * Applies the field wiring to a custom control: `<FieldControl><MyPicker /></FieldControl>`.
 * TIBEB controls do this themselves.
 */
export function FieldControl(props: ComponentProps<typeof Slot.Root>) {
  const fieldProps = useFieldControlProps(props);
  return <Slot.Root data-slot="field-control" {...props} {...fieldProps} />;
}

export interface FieldControlOptions {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: ComponentProps<"input">["aria-invalid"];
  "aria-labelledby"?: string;
}

export interface FieldControlProps {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

/**
 * The props a control needs to join the surrounding Field. Explicit props win, so a control can
 * still be wired by hand. Returns only the props that apply, to spread after the control's own.
 */
export function useFieldControlProps(own: FieldControlOptions): FieldControlProps {
  const field = useField();
  if (!field) return {};
  const result: FieldControlProps = { id: own.id ?? field.controlId };
  if (own.disabled === undefined && field.disabled) result.disabled = true;
  if (own.required === undefined && field.required) result.required = true;
  const describedBy = [
    own["aria-describedby"],
    field.hasDescription ? field.descriptionId : undefined,
    field.invalid && hasContent(field.error) ? field.errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  if (describedBy) result["aria-describedby"] = describedBy;
  if (own["aria-invalid"] === undefined && field.invalid) result["aria-invalid"] = true;
  return result;
}
