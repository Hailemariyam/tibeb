"use client";

import { Form, FormField, FormSubmit, PasswordInput, useZodForm } from "@tibeb-ui/forms";
import { useCopyToClipboard, useNow } from "@tibeb-ui/hooks";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  getInitials,
  Link,
  Spinner,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  Check,
  CircleAlert,
  CircleCheck,
  Clock,
  Copy,
  Link2Off,
  Lock,
  MailCheck,
  MailWarning,
  ShieldAlert,
  ShieldX,
  TriangleAlert,
} from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { z } from "zod";
import {
  AuthFormError,
  AuthHeader,
  maskEmail,
  ResendButton,
  type ResendLabels,
} from "../shared/shared.js";

export type EmailVerificationStatus = "pending" | "verifying" | "verified" | "expired" | "failed";

export interface EmailVerificationLabels extends ResendLabels {
  titles: Record<EmailVerificationStatus, string>;
  descriptions: Record<EmailVerificationStatus, (maskedEmail: string) => string>;
  continue: string;
  changeEmail: string;
  support: string;
}

export const defaultEmailVerificationLabels: EmailVerificationLabels = {
  titles: {
    pending: "Check your inbox",
    verifying: "Verifying your email",
    verified: "Email verified",
    expired: "This link has expired",
    failed: "We couldn't verify your email",
  },
  descriptions: {
    pending: (email) =>
      `We sent a verification link to ${email}. Open it on this device to finish. Check spam if it isn't there in a minute.`,
    verifying: () => "This takes a moment.",
    verified: () => "Thanks for confirming. Your account is ready.",
    expired: () => "Verification links work for 24 hours. Send yourself a new one.",
    failed: () => "The link may be incomplete or already used. Send a new one, or contact us.",
  },
  continue: "Continue",
  changeEmail: "Use a different email",
  support: "Contact support",
  resend: "Send a new link",
  resendIn: (seconds) => `Send again in ${seconds}s`,
  sent: "We sent a new link.",
  failed: "We couldn't send the link. Try again.",
};

const verificationIcons: Record<EmailVerificationStatus, ReactNode> = {
  pending: <MailCheck />,
  verifying: <Spinner />,
  verified: <CircleCheck />,
  expired: <Clock />,
  failed: <MailWarning />,
};

export interface EmailVerificationPageProps {
  /** Where the flow stands: waiting for the click, checking a link, or its outcome. */
  status: EmailVerificationStatus;
  email: string;
  onResend?: () => void | Promise<void>;
  resendCooldown?: number;
  /** Where to go once verified. */
  continueHref?: string;
  onContinue?: () => void;
  changeEmailHref?: string;
  supportHref?: string;
  labels?: Partial<EmailVerificationLabels>;
  className?: string;
}

/** Every state of email verification, from "check your inbox" to an expired link. */
export function EmailVerificationPage({
  status,
  email,
  onResend,
  resendCooldown = 30,
  continueHref,
  onContinue,
  changeEmailHref,
  supportHref,
  labels: labelsProp,
  className,
}: EmailVerificationPageProps) {
  const labels = { ...defaultEmailVerificationLabels, ...labelsProp };
  const canResend =
    onResend && (status === "pending" || status === "expired" || status === "failed");
  return (
    <div
      data-slot="email-verification-page"
      data-status={status}
      className={cn("grid w-full gap-6", className)}
    >
      <div role={status === "verifying" ? "status" : undefined}>
        <AuthHeader
          align="center"
          icon={verificationIcons[status]}
          title={labels.titles[status]}
          description={labels.descriptions[status](maskEmail(email))}
        />
      </div>
      {status === "verified" ? (
        onContinue ? (
          <Button size="lg" fullWidth onClick={onContinue}>
            {labels.continue}
          </Button>
        ) : continueHref ? (
          <Button size="lg" fullWidth asChild>
            <Link unstyled href={continueHref}>
              {labels.continue}
            </Link>
          </Button>
        ) : null
      ) : null}
      {canResend ? (
        <ResendButton
          onResend={onResend}
          cooldown={resendCooldown}
          coolingAtStart={status === "pending"}
          labels={labels}
        />
      ) : null}
      {status !== "verified" && status !== "verifying" && (changeEmailHref || supportHref) ? (
        <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
          {changeEmailHref ? <Link href={changeEmailHref}>{labels.changeEmail}</Link> : null}
          {supportHref && status === "failed" ? (
            <Link href={supportHref}>{labels.support}</Link>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

export type SessionExpiredReason = "inactive" | "expired" | "elsewhere";

export interface SessionExpiredLabels {
  titles: Record<SessionExpiredReason, string>;
  descriptions: Record<SessionExpiredReason, string>;
  password: string;
  passwordRequired: string;
  submit: string;
  signIn: string;
  otherAccount: string;
}

export const defaultSessionExpiredLabels: SessionExpiredLabels = {
  titles: {
    inactive: "Locked while you were away",
    expired: "Your session has expired",
    elsewhere: "You were signed out",
  },
  descriptions: {
    inactive: "For your security, we lock the session after a while without activity.",
    expired: "Sign in again to pick up where you left off. Unsaved changes on this page are kept.",
    elsewhere: "Your account signed out from another device, or your password changed.",
  },
  password: "Password",
  passwordRequired: "Enter your password",
  submit: "Unlock",
  signIn: "Sign in again",
  otherAccount: "Not you? Sign in with another account",
};

export interface SessionUser {
  name: string;
  email?: string;
  avatarSrc?: string;
}

export interface SessionExpiredPageProps {
  reason?: SessionExpiredReason;
  /** Who was signed in. With `onUnlock`, they unlock with their password right here. */
  user?: SessionUser;
  /** Re-authenticates in place. Throw to show a message. */
  onUnlock?: (password: string) => void | Promise<void>;
  /** The full sign-in page, for another account or when there is no in-place unlock. */
  signInHref?: string;
  labels?: Partial<SessionExpiredLabels>;
  className?: string;
}

/** Shown when a session ends: unlock in place with a password, or sign in again. */
export function SessionExpiredPage({
  reason = "expired",
  user,
  onUnlock,
  signInHref,
  labels: labelsProp,
  className,
}: SessionExpiredPageProps) {
  const labels = { ...defaultSessionExpiredLabels, ...labelsProp };
  const titleId = useId();
  const [schema] = useState(() =>
    z.object({ password: z.string().min(1, labels.passwordRequired) }),
  );
  const form = useZodForm(schema, { defaultValues: { password: "" } });
  const unlockable = Boolean(onUnlock && user);

  return (
    <div data-slot="session-expired-page" className={cn("grid w-full gap-6", className)}>
      <div className="grid justify-items-center gap-4 text-center">
        {user ? (
          <span className="relative">
            <Avatar size="xl" className="ring-4 ring-primary-soft">
              {user.avatarSrc ? <AvatarImage src={user.avatarSrc} alt="" /> : null}
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <span
              aria-hidden="true"
              className="absolute -end-1 -bottom-1 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-surface [&_svg]:size-3.5"
            >
              <Lock />
            </span>
          </span>
        ) : null}
        <AuthHeader
          titleId={titleId}
          align="center"
          {...(user ? {} : { icon: <Lock /> })}
          title={labels.titles[reason]}
          description={labels.descriptions[reason]}
        />
        {user ? (
          <p className="grid text-sm">
            <span className="font-medium">{user.name}</span>
            {user.email ? <span className="text-muted-foreground">{user.email}</span> : null}
          </p>
        ) : null}
      </div>
      {unlockable ? (
        <Form
          form={form}
          aria-labelledby={titleId}
          className="grid gap-4"
          onSubmit={({ password }) => onUnlock?.(password)}
        >
          <AuthFormError />
          {/* Lets password managers match the saved login. */}
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={user?.email ?? user?.name ?? ""}
            readOnly
            hidden
          />
          <FormField
            control={form.control}
            name="password"
            label={labels.password}
            render={({ field }) => <PasswordInput autoComplete="current-password" {...field} />}
          />
          <FormSubmit fullWidth size="lg">
            {labels.submit}
          </FormSubmit>
        </Form>
      ) : signInHref ? (
        <Button size="lg" fullWidth asChild>
          <Link unstyled href={signInHref}>
            {labels.signIn}
          </Link>
        </Button>
      ) : null}
      {unlockable && signInHref ? (
        <p className="text-center text-sm">
          <Link href={signInHref}>{labels.otherAccount}</Link>
        </p>
      ) : null}
    </div>
  );
}

export type AuthErrorKind =
  "access-denied" | "link-expired" | "account-locked" | "provider" | "unknown";

export interface AuthErrorLabels {
  titles: Record<AuthErrorKind, string>;
  descriptions: Record<AuthErrorKind, string>;
  unlocksIn: (minutes: number) => string;
  unlocked: string;
  retry: string;
  signIn: string;
  support: string;
  details: string;
  code: string;
  reference: string;
  copy: string;
  copied: string;
}

export const defaultAuthErrorLabels: AuthErrorLabels = {
  titles: {
    "access-denied": "You don't have access",
    "link-expired": "This link has expired",
    "account-locked": "Account temporarily locked",
    provider: "Sign-in with your provider failed",
    unknown: "Something went wrong signing you in",
  },
  descriptions: {
    "access-denied":
      "Your account is signed in but isn't allowed here. Ask an administrator for access, or switch accounts.",
    "link-expired":
      "Sign-in and invitation links work once and for a limited time. Ask for a new one.",
    "account-locked": "Too many attempts. We locked sign-in for a while to keep your account safe.",
    provider:
      "The provider didn't confirm your identity. Try again, or use another way to sign in.",
    unknown: "It wasn't your fault. Try again in a moment.",
  },
  unlocksIn: (minutes) =>
    minutes <= 1 ? "Try again in under a minute." : `Try again in ${minutes} minutes.`,
  unlocked: "You can try again now.",
  retry: "Try again",
  signIn: "Back to sign in",
  support: "Contact support",
  details: "Technical details",
  code: "Error code",
  reference: "Reference",
  copy: "Copy details",
  copied: "Copied",
};

const errorIcons: Record<AuthErrorKind, ReactNode> = {
  "access-denied": <ShieldX />,
  "link-expired": <Link2Off />,
  "account-locked": <ShieldAlert />,
  provider: <TriangleAlert />,
  unknown: <CircleAlert />,
};

export interface AuthErrorPageProps {
  kind?: AuthErrorKind;
  /** Replace the kind's title or description. */
  title?: ReactNode;
  description?: ReactNode;
  /** A machine-readable code, such as "AUTH-403". */
  code?: string;
  /** A request or trace id support can look up. */
  reference?: string;
  /** For `account-locked`: when sign-in opens again. */
  unlockAt?: Date | number;
  onRetry?: () => void;
  signInHref?: string;
  supportHref?: string;
  labels?: Partial<AuthErrorLabels>;
  className?: string;
}

/** Explains why sign-in failed and what to do next, with copyable details for support. */
export function AuthErrorPage({
  kind = "unknown",
  title,
  description,
  code,
  reference,
  unlockAt,
  onRetry,
  signInHref,
  supportHref,
  labels: labelsProp,
  className,
}: AuthErrorPageProps) {
  const labels = { ...defaultAuthErrorLabels, ...labelsProp };
  const now = useNow(unlockAt === undefined ? 60_000 : 1000);
  const { copied, copy } = useCopyToClipboard();
  const unlockMs = unlockAt === undefined ? undefined : new Date(unlockAt).getTime() - now;
  const locked = unlockMs !== undefined && unlockMs > 0;
  const details = [
    code ? `${labels.code}: ${code}` : null,
    reference ? `${labels.reference}: ${reference}` : null,
  ].filter(Boolean);

  return (
    <div
      data-slot="auth-error-page"
      data-kind={kind}
      className={cn("grid w-full gap-6", className)}
    >
      <AuthHeader
        align="center"
        icon={errorIcons[kind]}
        title={title ?? labels.titles[kind]}
        description={description ?? labels.descriptions[kind]}
      />
      {unlockMs !== undefined ? (
        <p
          role="status"
          className={cn(
            "rounded-lg border px-3 py-2 text-center text-sm font-medium",
            locked
              ? "border-warning/30 bg-warning-soft text-warning-emphasis"
              : "border-success/30 bg-success-soft text-success-emphasis",
          )}
        >
          {locked ? labels.unlocksIn(Math.ceil(unlockMs / 60_000)) : labels.unlocked}
        </p>
      ) : null}
      <div className="grid gap-2">
        {onRetry ? (
          <Button size="lg" fullWidth onClick={onRetry} disabled={locked}>
            {labels.retry}
          </Button>
        ) : null}
        {signInHref ? (
          <Button size="lg" fullWidth variant={onRetry ? "outline" : "primary"} asChild>
            <Link unstyled href={signInHref}>
              {labels.signIn}
            </Link>
          </Button>
        ) : null}
      </div>
      {details.length > 0 ? (
        <details className="group rounded-lg border bg-muted/40 text-sm">
          <summary className="cursor-pointer rounded-lg px-3 py-2 font-medium outline-none select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring">
            {labels.details}
          </summary>
          <div className="grid gap-2 border-t px-3 py-3">
            <dl className="grid gap-1 font-mono text-xs">
              {code ? (
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">{labels.code}</dt>
                  <dd>{code}</dd>
                </div>
              ) : null}
              {reference ? (
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">{labels.reference}</dt>
                  <dd className="break-all">{reference}</dd>
                </div>
              ) : null}
            </dl>
            <Button
              variant="outline"
              size="sm"
              className="justify-self-start"
              startIcon={copied ? <Check /> : <Copy />}
              onClick={() => void copy(details.join("\n"))}
            >
              {copied ? labels.copied : labels.copy}
            </Button>
          </div>
        </details>
      ) : null}
      {supportHref ? (
        <p className="text-center text-sm">
          <Link href={supportHref}>{labels.support}</Link>
        </p>
      ) : null}
    </div>
  );
}
