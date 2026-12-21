"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldValues, type UseFormProps, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";

export type ZodFormSchema = z.ZodType<FieldValues, FieldValues>;

export type UseZodFormOptions<TSchema extends ZodFormSchema> = Omit<
  UseFormProps<z.input<TSchema>, unknown, z.output<TSchema>>,
  "resolver"
>;

/**
 * `useForm` validated by a Zod schema. Values are typed from the schema: fields hold its input
 * type, and `onSubmit` receives its parsed output. Errors first appear when a field loses focus,
 * then update as the user types.
 *
 * @example
 * const schema = z.object({ email: z.email("Enter an email like name@company.example") });
 * const form = useZodForm(schema, { defaultValues: { email: "" } });
 */
export function useZodForm<TSchema extends ZodFormSchema>(
  schema: TSchema,
  options: UseZodFormOptions<TSchema> = {},
): UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>> {
  return useForm<z.input<TSchema>, unknown, z.output<TSchema>>({
    mode: "onTouched",
    ...options,
    resolver: zodResolver(schema),
  });
}
