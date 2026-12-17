"use client";

import { createContext, use } from "react";

/** Prefix for ids inside a Form, so fields have stable ids that the error summary can link to. */
export const FormIdContext = createContext<string | null>(null);

export function useFormIdPrefix(): string | null {
  return use(FormIdContext);
}

/** The id a FormField gives its control: `<prefix>-<name>`, with `.` in paths replaced. */
export function getFieldControlId(prefix: string, name: string): string {
  return `${prefix}-${name.replace(/\./g, "-")}`;
}
