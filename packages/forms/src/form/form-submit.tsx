"use client";

import { Button, type ButtonProps } from "@tibeb-ui/ui";
import { useFormState } from "react-hook-form";

export type FormSubmitProps = Omit<ButtonProps, "type" | "loading" | "asChild">;

/** The form's submit button. Shows a spinner and ignores repeat presses while submitting. */
export function FormSubmit(props: FormSubmitProps) {
  const { isSubmitting } = useFormState();
  return <Button data-slot="form-submit" type="submit" loading={isSubmitting} {...props} />;
}
