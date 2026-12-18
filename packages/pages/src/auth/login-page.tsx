"use client";

import { Alert, AlertDescription } from "@tibeb-ui/feedback";
import { Form, FormField, FormSubmit, PasswordInput, useZodForm } from "@tibeb-ui/forms";
import { Checkbox, Input, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useId, useState, type ReactNode } from "react";
import { z } from "zod";
import {
  AuthFormError,
  AuthHeader,
  AuthProviderButtons,
  type AuthProvider,
} from "../shared/shared.js";

/** What people sign in with. */
export type LoginIdentifier = "email" | "username" | "phone";

export interface LoginValues {
  identifier: string;
  password: string;
  remember: boolean;
}

export interface LoginLabels {
  title: string;
  description: string;
  identifier: string;
  identifierRequired: string;
  identifierInvalid: string;
  password: string;
  passwordRequired: string;
  forgotPassword: string;
  remember: string;
  submit: string;
  or: string;
  continueWith: (provider: string) => string;
  noAccount: string;
  register: string;
}

export const defaultLoginLabels: LoginLabels = {
  title: "Welcome back",
  description: "Sign in to continue.",
  identifier: "Email",
  identifierRequired: "Enter your email",
  identifierInvalid: "Enter an email like name@example.com",
  password: "Password",
  passwordRequired: "Enter your password",
  forgotPassword: "Forgot password?",
  remember: "Keep me signed in on this device",
  submit: "Sign in",
  or: "or",
  continueWith: (provider) => `Continue with ${provider}`,
  noAccount: "New here?",
  register: "Create an account",
};

const identifierLabels: Record<LoginIdentifier, Partial<LoginLabels>> = {
  email: {},
  username: {
    identifier: "Username",
    identifierRequired: "Enter your username",
  },
  phone: {
    identifier: "Phone number",
    identifierRequired: "Enter your phone number",
    identifierInvalid: "Enter a phone number like +251 911 234 567",
  },
};

const identifierInputs: Record<
  LoginIdentifier,
  { type: string; autoComplete: string; inputMode?: "email" | "tel" }
> = {
  email: { type: "email", autoComplete: "username", inputMode: "email" },
  username: { type: "text", autoComplete: "username" },
  phone: { type: "tel", autoComplete: "tel", inputMode: "tel" },
};

function loginSchema(kind: LoginIdentifier, labels: LoginLabels) {
  const required = z.string().trim().min(1, labels.identifierRequired);
  return z.object({
    identifier:
      kind === "email"
        ? required.pipe(z.email(labels.identifierInvalid))
        : kind === "phone"
          ? required.regex(/^\+?[\d\s().-]{7,20}$/, labels.identifierInvalid)
          : required,
    password: z.string().min(1, labels.passwordRequired),
    remember: z.boolean(),
  });
}

export interface LoginPageProps {
  /**
   * Signs in. Throw an `Error` to show its message above the form, such as "That email and
   * password don't match". Keep it vague: say which field was wrong only if your threat model
   * allows revealing that an account exists.
   */
  onSubmit: (values: LoginValues) => void | Promise<void>;
  identifier?: LoginIdentifier;
  /** Single sign-on and social providers, shown above the form. */
  providers?: readonly AuthProvider[];
  forgotPasswordHref?: string;
  registerHref?: string;
  /** Offer "Keep me signed in". Defaults to true. */
  remember?: boolean;
  defaultValues?: Partial<LoginValues>;
  /** A message above the form, such as "Your password was changed. Sign in again." */
  notice?: ReactNode;
  labels?: Partial<LoginLabels>;
  className?: string;
}

/**
 * A sign-in page: email, username or phone with a password, providers, "forgot password" and
 * "keep me signed in". Place it in `AuthLayout` or your own frame.
 */
export function LoginPage({
  onSubmit,
  identifier = "email",
  providers = [],
  forgotPasswordHref,
  registerHref,
  remember = true,
  defaultValues,
  notice,
  labels: labelsProp,
  className,
}: LoginPageProps) {
  const labels = { ...defaultLoginLabels, ...identifierLabels[identifier], ...labelsProp };
  const titleId = useId();
  // Built once: the schema's messages come from the labels given on first render.
  const [schema] = useState(() => loginSchema(identifier, labels));
  const form = useZodForm(schema, {
    defaultValues: { identifier: "", password: "", remember: false, ...defaultValues },
  });
  const input = identifierInputs[identifier];

  return (
    <div data-slot="login-page" className={cn("@container grid w-full gap-6", className)}>
      <AuthHeader titleId={titleId} title={labels.title} description={labels.description} />
      {notice ? (
        <Alert tone="info">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}
      <AuthProviderButtons
        providers={providers}
        label={(provider) => labels.continueWith(provider.label)}
        divider={labels.or}
      />
      <Form form={form} onSubmit={onSubmit} aria-labelledby={titleId} className="grid gap-4">
        <AuthFormError />
        <FormField
          control={form.control}
          name="identifier"
          label={labels.identifier}
          render={({ field }) => (
            <Input
              type={input.type}
              autoComplete={input.autoComplete}
              inputMode={input.inputMode}
              spellCheck={false}
              autoCapitalize="none"
              {...field}
            />
          )}
        />
        <div className="relative">
          <FormField
            control={form.control}
            name="password"
            label={labels.password}
            render={({ field }) => <PasswordInput autoComplete="current-password" {...field} />}
          />
          {forgotPasswordHref ? (
            <Link href={forgotPasswordHref} className="absolute end-0 top-0 text-sm">
              {labels.forgotPassword}
            </Link>
          ) : null}
        </div>
        {remember ? (
          <FormField
            control={form.control}
            name="remember"
            label={labels.remember}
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
      {registerHref ? (
        <p className="text-center text-sm text-muted-foreground">
          {labels.noAccount} <Link href={registerHref}>{labels.register}</Link>
        </p>
      ) : null}
    </div>
  );
}
