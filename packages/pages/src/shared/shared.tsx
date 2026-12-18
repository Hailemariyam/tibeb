"use client";

import { Alert, AlertDescription } from "@tibeb-ui/feedback";
import { SUBMIT_ERROR_KEY } from "@tibeb-ui/forms";
import { useCountdown } from "@tibeb-ui/hooks";
import { Button } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useFormState } from "react-hook-form";

export interface AuthHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  /** An icon in a soft badge above the title. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Id for the heading, so a form can be named by it. */
  titleId?: string;
  align?: "start" | "center";
}

/** The title block of an authentication page. */
export function AuthHeader({
  icon,
  title,
  description,
  titleId,
  align = "start",
  className,
  ...props
}: AuthHeaderProps) {
  return (
    <div
      data-slot="auth-header"
      className={cn(
        "grid gap-2",
        align === "center" && "justify-items-center text-center",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="mb-2 grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary-emphasis shadow-xs ring-1 ring-primary/15 [&_svg]:size-6"
        >
          {icon}
        </span>
      ) : null}
      <h1
        id={titleId}
        className="font-heading text-2xl leading-tight font-semibold tracking-tight text-balance"
      >
        {title}
      </h1>
      {description ? (
        <p className="text-sm text-pretty text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

export interface AuthProvider {
  id: string;
  /** The provider's name, such as "Google". */
  label: string;
  /** The provider's mark; you supply it, so its use follows the provider's brand rules. */
  icon?: ReactNode;
  /** Starts the provider's sign-in, usually a redirect. A rejection shows its message. */
  onSelect: () => void | Promise<void>;
}

export interface AuthProviderButtonsProps {
  providers: readonly AuthProvider[];
  /** The button text for a provider. Defaults to "Continue with {label}". */
  label?: (provider: AuthProvider) => string;
  /** The divider between the providers and the form. Leave out for no divider. */
  divider?: ReactNode;
}

/** One button per sign-in provider, then an "or" divider. */
export function AuthProviderButtons({
  providers,
  label = (provider) => `Continue with ${provider.label}`,
  divider,
}: AuthProviderButtonsProps) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (providers.length === 0) return null;
  return (
    <div data-slot="auth-providers" className="grid gap-5">
      <div className={cn("grid gap-2", providers.length > 2 && "@xs:grid-cols-2")}>
        {providers.map((provider) => (
          <Button
            key={provider.id}
            type="button"
            variant="outline"
            fullWidth
            startIcon={provider.icon}
            loading={pending === provider.id}
            disabled={pending !== null && pending !== provider.id}
            onClick={async () => {
              setPending(provider.id);
              setError(null);
              try {
                await provider.onSelect();
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : String(caught));
              } finally {
                setPending(null);
              }
            }}
          >
            {label(provider)}
          </Button>
        ))}
      </div>
      <p role="alert" className="text-sm text-destructive-emphasis empty:hidden">
        {error}
      </p>
      {divider ? (
        <div
          role="separator"
          aria-orientation="horizontal"
          className="flex items-center gap-3 text-xs font-medium tracking-wide text-muted-foreground uppercase before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border"
        >
          {divider}
        </div>
      ) : null}
    </div>
  );
}

/** Inside a `Form`: the message `onSubmit` threw, as a destructive alert announced at once. */
export function AuthFormError() {
  const { errors } = useFormState();
  const key = SUBMIT_ERROR_KEY.split(".")[1]!;
  const message = errors.root?.[key]?.message;
  return (
    <div role="alert" className="empty:hidden">
      {message ? (
        <Alert tone="destructive">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}

export interface ResendLabels {
  resend: string;
  resendIn: (seconds: number) => string;
  sent: string;
  failed: string;
}

export interface ResendButtonProps {
  onResend: () => void | Promise<void>;
  /** Seconds to wait between sends. */
  cooldown: number;
  /** Start waiting at once, because something was just sent. Defaults to true. */
  coolingAtStart?: boolean;
  labels: ResendLabels;
  className?: string;
}

/** Sends again after a cooldown, and says what happened. */
export function ResendButton({
  onResend,
  cooldown,
  coolingAtStart = true,
  labels,
  className,
}: ResendButtonProps) {
  const countdown = useCountdown(coolingAtStart ? cooldown : 0);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  return (
    <div className={cn("grid justify-items-center gap-1", className)}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        loading={pending}
        disabled={countdown.active}
        onClick={async () => {
          setPending(true);
          setStatus(null);
          try {
            await onResend();
            setStatus({ tone: "success", text: labels.sent });
            countdown.start(cooldown);
          } catch (caught) {
            setStatus({
              tone: "error",
              text: caught instanceof Error && caught.message ? caught.message : labels.failed,
            });
          } finally {
            setPending(false);
          }
        }}
      >
        {countdown.active ? labels.resendIn(countdown.remaining) : labels.resend}
      </Button>
      <p
        role="status"
        className={cn(
          "text-xs empty:hidden",
          status?.tone === "error" ? "text-destructive-emphasis" : "text-success-emphasis",
        )}
      >
        {status?.text}
      </p>
    </div>
  );
}

/**
 * Hides most of an email address: "selam.bekele@example.com" → "se••••••••@example.com". Show it
 * to confirm where a message went without revealing the whole address.
 */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at <= 0) return email;
  const local = email.slice(0, at);
  const keep = local.length <= 3 ? 1 : 2;
  return `${local.slice(0, keep)}${"•".repeat(Math.max(3, local.length - keep))}${email.slice(at)}`;
}

/**
 * Hides all but the last digits of a phone number, keeping its spacing and an international
 * prefix: "+251 911 234 567" → "+251 ••• ••• 567".
 */
export function maskPhone(phone: string, visible = 3): string {
  const prefix = /^\+\d{1,3}(?=[\s-])/.exec(phone)?.[0] ?? "";
  const rest = phone.slice(prefix.length);
  const total = rest.replace(/\D/g, "").length;
  let seen = 0;
  return (
    prefix +
    rest.replace(/\d/g, (digit) => {
      seen += 1;
      return seen > total - visible ? digit : "•";
    })
  );
}

/**
 * Returns a ref for a form whose field is disabled while a code is checked. Disabling a focused
 * field drops focus, so after a failed attempt this puts it back in the first enabled field,
 * ready for the next try.
 */
export function useRefocusOnError<T extends HTMLElement>(error: string | null) {
  const container = useRef<T>(null);
  useEffect(() => {
    if (!error) return;
    container.current
      ?.querySelector<HTMLElement>("input:not([type='hidden']):not(:disabled)")
      ?.focus();
  }, [error]);
  return container;
}
