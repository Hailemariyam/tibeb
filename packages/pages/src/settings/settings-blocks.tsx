"use client";

import { toast } from "@tibeb-ui/feedback";
import {
  Form,
  FormErrorSummary,
  FormSubmit,
  useZodForm,
  type ZodFormSchema,
} from "@tibeb-ui/forms";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import { Button, Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import type { DefaultValues, UseFormReturn } from "react-hook-form";
import type { z } from "zod";

type CardTitle = "h2" | "h3" | "h4";

export interface SettingsCardProps extends Omit<ComponentProps<"section">, "title"> {
  title: string;
  /** Defaults to "h3", under the section's `h2`. */
  titleAs?: CardTitle;
  description?: ReactNode;
  /** Beside the title, such as a status badge or a button. */
  actions?: ReactNode;
  /** A bar under the content, for buttons and notes. */
  footer?: ReactNode;
  /** "destructive" outlines the card in red, for actions that can't be undone. */
  tone?: "default" | "destructive";
}

/** A titled card for one group of settings. It is a region named by its title. */
export function SettingsCard({
  title,
  titleAs: Title = "h3",
  description,
  actions,
  footer,
  tone = "default",
  className,
  children,
  ...props
}: SettingsCardProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      data-slot="settings-card"
      data-tone={tone}
      className={cn(
        "@container/card grid min-w-0 grid-cols-1 rounded-xl border bg-surface text-surface-foreground",
        tone === "destructive" && "border-destructive/50",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 p-card">
        <div className="grid min-w-0 gap-1">
          <Title
            id={titleId}
            className={cn(
              "text-base font-semibold",
              tone === "destructive" ? "text-destructive-emphasis" : "text-foreground",
            )}
          >
            {title}
          </Title>
          {description ? (
            <p className="text-sm text-pretty text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children ? <div className="grid min-w-0 gap-4 px-card pb-card">{children}</div> : null}
      {footer ? (
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-b-xl border-t bg-muted px-card py-3">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

export interface SettingsFormLabels {
  save: string;
  saving: string;
  discard: string;
  /** Toast after a save, unless `onSave` returns its own message. */
  saved: string;
  /** Beside the buttons while there are changes to save. */
  unsaved: string;
}

export const defaultSettingsFormLabels: SettingsFormLabels = {
  save: "Save changes",
  saving: "Saving…",
  discard: "Discard",
  saved: "Changes saved",
  unsaved: "Unsaved changes",
};

export type SettingsFormApi<TSchema extends ZodFormSchema> = UseFormReturn<
  z.input<TSchema>,
  unknown,
  z.output<TSchema>
>;

export interface SettingsFormProps<TSchema extends ZodFormSchema> extends Omit<
  SettingsCardProps,
  "children" | "footer" | "onSubmit" | "onChange"
> {
  schema: TSchema;
  /**
   * The saved values. When they change, such as after loading, the form takes them unless
   * there are unsaved changes.
   */
  values: DefaultValues<z.input<TSchema>>;
  /** Saves the values. Return a message for the toast, or throw an Error to show it. */
  onSave: (values: z.output<TSchema>) => Promise<string | void> | string | void;
  /** The fields, given the form: use `FormField` with `form.control`. */
  children: (form: SettingsFormApi<TSchema>) => ReactNode;
  /** Empty the form after saving instead of keeping what was saved, as for passwords. */
  clearOnSave?: boolean;
  /** Beside the buttons, such as "Changes apply to new invoices". */
  footerNote?: ReactNode;
  labels?: Partial<SettingsFormLabels>;
}

/**
 * A settings card that is a form: fields, then Save and Discard. Save stores the values and
 * makes them the new baseline, so "Unsaved changes" only shows while something differs.
 *
 * @example
 * <SettingsForm
 *   title="Business details"
 *   schema={schema}
 *   values={business}
 *   onSave={(values) => api.updateBusiness(values)}
 * >
 *   {(form) => <FormField control={form.control} name="name" label="Name" render={…} />}
 * </SettingsForm>
 */
export function SettingsForm<TSchema extends ZodFormSchema>({
  schema,
  values,
  onSave,
  children,
  clearOnSave = false,
  footerNote,
  labels: labelsProp,
  className,
  ...props
}: SettingsFormProps<TSchema>) {
  const labels = { ...defaultSettingsFormLabels, ...labelsProp };
  const form = useZodForm(schema, { defaultValues: values });
  const saveButton = useRef<HTMLButtonElement>(null);
  const { isDirty } = form.formState;
  const latest = useRef(values);
  const valuesKey = JSON.stringify(values);

  // Effects run in order: keep the latest values first, then use them below.
  useEffect(() => {
    latest.current = values;
  });
  // New saved values (a load, or a change elsewhere) replace a form without unsaved changes.
  useEffect(() => {
    if (!form.formState.isDirty) form.reset(latest.current);
  }, [valuesKey, form]);

  return (
    <Form
      form={form}
      // The form is the outer element, so it takes the layout classes.
      className={cn("grid min-w-0 grid-cols-1", className)}
      onSubmit={async (submitted) => {
        const message = await onSave(submitted);
        if (clearOnSave) form.reset(latest.current);
        else form.reset(form.getValues());
        toast.success(message || labels.saved);
      }}
    >
      <SettingsCard
        {...props}
        footer={
          <>
            {footerNote || isDirty ? (
              <p className="me-auto text-sm text-muted-foreground">
                {isDirty ? labels.unsaved : footerNote}
              </p>
            ) : null}
            {isDirty ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  form.reset();
                  // The button goes away, so focus moves to Save.
                  saveButton.current?.focus();
                }}
              >
                {labels.discard}
              </Button>
            ) : null}
            <FormSubmit ref={saveButton} loadingText={labels.saving}>
              {labels.save}
            </FormSubmit>
          </>
        }
      >
        <FormErrorSummary />
        {children(form)}
      </SettingsCard>
    </Form>
  );
}

export interface SettingsRowProps extends Omit<ComponentProps<"div">, "children"> {
  label: ReactNode;
  description?: ReactNode;
  /** The control: a Switch, Select or SegmentedControl. It is named by the label. */
  children: ReactNode;
  disabled?: boolean;
}

/**
 * One setting that applies at once: its label and description, with the control at the end.
 * Stack several in a `SettingsCard`; dividers come between them.
 */
export function SettingsRow({
  label,
  description,
  children,
  disabled,
  className,
  ...props
}: SettingsRowProps) {
  return (
    <Field
      data-slot="settings-row"
      {...(disabled === undefined ? {} : { disabled })}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-4 first:border-t-0 first:pt-0",
        className,
      )}
      {...props}
    >
      <div className="grid max-w-prose min-w-0 flex-1 basis-60 gap-1">
        <FieldLabel>{label}</FieldLabel>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </div>
      <div className="flex shrink-0 items-center">{children}</div>
    </Field>
  );
}

export interface DangerAction {
  id: string;
  title: string;
  description?: ReactNode;
  /** The button: "Delete workspace". */
  actionLabel: string;
  confirmTitle: ReactNode;
  confirmDescription?: ReactNode;
  /** Defaults to `actionLabel`. */
  confirmLabel?: string;
  /** Text people type before confirming, usually the name of what is deleted. */
  confirmText?: string;
  /** Does the work. Throw an Error to show it in the dialog. */
  onConfirm: () => unknown;
}

export interface DangerZoneProps extends Omit<
  SettingsCardProps,
  "children" | "tone" | "title" | "actions"
> {
  /** Defaults to "Danger zone". */
  title?: string;
  actions: readonly DangerAction[];
}

/** Actions that can't be undone, each behind a confirmation. */
export function DangerZone({ title = "Danger zone", actions, ...props }: DangerZoneProps) {
  return (
    <SettingsCard tone="destructive" title={title} {...props}>
      <ul className="grid divide-y">
        {actions.map((action) => (
          <li
            key={action.id}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0"
          >
            <div className="grid max-w-prose min-w-0 flex-1 basis-60 gap-1 text-sm">
              <p className="font-medium text-foreground">{action.title}</p>
              {action.description ? (
                <p className="text-muted-foreground">{action.description}</p>
              ) : null}
            </div>
            <ConfirmDialog
              tone="destructive"
              trigger={
                <Button variant="outline" className="text-destructive-emphasis">
                  {action.actionLabel}
                </Button>
              }
              title={action.confirmTitle}
              {...(action.confirmDescription ? { description: action.confirmDescription } : {})}
              confirmLabel={action.confirmLabel ?? action.actionLabel}
              {...(action.confirmText ? { confirmText: action.confirmText } : {})}
              onConfirm={action.onConfirm}
            />
          </li>
        ))}
      </ul>
    </SettingsCard>
  );
}

export interface ThemeOption {
  value: string;
  label: string;
  /** Colors for the preview: brand first, then accents. */
  colors: readonly string[];
}

export interface ThemeOptionPickerProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue" | "children"
> {
  options: readonly ThemeOption[];
  value: string;
  onValueChange: (value: string) => void;
}

/**
 * Choices with a color preview, such as a brand theme. Native radio buttons in a radiogroup:
 * arrow keys move between them. Name it with `aria-label` or `aria-labelledby`.
 */
export function ThemeOptionPicker({
  options,
  value,
  onValueChange,
  className,
  ...props
}: ThemeOptionPickerProps) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      data-slot="theme-option-picker"
      className={cn("grid grid-cols-2 gap-3 @md/card:grid-cols-3 @xl/card:grid-cols-4", className)}
      {...props}
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.value}
            data-state={checked ? "checked" : "unchecked"}
            className={cn(
              "relative grid cursor-pointer gap-2 rounded-lg border bg-surface p-2.5 text-sm transition-colors",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              checked ? "border-primary ring-1 ring-primary" : "hover:border-foreground/30",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onValueChange(option.value)}
              className="sr-only"
            />
            <span aria-hidden="true" className="flex h-10 overflow-hidden rounded-md border">
              {option.colors.map((color, index) => (
                <span
                  key={`${color}-${String(index)}`}
                  className={index === 0 ? "flex-2" : "flex-1"}
                  style={{ background: color }}
                />
              ))}
            </span>
            <span className="flex items-center justify-between gap-2">
              <span className="truncate font-medium">{option.label}</span>
              {checked ? (
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />
              ) : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}
