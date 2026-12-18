"use client";

import { OTPInput } from "@tibeb-ui/forms";
import { Button, Checkbox, Field, FieldError, FieldLabel, Input, Label, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { CircleCheck, KeyRound, MessageSquareText, ShieldCheck, Smartphone } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  AuthHeader,
  ResendButton,
  useRefocusOnError,
  type ResendLabels,
} from "../shared/shared.js";

function errorMessage(caught: unknown, fallback: string) {
  return caught instanceof Error && caught.message ? caught.message : fallback;
}

/** A code field that verifies when full, clears on a wrong code and shows the error. */
function useCodeVerification(
  verify: (code: string) => void | Promise<void>,
  fallbackError: string,
) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);
  const submit = async (value: string) => {
    if (pending || verified) return;
    setPending(true);
    setError(null);
    try {
      await verify(value);
      setVerified(true);
    } catch (caught) {
      setError(errorMessage(caught, fallbackError));
      setCode("");
    } finally {
      setPending(false);
    }
  };
  return { code, setCode, error, setError, pending, verified, submit };
}

export interface OtpVerificationLabels extends ResendLabels {
  title: string;
  description: (destination: string) => string;
  code: string;
  submit: string;
  verified: string;
  incorrect: string;
  changeDestination: string;
}

export const defaultOtpVerificationLabels: OtpVerificationLabels = {
  title: "Enter the code",
  description: (destination) => `We sent a 6-digit code to ${destination}.`,
  code: "Verification code",
  submit: "Verify",
  verified: "Verified",
  incorrect: "That code didn't work. Check it and try again.",
  changeDestination: "Use a different number",
  resend: "Send a new code",
  resendIn: (seconds) => `New code in ${seconds}s`,
  sent: "We sent a new code.",
  failed: "We couldn't send a code. Try again.",
};

export interface OtpVerificationPageProps {
  /** Where the code went, already masked if needed (see `maskPhone`, `maskEmail`). */
  destination: string;
  /** Checks the code. Throw to clear the field and show the message. */
  onVerify: (code: string) => void | Promise<void>;
  onResend?: () => void | Promise<void>;
  /** Characters in the code. Defaults to 6. */
  length?: number;
  /** Seconds before a new code can be sent. Defaults to 30. */
  resendCooldown?: number;
  changeDestinationHref?: string;
  /** `sms` or `email`, for the icon. Defaults to `sms`. */
  channel?: "sms" | "email";
  labels?: Partial<OtpVerificationLabels>;
  className?: string;
}

/** Verifies a one-time code sent by text or email, with autofill, paste and resend. */
export function OtpVerificationPage({
  destination,
  onVerify,
  onResend,
  length = 6,
  resendCooldown = 30,
  changeDestinationHref,
  channel = "sms",
  labels: labelsProp,
  className,
}: OtpVerificationPageProps) {
  const labels = { ...defaultOtpVerificationLabels, ...labelsProp };
  const state = useCodeVerification(onVerify, labels.incorrect);
  const form = useRefocusOnError<HTMLFormElement>(state.error);
  const groups = length === 6 ? [3, 3] : undefined;
  return (
    <div data-slot="otp-verification-page" className={cn("grid w-full gap-6", className)}>
      <AuthHeader
        align="center"
        icon={channel === "sms" ? <MessageSquareText /> : <ShieldCheck />}
        title={labels.title}
        description={labels.description(destination)}
      />
      <form
        ref={form}
        className="grid justify-items-center gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (state.code.length === length) void state.submit(state.code);
        }}
      >
        <Field invalid={Boolean(state.error)} className="justify-items-center">
          <FieldLabel className="sr-only">{labels.code}</FieldLabel>
          <OTPInput
            length={length}
            size="lg"
            value={state.code}
            onValueChange={(value) => {
              state.setCode(value);
              if (state.error) state.setError(null);
            }}
            onComplete={(value) => void state.submit(value)}
            disabled={state.pending || state.verified}
            {...(groups ? { groups } : {})}
          />
          <FieldError role="alert" className="text-center">
            {state.error}
          </FieldError>
        </Field>
        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={state.pending}
          disabled={state.verified || state.code.length < length}
          startIcon={state.verified ? <CircleCheck /> : undefined}
        >
          {state.verified ? labels.verified : labels.submit}
        </Button>
      </form>
      {onResend && !state.verified ? (
        <ResendButton onResend={onResend} cooldown={resendCooldown} labels={labels} />
      ) : null}
      {changeDestinationHref ? (
        <p className="text-center text-sm">
          <Link href={changeDestinationHref}>{labels.changeDestination}</Link>
        </p>
      ) : null}
    </div>
  );
}

/** How the second factor is given. */
export type TwoFactorMethod = "app" | "sms" | "backup";

export interface TwoFactorValues {
  method: TwoFactorMethod;
  code: string;
  trustDevice: boolean;
}

export interface TwoFactorLabels extends ResendLabels {
  title: string;
  descriptions: Record<TwoFactorMethod, (destination?: string) => string>;
  code: string;
  backupCode: string;
  backupHint: string;
  submit: string;
  verified: string;
  incorrect: string;
  trustDevice: (days: number) => string;
  otherMethods: string;
  switchTo: Record<TwoFactorMethod, (destination?: string) => string>;
  recovery: string;
}

export const defaultTwoFactorLabels: TwoFactorLabels = {
  title: "Two-step verification",
  descriptions: {
    app: () => "Open your authenticator app and enter the 6-digit code for this account.",
    sms: (destination) => `Enter the 6-digit code we texted to ${destination ?? "your phone"}.`,
    backup: () => "Enter one of the backup codes you saved when you set up two-step verification.",
  },
  code: "Verification code",
  backupCode: "Backup code",
  backupHint: "Each code works once, such as 4F7K-29QX.",
  submit: "Verify",
  verified: "Verified",
  incorrect: "That code didn't work. Check it and try again.",
  trustDevice: (days) => `Don't ask again on this device for ${days} days`,
  otherMethods: "Other ways to verify",
  switchTo: {
    app: () => "Use your authenticator app",
    sms: (destination) => `Text a code to ${destination ?? "your phone"}`,
    backup: () => "Use a backup code",
  },
  recovery: "Lost access to every method?",
  resend: "Text a new code",
  resendIn: (seconds) => `New code in ${seconds}s`,
  sent: "We texted a new code.",
  failed: "We couldn't text a code. Try again.",
};

const methodIcons: Record<TwoFactorMethod, ReactNode> = {
  app: <Smartphone />,
  sms: <MessageSquareText />,
  backup: <KeyRound />,
};

export interface TwoFactorPageProps {
  /** Checks the code. Throw to show the message. */
  onVerify: (values: TwoFactorValues) => void | Promise<void>;
  /** The methods this account has, the first shown first. Defaults to app and backup codes. */
  methods?: readonly TwoFactorMethod[];
  /** The masked phone number for `sms`. */
  smsDestination?: string;
  /** Sends a text when switching to `sms` and when asked again. */
  onSendSms?: () => void | Promise<void>;
  resendCooldown?: number;
  /** Offer to remember this device for this many days; 0 hides the option. Defaults to 30. */
  trustDays?: number;
  /** Account recovery, for people who lost every method. */
  recoveryHref?: string;
  labels?: Partial<TwoFactorLabels>;
  className?: string;
}

/** The second sign-in step: an authenticator or texted code, or a backup code. */
export function TwoFactorPage({
  onVerify,
  methods = ["app", "backup"],
  smsDestination,
  onSendSms,
  resendCooldown = 30,
  trustDays = 30,
  recoveryHref,
  labels: labelsProp,
  className,
}: TwoFactorPageProps) {
  const labels = { ...defaultTwoFactorLabels, ...labelsProp };
  const [method, setMethod] = useState<TwoFactorMethod>(methods[0] ?? "app");
  const [trustDevice, setTrustDevice] = useState(false);
  const [backup, setBackup] = useState("");
  const trustId = useId();
  const state = useCodeVerification(
    (code) => onVerify({ method, code, trustDevice }),
    labels.incorrect,
  );
  const form = useRefocusOnError<HTMLFormElement>(state.error);

  // The chosen method's button leaves the list, so move focus into the new code field.
  const body = useRef<HTMLDivElement>(null);
  const switched = useRef(false);
  useEffect(() => {
    if (!switched.current) return;
    body.current?.querySelector("input")?.focus();
  }, [method]);

  const switchMethod = (next: TwoFactorMethod) => {
    switched.current = true;
    setMethod(next);
    state.setCode("");
    state.setError(null);
    setBackup("");
    if (next === "sms") void onSendSms?.();
  };
  const submitBackup = (event: FormEvent) => {
    event.preventDefault();
    const code = backup.replace(/\s/g, "").toUpperCase();
    if (!code) {
      state.setError(labels.backupHint);
      return;
    }
    void state.submit(code);
  };

  return (
    <div data-slot="two-factor-page" className={cn("grid w-full gap-6", className)}>
      <AuthHeader
        align="center"
        icon={methodIcons[method]}
        title={labels.title}
        description={labels.descriptions[method](smsDestination)}
      />
      <div ref={body} className="contents">
        {method === "backup" ? (
          <form ref={form} className="grid gap-4" onSubmit={submitBackup} noValidate>
            <Field invalid={Boolean(state.error)}>
              <FieldLabel>{labels.backupCode}</FieldLabel>
              <Input
                value={backup}
                onChange={(event) => {
                  setBackup(event.target.value);
                  if (state.error) state.setError(null);
                }}
                autoComplete="one-time-code"
                autoCapitalize="characters"
                spellCheck={false}
                className="font-mono tracking-widest uppercase"
                disabled={state.pending || state.verified}
              />
              <FieldError role="alert">{state.error}</FieldError>
            </Field>
            <TrustDevice
              id={trustId}
              days={trustDays}
              checked={trustDevice}
              onChange={setTrustDevice}
              label={labels.trustDevice}
            />
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={state.pending}
              disabled={state.verified}
              startIcon={state.verified ? <CircleCheck /> : undefined}
            >
              {state.verified ? labels.verified : labels.submit}
            </Button>
          </form>
        ) : (
          <form
            ref={form}
            className="grid justify-items-center gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (state.code.length === 6) void state.submit(state.code);
            }}
          >
            <Field invalid={Boolean(state.error)} className="justify-items-center">
              <FieldLabel className="sr-only">{labels.code}</FieldLabel>
              <OTPInput
                key={method}
                size="lg"
                groups={[3, 3]}
                value={state.code}
                onValueChange={(value) => {
                  state.setCode(value);
                  if (state.error) state.setError(null);
                }}
                onComplete={(value) => void state.submit(value)}
                disabled={state.pending || state.verified}
              />
              <FieldError role="alert" className="text-center">
                {state.error}
              </FieldError>
            </Field>
            <TrustDevice
              id={trustId}
              days={trustDays}
              checked={trustDevice}
              onChange={setTrustDevice}
              label={labels.trustDevice}
            />
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={state.pending}
              disabled={state.verified || state.code.length < 6}
              startIcon={state.verified ? <CircleCheck /> : undefined}
            >
              {state.verified ? labels.verified : labels.submit}
            </Button>
          </form>
        )}
      </div>
      {method === "sms" && onSendSms && !state.verified ? (
        <ResendButton onResend={onSendSms} cooldown={resendCooldown} labels={labels} />
      ) : null}
      {methods.length > 1 ? (
        <nav aria-label={labels.otherMethods} className="grid gap-1 border-t pt-4">
          <p className="text-center text-xs font-medium text-muted-foreground">
            {labels.otherMethods}
          </p>
          {methods
            .filter((other) => other !== method)
            .map((other) => (
              <Button
                key={other}
                type="button"
                variant="ghost"
                size="sm"
                startIcon={methodIcons[other]}
                onClick={() => switchMethod(other)}
              >
                {labels.switchTo[other](smsDestination)}
              </Button>
            ))}
        </nav>
      ) : null}
      {recoveryHref ? (
        <p className="text-center text-sm">
          <Link href={recoveryHref}>{labels.recovery}</Link>
        </p>
      ) : null}
    </div>
  );
}

function TrustDevice({
  id,
  days,
  checked,
  onChange,
  label,
}: {
  id: string;
  days: number;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: (days: number) => string;
}) {
  if (days <= 0) return null;
  return (
    <div className="flex items-center gap-2 justify-self-start">
      <Checkbox id={id} checked={checked} onCheckedChange={(next) => onChange(next === true)} />
      <Label htmlFor={id} className="font-normal">
        {label(days)}
      </Label>
    </div>
  );
}
