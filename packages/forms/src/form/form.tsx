"use client";

import {
  FormProvider,
  type FieldValues,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";
import { useSound } from "@tibeb-ui/sound";
import { useId, type ComponentProps, type FormEvent } from "react";
import { FormIdContext } from "./form-context.js";

/** Error set on `root.submit` when `onSubmit` throws. Read it with `FormErrorSummary`. */
export const SUBMIT_ERROR_KEY = "root.submit";

export interface FormProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues,
> extends Omit<ComponentProps<"form">, "onSubmit" | "onInvalid"> {
  /** The object returned by `useZodForm` or `useForm`. */
  form: UseFormReturn<TFieldValues, TContext, TTransformedValues>;
  /**
   * Called with the parsed values once every field is valid. If it throws or rejects, the
   * message is stored as the `root.submit` error and shown by `FormErrorSummary`.
   */
  onSubmit: SubmitHandler<TTransformedValues>;
  onInvalid?: SubmitErrorHandler<TFieldValues>;
  /** Message used when `onSubmit` fails without an Error message. */
  submitErrorFallback?: string;
}

const DEFAULT_SUBMIT_ERROR = "Something went wrong. Try again.";

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Builds the submit handler shared by Form and MultiStepForm. `onFailure` runs when validation
 * fails or `onSubmit` throws, e.g. to play the error sound.
 */
export function createSubmitHandler<TFieldValues extends FieldValues, TContext, TTransformed>(
  form: UseFormReturn<TFieldValues, TContext, TTransformed>,
  onSubmit: SubmitHandler<TTransformed>,
  onInvalid: SubmitErrorHandler<TFieldValues> | undefined,
  submitErrorFallback = DEFAULT_SUBMIT_ERROR,
  onFailure?: () => void,
) {
  const handleInvalid: SubmitErrorHandler<TFieldValues> = (errors, event) => {
    onFailure?.();
    return onInvalid?.(errors, event);
  };
  return async (event?: FormEvent<HTMLFormElement>) => {
    try {
      await form.handleSubmit(onSubmit, handleInvalid)(event);
    } catch (error: unknown) {
      onFailure?.();
      form.setError(SUBMIT_ERROR_KEY, {
        type: "submit",
        message: getErrorMessage(error, submitErrorFallback),
      });
    }
  };
}

/**
 * A form wired to React Hook Form. Browser validation bubbles are turned off (`noValidate`) so
 * errors appear in TIBEB's accessible field messages instead; the first invalid field is focused
 * on submit. Inside a SoundProvider, a failed submit plays the error sound.
 *
 * @example
 * const form = useZodForm(schema, { defaultValues });
 * <Form form={form} onSubmit={save}>
 *   <FormField control={form.control} name="email" label="Work email" render={({ field }) => <Input {...field} />} />
 *   <FormSubmit>Save</FormSubmit>
 * </Form>
 */
export function Form<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  form,
  onSubmit,
  onInvalid,
  submitErrorFallback,
  id,
  children,
  ...props
}: FormProps<TFieldValues, TContext, TTransformedValues>) {
  const generated = useId();
  const { play } = useSound();
  const handleSubmit = createSubmitHandler(form, onSubmit, onInvalid, submitErrorFallback, () =>
    play("error"),
  );
  return (
    <FormProvider {...form}>
      <FormIdContext value={id ?? generated}>
        <form
          data-slot="form"
          id={id}
          noValidate
          onSubmit={(event) => void handleSubmit(event)}
          {...props}
        >
          {children}
        </form>
      </FormIdContext>
    </FormProvider>
  );
}
