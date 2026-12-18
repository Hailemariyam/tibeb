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
import { Checkbox, Input, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useId, useState, type ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";
import {
  AuthFormError,
  AuthHeader,
  AuthProviderButtons,
  type AuthProvider,
} from "../shared/shared.js";

export interface RegisterValues {
  /** Empty when `collectName` is false. */
  name: string;
  email: string;
  password: string;
  /** `true` once the terms are accepted; always `true` when no terms are linked. */
  acceptTerms: boolean;
}

export interface RegisterLabels {
  title: string;
  description: string;
  name: string;
  nameRequired: string;
  email: string;
  emailRequired: string;
  emailInvalid: string;
  password: string;
  passwordInvalid: string;
  /** Text around the terms links: `before`, terms, `between`, privacy, `after`. */
  terms: { before: string; terms: string; between: string; privacy: string; after: string };
  termsRequired: string;
  submit: string;
  or: string;
  continueWith: (provider: string) => string;
  haveAccount: string;
  login: string;
  strength?: Partial<PasswordStrengthLabels>;
}

export const defaultRegisterLabels: RegisterLabels = {
  title: "Create your account",
  description: "It takes a minute. No card needed.",
  name: "Full name",
  nameRequired: "Enter your name",
  email: "Work email",
  emailRequired: "Enter your email",
  emailInvalid: "Enter an email like name@example.com",
  password: "Password",
  passwordInvalid: "Meet every requirement below",
  terms: {
    before: "I agree to the ",
    terms: "terms of service",
    between: " and the ",
    privacy: "privacy policy",
    after: "",
  },
  termsRequired: "Accept the terms to continue",
  submit: "Create account",
  or: "or",
  continueWith: (provider) => `Sign up with ${provider}`,
  haveAccount: "Already have an account?",
  login: "Sign in",
};

export interface RegisterPageProps {
  /** Creates the account. Throw an `Error` to show its message, such as "That email is taken". */
  onSubmit: (values: RegisterValues) => void | Promise<void>;
  /** Ask for a name. Defaults to true. */
  collectName?: boolean;
  /** Rules for the password; the same rules drive the meter and validation. */
  passwordRules?: readonly PasswordRule[];
  /** With either link, people must accept the terms before signing up. */
  termsHref?: string;
  privacyHref?: string;
  providers?: readonly AuthProvider[];
  loginHref?: string;
  defaultValues?: Partial<Omit<RegisterValues, "password">>;
  /** Extra content below the button, such as a note about data residency. */
  footnote?: ReactNode;
  labels?: Partial<RegisterLabels>;
  className?: string;
}

/**
 * A registration page with a live password strength meter, terms consent and providers.
 */
export function RegisterPage({
  onSubmit,
  collectName = true,
  passwordRules = defaultPasswordRules,
  termsHref,
  privacyHref,
  providers = [],
  loginHref,
  defaultValues,
  footnote,
  labels: labelsProp,
  className,
}: RegisterPageProps) {
  const labels = { ...defaultRegisterLabels, ...labelsProp };
  const titleId = useId();
  const requireTerms = Boolean(termsHref || privacyHref);
  const [schema] = useState(() =>
    z.object({
      name: collectName ? z.string().trim().min(1, labels.nameRequired) : z.string(),
      email: z.string().trim().min(1, labels.emailRequired).pipe(z.email(labels.emailInvalid)),
      password: z
        .string()
        .refine((value) => checkPassword(value, passwordRules).valid, labels.passwordInvalid),
      acceptTerms: requireTerms
        ? z.boolean().refine((value) => value, labels.termsRequired)
        : z.boolean(),
    }),
  );
  const form = useZodForm(schema, {
    defaultValues: {
      name: "",
      email: "",
      password: "",
      acceptTerms: !requireTerms,
      ...defaultValues,
    },
  });
  const password = useWatch({ control: form.control, name: "password" });

  return (
    <div data-slot="register-page" className={cn("@container grid w-full gap-6", className)}>
      <AuthHeader titleId={titleId} title={labels.title} description={labels.description} />
      <AuthProviderButtons
        providers={providers}
        label={(provider) => labels.continueWith(provider.label)}
        divider={labels.or}
      />
      <Form form={form} onSubmit={onSubmit} aria-labelledby={titleId} className="grid gap-4">
        <AuthFormError />
        {collectName ? (
          <FormField
            control={form.control}
            name="name"
            label={labels.name}
            render={({ field }) => <Input autoComplete="name" {...field} />}
          />
        ) : null}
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
        {requireTerms ? (
          <FormField
            control={form.control}
            name="acceptTerms"
            orientation="horizontal"
            label={
              <span>
                {labels.terms.before}
                {termsHref ? <Link href={termsHref}>{labels.terms.terms}</Link> : null}
                {termsHref && privacyHref ? labels.terms.between : null}
                {privacyHref ? <Link href={privacyHref}>{labels.terms.privacy}</Link> : null}
                {labels.terms.after}
              </span>
            }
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
        {footnote ? <p className="text-center text-xs text-muted-foreground">{footnote}</p> : null}
      </Form>
      {loginHref ? (
        <p className="text-center text-sm text-muted-foreground">
          {labels.haveAccount} <Link href={loginHref}>{labels.login}</Link>
        </p>
      ) : null}
    </div>
  );
}
