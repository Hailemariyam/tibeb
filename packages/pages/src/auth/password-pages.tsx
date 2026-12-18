"use client";

import {
  checkPassword,
  defaultPasswordRules,
  Form,
  FormField,
  FormSubmit,
  PasswordInput,
  PasswordStrength,
  useZodForm,
  type PasswordRule,
  type PasswordStrengthLabels,
} from "@tibeb-ui/forms";
import { Button, Checkbox, Input, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { ArrowLeft, CircleCheck, KeyRound, MailCheck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";
import {
  AuthFormError,
  AuthHeader,
  maskEmail,
  ResendButton,
  type ResendLabels,
} from "../shared/shared.js";

/** Moves focus to a heading when a page swaps its content, so screen readers follow. */
function useFocusOnChange<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    ref.current?.focus();
  }, [key]);
  return ref;
}

export interface ForgotPasswordLabels extends ResendLabels {
  title: string;
  description: string;
  email: string;
  emailRequired: string;
  emailInvalid: string;
  submit: string;
  sentTitle: string;
  /** Says where the link went, without confirming that the account exists. */
  sentDescription: (maskedEmail: string) => string;
  differentEmail: string;
  backToLogin: string;
}

export const defaultForgotPasswordLabels: ForgotPasswordLabels = {
  title: "Forgot your password?",
  description: "Enter the email you sign in with and we'll send you a link to choose a new one.",
  email: "Email",
  emailRequired: "Enter your email",
  emailInvalid: "Enter an email like name@example.com",
  submit: "Send reset link",
  sentTitle: "Check your email",
  sentDescription: (email) =>
    `If an account uses ${email}, a link to reset your password is on its way. It works for 30 minutes.`,
  differentEmail: "Use a different email",
  backToLogin: "Back to sign in",
  resend: "Send the link again",
  resendIn: (seconds) => `Send again in ${seconds}s`,
  sent: "We sent another link.",
  failed: "We couldn't send the link. Try again.",
};

export interface ForgotPasswordPageProps {
  /**
   * Sends the reset link. Resolve whether or not the account exists, so the page never reveals
   * who has an account; throw only for real failures, such as rate limits.
   */
  onSubmit: (email: string) => void | Promise<void>;
  loginHref?: string;
  /** Seconds before the link can be sent again. Defaults to 30. */
  resendCooldown?: number;
  defaultEmail?: string;
  labels?: Partial<ForgotPasswordLabels>;
  className?: string;
}

/** Asks for an email, then confirms the link was sent, with a resend cooldown. */
export function ForgotPasswordPage({
  onSubmit,
  loginHref,
  resendCooldown = 30,
  defaultEmail = "",
  labels: labelsProp,
  className,
}: ForgotPasswordPageProps) {
  const labels = { ...defaultForgotPasswordLabels, ...labelsProp };
  const titleId = useId();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [schema] = useState(() =>
    z.object({
      email: z.string().trim().min(1, labels.emailRequired).pipe(z.email(labels.emailInvalid)),
    }),
  );
  const form = useZodForm(schema, { defaultValues: { email: defaultEmail } });
  const heading = useFocusOnChange<HTMLDivElement>(sentTo);

  const back = loginHref ? (
    <p className="text-center text-sm">
      <Link href={loginHref} className="inline-flex items-center gap-1.5">
        <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
        {labels.backToLogin}
      </Link>
    </p>
  ) : null;

  if (sentTo) {
    return (
      <div data-slot="forgot-password-page" className={cn("grid w-full gap-6", className)}>
        <div ref={heading} tabIndex={-1} className="outline-none">
          <AuthHeader
            align="center"
            icon={<MailCheck />}
            title={labels.sentTitle}
            description={labels.sentDescription(maskEmail(sentTo))}
          />
        </div>
        <ResendButton onResend={() => onSubmit(sentTo)} cooldown={resendCooldown} labels={labels} />
        <Button variant="outline" fullWidth onClick={() => setSentTo(null)}>
          {labels.differentEmail}
        </Button>
        {back}
      </div>
    );
  }

  return (
    <div data-slot="forgot-password-page" className={cn("grid w-full gap-6", className)}>
      <div ref={heading} tabIndex={-1} className="outline-none">
        <AuthHeader
          titleId={titleId}
          icon={<KeyRound />}
          title={labels.title}
          description={labels.description}
        />
      </div>
      <Form
        form={form}
        aria-labelledby={titleId}
        className="grid gap-4"
        onSubmit={async ({ email }) => {
          await onSubmit(email);
          setSentTo(email);
        }}
      >
        <AuthFormError />
        <FormField
          control={form.control}
          name="email"
          label={labels.email}
          render={({ field }) => (
            <Input
              type="email"
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              autoCapitalize="none"
              {...field}
            />
          )}
        />
        <FormSubmit fullWidth size="lg">
          {labels.submit}
        </FormSubmit>
      </Form>
      {back}
    </div>
  );
}

export interface ResetPasswordValues {
  password: string;
  /** Present when `signOutOption` is on. */
  signOutEverywhere: boolean;
}

export interface ResetPasswordLabels {
  title: string;
  description: string;
  password: string;
  passwordInvalid: string;
  confirm: string;
  confirmRequired: string;
  mismatch: string;
  signOutEverywhere: string;
  submit: string;
  doneTitle: string;
  doneDescription: string;
  continue: string;
  strength?: Partial<PasswordStrengthLabels>;
}

export const defaultResetPasswordLabels: ResetPasswordLabels = {
  title: "Choose a new password",
  description: "Use a passphrase you don't use anywhere else.",
  password: "New password",
  passwordInvalid: "Meet every requirement below",
  confirm: "Confirm new password",
  confirmRequired: "Enter the new password again",
  mismatch: "The passwords don't match",
  signOutEverywhere: "Sign out of every other device",
  submit: "Update password",
  doneTitle: "Password updated",
  doneDescription: "Use your new password the next time you sign in.",
  continue: "Continue to sign in",
};

export interface ResetPasswordPageProps {
  /** Saves the password; your app holds the reset token. Throw to show a message. */
  onSubmit: (values: ResetPasswordValues) => void | Promise<void>;
  passwordRules?: readonly PasswordRule[];
  /** Offer to sign out other devices, checked by default. Defaults to true. */
  signOutOption?: boolean;
  /** Where to go after the password changes. */
  loginHref?: string;
  /** Called by the continue button instead of following `loginHref`. */
  onContinue?: () => void;
  labels?: Partial<ResetPasswordLabels>;
  className?: string;
}

/** Sets a new password with a strength meter and confirmation, then confirms the change. */
export function ResetPasswordPage({
  onSubmit,
  passwordRules = defaultPasswordRules,
  signOutOption = true,
  loginHref,
  onContinue,
  labels: labelsProp,
  className,
}: ResetPasswordPageProps) {
  const labels = { ...defaultResetPasswordLabels, ...labelsProp };
  const titleId = useId();
  const [done, setDone] = useState(false);
  const [schema] = useState(() =>
    z
      .object({
        password: z
          .string()
          .refine((value) => checkPassword(value, passwordRules).valid, labels.passwordInvalid),
        confirm: z.string().min(1, labels.confirmRequired),
        signOutEverywhere: z.boolean(),
      })
      .refine((values) => values.password === values.confirm, {
        path: ["confirm"],
        message: labels.mismatch,
      }),
  );
  const form = useZodForm(schema, {
    defaultValues: { password: "", confirm: "", signOutEverywhere: signOutOption },
  });
  const password = useWatch({ control: form.control, name: "password" });
  const heading = useFocusOnChange<HTMLDivElement>(done);

  if (done) {
    return (
      <div data-slot="reset-password-page" className={cn("grid w-full gap-6", className)}>
        <div ref={heading} tabIndex={-1} className="outline-none">
          <AuthHeader
            align="center"
            icon={<CircleCheck />}
            title={labels.doneTitle}
            description={labels.doneDescription}
          />
        </div>
        {onContinue ? (
          <Button size="lg" fullWidth onClick={onContinue}>
            {labels.continue}
          </Button>
        ) : loginHref ? (
          <Button size="lg" fullWidth asChild>
            <Link unstyled href={loginHref}>
              {labels.continue}
            </Link>
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div data-slot="reset-password-page" className={cn("@container grid w-full gap-6", className)}>
      <div ref={heading} tabIndex={-1} className="outline-none">
        <AuthHeader
          titleId={titleId}
          icon={<KeyRound />}
          title={labels.title}
          description={labels.description}
        />
      </div>
      <Form
        form={form}
        aria-labelledby={titleId}
        className="grid gap-4"
        onSubmit={async ({ password: next, signOutEverywhere }) => {
          await onSubmit({ password: next, signOutEverywhere });
          setDone(true);
        }}
      >
        <AuthFormError />
        <div className="grid gap-2.5">
          <FormField
            control={form.control}
            name="password"
            label={labels.password}
            render={({ field }) => <PasswordInput autoComplete="new-password" {...field} />}
          />
          <PasswordStrength
            value={password}
            rules={passwordRules}
            {...(labels.strength ? { labels: labels.strength } : {})}
          />
        </div>
        <FormField
          control={form.control}
          name="confirm"
          label={labels.confirm}
          render={({ field }) => <PasswordInput autoComplete="new-password" {...field} />}
        />
        {signOutOption ? (
          <FormField
            control={form.control}
            name="signOutEverywhere"
            label={labels.signOutEverywhere}
            orientation="horizontal"
            render={({ field: { value, onChange, ...field } }) => (
              <Checkbox
                checked={value}
                onCheckedChange={(checked) => onChange(checked === true)}
                {...field}
              />
            )}
          />
        ) : null}
        <FormSubmit fullWidth size="lg" className="mt-1">
          {labels.submit}
        </FormSubmit>
      </Form>
    </div>
  );
}
