"use client";

import { Alert, AlertDescription, AlertTitle } from "@tibeb-ui/feedback";
import { OTPInput } from "@tibeb-ui/forms";
import { Stepper } from "@tibeb-ui/navigation";
import {
  Button,
  Field,
  FieldError,
  FieldLabel,
  Input,
  Label,
  Link,
  RadioGroup,
  RadioGroupItem,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  ArrowLeft,
  CircleCheck,
  KeyRound,
  Mail,
  MessageSquareText,
  Smartphone,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  AuthHeader,
  ResendButton,
  useRefocusOnError,
  type ResendLabels,
} from "../shared/shared.js";

export type RecoveryMethodKind = "email" | "sms" | "authenticator" | "backup-code";

export interface RecoveryOption {
  id: string;
  kind: RecoveryMethodKind;
  /** What people see, already masked: "Email to se•••@example.com". */
  label: string;
  description?: string;
}

export interface AccountRecoveryLabels extends ResendLabels {
  title: string;
  description: string;
  steps: [string, string, string];
  identifier: string;
  identifierRequired: string;
  find: string;
  chooseTitle: string;
  chooseDescription: string;
  noOptionsTitle: string;
  noOptionsDescription: string;
  sendCode: string;
  useMethod: string;
  verifyTitle: string;
  verifyDescription: (option: RecoveryOption) => string;
  code: string;
  backupCode: string;
  verify: string;
  incorrect: string;
  back: string;
  doneTitle: string;
  doneDescription: string;
  done: string;
  support: string;
  backToLogin: string;
  failed: string;
}

export const defaultAccountRecoveryLabels: AccountRecoveryLabels = {
  title: "Recover your account",
  description: "We'll confirm it's you, then you can choose a new password.",
  steps: ["Find account", "Choose a method", "Verify"],
  identifier: "Email, phone or username",
  identifierRequired: "Enter the email, phone number or username on the account",
  find: "Continue",
  chooseTitle: "How should we confirm it's you?",
  chooseDescription: "Pick a method you can use right now.",
  noOptionsTitle: "We can't confirm it's you here",
  noOptionsDescription:
    "Either there's no account with those details, or it has no recovery method set up. Our support team can help.",
  sendCode: "Send code",
  useMethod: "Continue",
  verifyTitle: "Enter your code",
  verifyDescription: (option) =>
    option.kind === "backup-code"
      ? "Enter one of the backup codes you saved."
      : option.kind === "authenticator"
        ? "Enter the 6-digit code from your authenticator app."
        : `Enter the 6-digit code we sent: ${option.label}.`,
  code: "Verification code",
  backupCode: "Backup code",
  verify: "Verify",
  incorrect: "That code didn't work. Check it and try again.",
  back: "Back",
  doneTitle: "It's you",
  doneDescription: "Identity confirmed. Choose a new password to get back in.",
  done: "Choose a new password",
  support: "Contact support",
  backToLogin: "Back to sign in",
  failed: "Something went wrong. Try again.",
  resend: "Send a new code",
  resendIn: (seconds) => `New code in ${seconds}s`,
  sent: "We sent a new code.",
};

const methodIcons: Record<RecoveryMethodKind, ReactNode> = {
  email: <Mail />,
  sms: <MessageSquareText />,
  authenticator: <Smartphone />,
  "backup-code": <KeyRound />,
};

const sendsCode = (option: RecoveryOption) => option.kind === "email" || option.kind === "sms";

export interface AccountRecoveryPageProps {
  /**
   * Looks the account up and returns the ways it can be recovered, masked. Return an empty list,
   * rather than an error, when there is no account, so the page never confirms who has one.
   */
  onFindAccount: (
    identifier: string,
  ) => readonly RecoveryOption[] | Promise<readonly RecoveryOption[]>;
  /** Sends a code for email and text options. */
  onSendCode: (option: RecoveryOption) => void | Promise<void>;
  /** Checks the code. Throw to show the message. */
  onVerify: (option: RecoveryOption, code: string) => void | Promise<void>;
  /** After verification, such as going to `ResetPasswordPage` with a token. */
  onComplete?: () => void;
  completeHref?: string;
  loginHref?: string;
  supportHref?: string;
  resendCooldown?: number;
  labels?: Partial<AccountRecoveryLabels>;
  className?: string;
}

type Step = "find" | "choose" | "verify" | "done";

function message(caught: unknown, fallback: string) {
  return caught instanceof Error && caught.message ? caught.message : fallback;
}

/**
 * Recovers an account in three steps: find it, choose a recovery method, and enter the code.
 * Each step's heading takes focus, so screen reader users hear where they are.
 */
export function AccountRecoveryPage({
  onFindAccount,
  onSendCode,
  onVerify,
  onComplete,
  completeHref,
  loginHref,
  supportHref,
  resendCooldown = 30,
  labels: labelsProp,
  className,
}: AccountRecoveryPageProps) {
  const labels = { ...defaultAccountRecoveryLabels, ...labelsProp };
  const [step, setStep] = useState<Step>("find");
  const [identifier, setIdentifier] = useState("");
  const [options, setOptions] = useState<readonly RecoveryOption[]>([]);
  const [chosen, setChosen] = useState<string>("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const codeForm = useRefocusOnError<HTMLFormElement>(step === "verify" ? error : null);
  const identifierId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const option = options.find((entry) => entry.id === chosen);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  const run = async (action: () => Promise<void>) => {
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(message(caught, labels.failed));
    } finally {
      setPending(false);
    }
  };

  const find = (event: FormEvent) => {
    event.preventDefault();
    const value = identifier.trim();
    if (!value) {
      setError(labels.identifierRequired);
      return;
    }
    void run(async () => {
      const found = await onFindAccount(value);
      setOptions(found);
      setChosen(found[0]?.id ?? "");
      setStep("choose");
    });
  };

  const choose = (event: FormEvent) => {
    event.preventDefault();
    if (!option) return;
    void run(async () => {
      if (sendsCode(option)) await onSendCode(option);
      setCode("");
      setStep("verify");
    });
  };

  const verify = (value: string) => {
    if (!option || pending) return;
    void run(async () => {
      try {
        await onVerify(option, value);
      } catch (caught) {
        setCode("");
        throw caught;
      }
      setStep("done");
    });
  };

  const stepIndex = { find: 0, choose: 1, verify: 2, done: 3 }[step];
  const stepHeading = (title: string, description: ReactNode) => (
    <div className="grid gap-1">
      <h2 ref={heading} tabIndex={-1} className="font-heading text-lg font-semibold outline-none">
        {title}
      </h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
  const back = (to: Step) => (
    <Button
      type="button"
      variant="ghost"
      startIcon={<ArrowLeft className="rtl:rotate-180" />}
      onClick={() => {
        setError(null);
        setStep(to);
      }}
    >
      {labels.back}
    </Button>
  );

  return (
    <div
      data-slot="account-recovery-page"
      data-step={step}
      className={cn("grid w-full gap-6", className)}
    >
      <AuthHeader icon={<KeyRound />} title={labels.title} description={labels.description} />
      <Stepper
        aria-label={labels.title}
        current={stepIndex}
        steps={labels.steps.map((title) => ({ title }))}
      />

      {step === "find" ? (
        <form className="grid gap-4" onSubmit={find} noValidate>
          <Field invalid={Boolean(error)}>
            <FieldLabel htmlFor={identifierId}>{labels.identifier}</FieldLabel>
            <Input
              id={identifierId}
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                if (error) setError(null);
              }}
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
            />
            <FieldError role="alert">{error}</FieldError>
          </Field>
          <Button type="submit" size="lg" fullWidth loading={pending}>
            {labels.find}
          </Button>
        </form>
      ) : null}

      {step === "choose" ? (
        <form className="grid gap-4" onSubmit={choose}>
          {options.length > 0 ? (
            <>
              {stepHeading(labels.chooseTitle, labels.chooseDescription)}
              <RadioGroup
                value={chosen}
                onValueChange={setChosen}
                aria-label={labels.chooseTitle}
                className="grid gap-2"
              >
                {options.map((entry) => (
                  <Label
                    key={entry.id}
                    htmlFor={`${identifierId}-${entry.id}`}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border bg-surface p-3 font-normal transition-colors hover:bg-muted/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft/50"
                  >
                    <RadioGroupItem id={`${identifierId}-${entry.id}`} value={entry.id} />
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4"
                    >
                      {methodIcons[entry.kind]}
                    </span>
                    <span className="grid">
                      <span className="font-medium">{entry.label}</span>
                      {entry.description ? (
                        <span className="text-xs text-muted-foreground">{entry.description}</span>
                      ) : null}
                    </span>
                  </Label>
                ))}
              </RadioGroup>
              <p role="alert" className="text-sm text-destructive-emphasis empty:hidden">
                {error}
              </p>
              <div className="flex flex-wrap-reverse items-center justify-between gap-2">
                {back("find")}
                <Button type="submit" loading={pending} disabled={!option}>
                  {option && sendsCode(option) ? labels.sendCode : labels.useMethod}
                </Button>
              </div>
            </>
          ) : (
            <>
              <Alert tone="warning">
                <AlertTitle>
                  <h2 ref={heading} tabIndex={-1} className="outline-none">
                    {labels.noOptionsTitle}
                  </h2>
                </AlertTitle>
                <AlertDescription>{labels.noOptionsDescription}</AlertDescription>
              </Alert>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {back("find")}
                {supportHref ? (
                  <Button variant="outline" asChild>
                    <Link unstyled href={supportHref}>
                      {labels.support}
                    </Link>
                  </Button>
                ) : null}
              </div>
            </>
          )}
        </form>
      ) : null}

      {step === "verify" && option ? (
        <form
          ref={codeForm}
          className="grid gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (code.trim()) verify(code.trim());
          }}
        >
          {stepHeading(labels.verifyTitle, labels.verifyDescription(option))}
          <Field invalid={Boolean(error)}>
            {option.kind === "backup-code" ? (
              <>
                <FieldLabel>{labels.backupCode}</FieldLabel>
                <Input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  autoComplete="one-time-code"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className="font-mono tracking-widest uppercase"
                />
              </>
            ) : (
              <>
                <FieldLabel className="sr-only">{labels.code}</FieldLabel>
                <OTPInput
                  size="lg"
                  groups={[3, 3]}
                  value={code}
                  onValueChange={(value) => {
                    setCode(value);
                    if (error) setError(null);
                  }}
                  onComplete={verify}
                  disabled={pending}
                />
              </>
            )}
            <FieldError role="alert">{error}</FieldError>
          </Field>
          {sendsCode(option) ? (
            <ResendButton
              onResend={() => onSendCode(option)}
              cooldown={resendCooldown}
              labels={labels}
            />
          ) : null}
          <div className="flex flex-wrap-reverse items-center justify-between gap-2">
            {back("choose")}
            <Button type="submit" loading={pending} disabled={!code.trim()}>
              {labels.verify}
            </Button>
          </div>
        </form>
      ) : null}

      {step === "done" ? (
        <div className="grid gap-4">
          <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success-soft p-4">
            <CircleCheck
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-success-emphasis"
            />
            <div className="grid gap-0.5">
              <h2
                ref={heading}
                tabIndex={-1}
                className="font-semibold text-success-emphasis outline-none"
              >
                {labels.doneTitle}
              </h2>
              <p className="text-sm">{labels.doneDescription}</p>
            </div>
          </div>
          {onComplete ? (
            <Button size="lg" fullWidth onClick={onComplete}>
              {labels.done}
            </Button>
          ) : completeHref ? (
            <Button size="lg" fullWidth asChild>
              <Link unstyled href={completeHref}>
                {labels.done}
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}

      {loginHref && step !== "done" ? (
        <p className="text-center text-sm">
          <Link href={loginHref}>{labels.backToLogin}</Link>
        </p>
      ) : null}
    </div>
  );
}
