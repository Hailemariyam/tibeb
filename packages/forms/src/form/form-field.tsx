"use client";

import { Field, FieldDescription, FieldError, FieldLabel } from "@tibeb-ui/ui";
import type { ReactNode } from "react";
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { getFieldControlId, useFormIdPrefix } from "./form-context.js";

export interface FormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> extends ControllerProps<TFieldValues, TName, TTransformedValues> {
  label?: ReactNode;
  /** Hint shown below the control and read with it. */
  description?: ReactNode;
  /** Shows the required marker and sets `required` on the control. Validation stays in the schema. */
  required?: boolean;
  /** `horizontal` puts the control before the label, for checkboxes and switches. */
  orientation?: "vertical" | "horizontal";
  className?: string;
}

/**
 * One form field: label, control, description and error message, connected for assistive
 * technology. `render` receives React Hook Form's `field`; spread it onto a TIBEB control, which
 * picks up its id, description and error automatically. Wrap other controls in `FieldControl`.
 *
 * @example
 * <FormField
 *   control={form.control}
 *   name="tin"
 *   label="TIN"
 *   description="10 digits, from your registration certificate."
 *   render={({ field }) => <Input inputMode="numeric" {...field} />}
 * />
 */
export function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>({
  label,
  description,
  required,
  orientation = "vertical",
  className,
  render,
  ...controllerProps
}: FormFieldProps<TFieldValues, TName, TTransformedValues>) {
  const prefix = useFormIdPrefix();
  return (
    <Controller
      {...controllerProps}
      render={(renderProps) => {
        const { field, fieldState } = renderProps;
        const control = render(renderProps);
        const labelNode = label ? <FieldLabel>{label}</FieldLabel> : null;
        return (
          <Field
            data-slot="form-field"
            data-name={field.name}
            controlId={prefix ? getFieldControlId(prefix, field.name) : undefined}
            error={fieldState.error?.message}
            invalid={fieldState.invalid}
            required={required}
            disabled={field.disabled}
            orientation={orientation}
            className={className}
          >
            {orientation === "horizontal" ? control : labelNode}
            {orientation === "horizontal" ? labelNode : control}
            {description ? <FieldDescription>{description}</FieldDescription> : null}
            <FieldError />
          </Field>
        );
      }}
    />
  );
}
