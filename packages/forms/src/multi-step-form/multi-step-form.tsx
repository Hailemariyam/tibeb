"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { Stepper, type StepperStatusLabels } from "@tibeb-ui/navigation";
import { useSound } from "@tibeb-ui/sound";
import { Button } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useEffect, useId, useRef, type FormEvent, type ReactNode } from "react";
import {
  FormProvider,
  useFormState,
  type FieldErrors,
  type FieldPath,
  type FieldValues,
  type SubmitErrorHandler,
} from "react-hook-form";
import { collectFieldErrors } from "../form/form-error-summary.js";
import { FormIdContext } from "../form/form-context.js";
import { createSubmitHandler, type FormProps } from "../form/form.js";

export interface FormStep<TFieldValues extends FieldValues = FieldValues> {
  /** Stable key for the step. */
  id: string;
  title: ReactNode;
  /** Shown under the title and in the stepper on wide screens. */
  description?: ReactNode;
  /** Fields validated before moving on. Leave empty for a review step. */
  fields?: readonly FieldPath<TFieldValues>[];
  content: ReactNode;
}

export interface MultiStepFormLabels {
  back: ReactNode;
  next: ReactNode;
  submit: ReactNode;
  /** Shown above the step title, e.g. "Step 2 of 4". */
  stepCount: (step: number, total: number) => string;
  /** Accessible name of the stepper. */
  progress: string;
  statusLabels?: StepperStatusLabels;
}

const defaultLabels: MultiStepFormLabels = {
  back: "Back",
  next: "Continue",
  submit: "Submit",
  stepCount: (step, total) => `Step ${step} of ${total}`,
  progress: "Progress",
};

export interface MultiStepFormProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues,
> extends Omit<FormProps<TFieldValues, TContext, TTransformedValues>, "children"> {
  steps: readonly FormStep<TFieldValues>[];
  /** Zero-based index of the visible step, when controlled. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  labels?: Partial<MultiStepFormLabels>;
  /** Heading level for step titles, to fit the page outline. Defaults to 2. */
  headingLevel?: 2 | 3 | 4;
  /** Rendered between the step content and the buttons, e.g. a `FormErrorSummary`. */
  footer?: ReactNode;
}

function stepOfFirstError<T extends FieldValues>(
  steps: readonly FormStep<T>[],
  errors: FieldErrors<T>,
): number {
  const names = collectFieldErrors(errors).map((entry) => entry.name);
  return steps.findIndex((step) =>
    step.fields?.some((field) =>
      names.some((name) => name === field || name.startsWith(`${field}.`)),
    ),
  );
}

/**
 * A long form split into steps. "Continue" validates only the current step's fields; the last
 * step submits everything. On each step change focus moves to the new step's heading, so screen
 * reader users hear where they are. Values persist across steps, and completed steps can be
 * revisited from the stepper.
 */
export function MultiStepForm<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  form,
  steps,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onSubmit,
  onInvalid,
  submitErrorFallback,
  labels: labelsProp,
  headingLevel = 2,
  footer,
  id,
  className,
  ...props
}: MultiStepFormProps<TFieldValues, TContext, TTransformedValues>) {
  const labels = { ...defaultLabels, ...labelsProp };
  const generated = useId();
  const headingId = `${generated}-step-title`;
  const [rawStep, setStep] = useControllableState({
    value: stepProp,
    defaultValue: defaultStep,
    onChange: onStepChange,
  });
  const step = Math.min(Math.max(rawStep, 0), steps.length - 1);
  const current = steps[step];
  const isLast = step === steps.length - 1;
  const { isSubmitting } = useFormState({ control: form.control });

  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    headingRef.current?.focus();
  }, [step]);

  const { play } = useSound();
  const goTo = (index: number) => {
    if (index === step) return;
    focusHeading.current = true;
    play("step");
    setStep(index);
  };

  const handleInvalid: SubmitErrorHandler<TFieldValues> = (errors, event) => {
    // A cross-field rule can fail on an earlier step: go back to it.
    const index = stepOfFirstError(steps, errors);
    if (index !== -1 && index !== step) goTo(index);
    return onInvalid?.(errors, event);
  };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    if (isLast) {
      return createSubmitHandler(form, onSubmit, handleInvalid, submitErrorFallback, () =>
        play("error"),
      )(event);
    }
    // Earlier steps: Enter and "Continue" validate this step only, then move on.
    event.preventDefault();
    const fields = current?.fields;
    const valid = fields?.length ? await form.trigger([...fields], { shouldFocus: true }) : true;
    if (valid) goTo(step + 1);
    else play("error");
  };

  if (!current) return null;
  const Heading = `h${headingLevel}` as const;

  return (
    <FormProvider {...form}>
      <FormIdContext value={id ?? generated}>
        <form
          data-slot="multi-step-form"
          id={id}
          noValidate
          className={cn("grid gap-8", className)}
          onSubmit={(event) => void handleSubmit(event)}
          {...props}
        >
          <Stepper
            steps={steps}
            current={step}
            onStepSelect={goTo}
            aria-label={labels.progress}
            statusLabels={labels.statusLabels}
          />
          <section aria-labelledby={headingId} className="grid gap-6">
            <div className="grid gap-1">
              <p className="text-sm font-medium text-muted-foreground">
                {labels.stepCount(step + 1, steps.length)}
              </p>
              <Heading
                ref={headingRef}
                id={headingId}
                tabIndex={-1}
                className="font-heading text-xl leading-tight font-semibold outline-none"
              >
                {current.title}
              </Heading>
              {current.description ? (
                <p className="text-sm text-muted-foreground">{current.description}</p>
              ) : null}
            </div>
            <div key={current.id} data-slot="multi-step-form-content" className="grid gap-5">
              {current.content}
            </div>
          </section>
          {footer}
          <div
            data-slot="multi-step-form-actions"
            className="flex flex-wrap items-center justify-end gap-3 border-t pt-6"
          >
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                className="me-auto"
                // goTo plays the step sound.
                sound={false}
                disabled={isSubmitting}
                onClick={() => goTo(step - 1)}
              >
                {labels.back}
              </Button>
            ) : null}
            <Button type="submit" loading={isLast && isSubmitting}>
              {isLast ? labels.submit : labels.next}
            </Button>
          </div>
        </form>
      </FormIdContext>
    </FormProvider>
  );
}
