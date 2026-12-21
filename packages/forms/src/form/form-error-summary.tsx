"use client";

import { cn } from "@tibeb-ui/utils";
import { CircleAlert } from "lucide-react";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { useFormContext, useFormState, type FieldErrors, type FieldValues } from "react-hook-form";
import { getFieldControlId, useFormIdPrefix } from "./form-context.js";

export interface FormErrorEntry {
  name: string;
  message: string;
}

function isLeafError(value: unknown): value is { message?: unknown; type: unknown } {
  return typeof value === "object" && value !== null && "type" in value && !Array.isArray(value);
}

/** Flattens React Hook Form errors into `{ name, message }` pairs, skipping `root` errors. */
export function collectFieldErrors(errors: FieldErrors, path = ""): FormErrorEntry[] {
  const entries: FormErrorEntry[] = [];
  for (const [key, value] of Object.entries(errors)) {
    if (!path && key === "root") continue;
    const name = path ? `${path}.${key}` : key;
    if (isLeafError(value)) {
      if (typeof value.message === "string" && value.message)
        entries.push({ name, message: value.message });
    } else if (typeof value === "object" && value !== null) {
      entries.push(...collectFieldErrors(value as FieldErrors, name));
    }
  }
  return entries;
}

/** Messages of form-level errors set with `setError("root")` or `setError("root.<key>")`. */
export function collectRootErrors(errors: FieldErrors): string[] {
  const root = errors.root;
  if (!root) return [];
  const messages = new Set<string>();
  if (typeof root.message === "string" && root.message) messages.add(root.message);
  for (const [key, value] of Object.entries(root)) {
    if (key === "message" || key === "type" || key === "ref") continue;
    if (isLeafError(value) && typeof value.message === "string" && value.message) {
      messages.add(value.message);
    }
  }
  return [...messages];
}

export interface FormErrorSummaryProps extends Omit<ComponentProps<"div">, "title"> {
  /** Defaults to "There is a problem". */
  title?: ReactNode;
}

/**
 * Lists every error after a failed submit, with links that move focus to each field, and shows
 * form-level errors such as a failed request. Place it at the top of the form; it renders
 * nothing until needed.
 *
 * For long forms, create the form with `shouldFocusError: false` so the summary takes focus
 * after a failed submit (the GOV.UK pattern); otherwise the first invalid field is focused and
 * the summary is announced.
 */
export function FormErrorSummary({
  title = "There is a problem",
  className,
  ...props
}: FormErrorSummaryProps) {
  const form = useFormContext<FieldValues>();
  const { errors, submitCount } = useFormState({ control: form.control });
  const prefix = useFormIdPrefix();
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);

  const fieldErrors = collectFieldErrors(errors);
  const rootErrors = collectRootErrors(errors);
  const visible = submitCount > 0 && (fieldErrors.length > 0 || rootErrors.length > 0);
  const firstRootError = rootErrors[0];
  // React Hook Form focuses the first invalid field after a failed submit unless the form was
  // created with `shouldFocusError: false`. Take focus only when it will not, or when the
  // problem is form-level and there is no field to focus; otherwise `role="alert"` announces.
  const takeFocus =
    form.control._options.shouldFocusError === false || firstRootError !== undefined;

  // Runs after each submit and when a server error arrives; editing fields never moves focus.
  useEffect(() => {
    if (takeFocus) ref.current?.focus();
  }, [submitCount, firstRootError, takeFocus]);

  if (!visible) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-slot="form-error-summary"
      aria-labelledby={titleId}
      className={cn(
        "grid gap-2 rounded-lg border border-destructive bg-destructive-soft p-4 text-sm text-destructive-emphasis outline-offset-2 outline-ring focus-visible:outline-2 focus-visible:outline-solid",
        className,
      )}
      {...props}
    >
      <div role="alert" className="grid gap-2">
        <h2 id={titleId} className="flex items-center gap-2 font-heading text-base font-semibold">
          <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
          {title}
        </h2>
        <ul className="grid list-disc gap-1 ps-10 marker:text-destructive-emphasis">
          {rootErrors.map((message) => (
            <li key={`root:${message}`}>{message}</li>
          ))}
          {fieldErrors.map(({ name, message }) => (
            <li key={name}>
              <a
                href={prefix ? `#${getFieldControlId(prefix, name)}` : undefined}
                className="cursor-pointer font-medium underline underline-offset-2 hover:decoration-2"
                onClick={(event) => {
                  event.preventDefault();
                  form.setFocus(name);
                }}
              >
                {message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
