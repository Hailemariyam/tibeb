"use client";

import { toast } from "@tibeb-ui/feedback";
import {
  checkPassword,
  defaultPasswordRules,
  FormField,
  PasswordInput,
  PasswordStrength,
  type PasswordRule,
  type PasswordStrengthLabels,
} from "@tibeb-ui/forms";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import { Badge, Button } from "@tibeb-ui/ui";
import { formatRelativeTime } from "@tibeb-ui/utils";
import { Laptop, ShieldCheck, ShieldOff, Smartphone, Tablet } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";
import { toDate, type DateInput } from "../website/shared.js";
import {
  SettingsCard,
  SettingsForm,
  type SettingsFormApi,
  type SettingsFormLabels,
} from "./settings-blocks.js";

export interface PasswordChangeValues {
  currentPassword: string;
  newPassword: string;
}

export interface PasswordChangeLabels extends Partial<SettingsFormLabels> {
  title: string;
  description: string;
  current: string;
  currentRequired: string;
  next: string;
  nextInvalid: string;
  confirm: string;
  confirmRequired: string;
  mismatch: string;
  sameAsCurrent: string;
  submit: string;
  changed: string;
  strength?: Partial<PasswordStrengthLabels>;
}

export const defaultPasswordChangeLabels: PasswordChangeLabels = {
  title: "Password",
  description: "Use a passphrase you don't use anywhere else.",
  current: "Current password",
  currentRequired: "Enter your current password",
  next: "New password",
  nextInvalid: "Meet every requirement below",
  confirm: "Confirm new password",
  confirmRequired: "Enter the new password again",
  mismatch: "The passwords don't match",
  sameAsCurrent: "Choose a password you haven't used here",
  submit: "Change password",
  changed: "Password changed",
};

export interface PasswordChangeFormProps {
  /** Changes the password. Throw an Error, such as "The current password is wrong", to show it. */
  onChangePassword: (values: PasswordChangeValues) => Promise<void> | void;
  passwordRules?: readonly PasswordRule[];
  /** Beside the button, such as "Last changed 3 months ago". */
  footerNote?: ReactNode;
  labels?: Partial<PasswordChangeLabels>;
  className?: string;
}

function passwordSchema(labels: PasswordChangeLabels, rules: readonly PasswordRule[]) {
  return z
    .object({
      currentPassword: z.string().min(1, labels.currentRequired),
      newPassword: z
        .string()
        .refine((value) => checkPassword(value, rules).valid, labels.nextInvalid),
      confirm: z.string().min(1, labels.confirmRequired),
    })
    .refine((values) => values.newPassword === values.confirm, {
      path: ["confirm"],
      message: labels.mismatch,
    })
    .refine((values) => values.newPassword !== values.currentPassword, {
      path: ["newPassword"],
      message: labels.sameAsCurrent,
    });
}

type PasswordForm = SettingsFormApi<ReturnType<typeof passwordSchema>>;

/** Changes the password: the current one, a new one with a strength meter, and a confirmation. */
export function PasswordChangeForm({
  onChangePassword,
  passwordRules = defaultPasswordRules,
  footerNote,
  labels: labelsProp,
  className,
}: PasswordChangeFormProps) {
  const labels = { ...defaultPasswordChangeLabels, ...labelsProp };
  const [schema] = useState(() => passwordSchema(labels, passwordRules));
  const [empty] = useState(() => ({ currentPassword: "", newPassword: "", confirm: "" }));

  return (
    <SettingsForm
      title={labels.title}
      description={labels.description}
      schema={schema}
      values={empty}
      clearOnSave
      onSave={async ({ currentPassword, newPassword }) => {
        await onChangePassword({ currentPassword, newPassword });
        return labels.changed;
      }}
      labels={{ ...labels, save: labels.submit }}
      {...(footerNote ? { footerNote } : {})}
      {...(className ? { className } : {})}
    >
      {(form) => (
        <div className="grid max-w-md gap-4">
          <FormField
            control={form.control}
            name="currentPassword"
            label={labels.current}
            render={({ field }) => <PasswordInput autoComplete="current-password" {...field} />}
          />
          <div className="grid gap-2.5">
            <FormField
              control={form.control}
              name="newPassword"
              label={labels.next}
              render={({ field }) => <PasswordInput autoComplete="new-password" {...field} />}
            />
            <NewPasswordStrength
              control={form.control}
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
        </div>
      )}
    </SettingsForm>
  );
}

function NewPasswordStrength({
  control,
  rules,
  labels,
}: {
  control: PasswordForm["control"];
  rules: readonly PasswordRule[];
  labels?: Partial<PasswordStrengthLabels>;
}) {
  const value = useWatch({ control, name: "newPassword" }) ?? "";
  return <PasswordStrength value={value} rules={rules} {...(labels ? { labels } : {})} />;
}

export interface TwoFactorCardLabels {
  title: string;
  description: string;
  on: string;
  off: string;
  method: (method: string) => string;
  recoveryCodesLeft: (count: number) => string;
  enable: string;
  disable: string;
  disableTitle: string;
  disableDescription: string;
  disabled: string;
  recoveryCodes: string;
}

export const defaultTwoFactorCardLabels: TwoFactorCardLabels = {
  title: "Two-step verification",
  description: "Ask for a code from your phone when you sign in on a new device.",
  on: "On",
  off: "Off",
  method: (method) => `Codes come from ${method}.`,
  recoveryCodesLeft: (count) =>
    `${String(count)} recovery ${count === 1 ? "code" : "codes"} left for when your phone isn't with you.`,
  enable: "Turn on",
  disable: "Turn off",
  disableTitle: "Turn off two-step verification?",
  disableDescription: "Anyone with your password could then sign in to your account.",
  disabled: "Two-step verification is off",
  recoveryCodes: "Recovery codes",
};

export interface TwoFactorCardProps {
  enabled: boolean;
  /** Where codes come from: "an authenticator app", "SMS to +251 9•• ••• 412". */
  method?: string;
  recoveryCodesLeft?: number;
  /** Starts setup: open your own setup page or dialog (QR code, first code). */
  onEnable: () => unknown;
  /** Turns it off after confirmation. Throw an Error to show it in the dialog. */
  onDisable: () => unknown;
  /** Shows or creates recovery codes. */
  onRecoveryCodes?: () => unknown;
  labels?: Partial<TwoFactorCardLabels>;
  className?: string;
}

/** Whether two-step verification is on, with the way to turn it on or off. */
export function TwoFactorCard({
  enabled,
  method,
  recoveryCodesLeft,
  onEnable,
  onDisable,
  onRecoveryCodes,
  labels: labelsProp,
  className,
}: TwoFactorCardProps) {
  const labels = { ...defaultTwoFactorCardLabels, ...labelsProp };
  const [confirmOff, setConfirmOff] = useState(false);
  return (
    <SettingsCard
      title={labels.title}
      description={labels.description}
      {...(className ? { className } : {})}
      actions={
        <Badge tone={enabled ? "success" : "neutral"}>
          {enabled ? <ShieldCheck aria-hidden="true" /> : <ShieldOff aria-hidden="true" />}
          {enabled ? labels.on : labels.off}
        </Badge>
      }
      footer={
        <>
          {enabled && onRecoveryCodes ? (
            <Button variant="outline" onClick={() => void onRecoveryCodes()}>
              {labels.recoveryCodes}
            </Button>
          ) : null}
          {/* One button that changes its label, so focus stays on it after turning off. */}
          <Button
            variant={enabled ? "outline" : "primary"}
            onClick={() => (enabled ? setConfirmOff(true) : void onEnable())}
          >
            {enabled ? labels.disable : labels.enable}
          </Button>
          <ConfirmDialog
            open={confirmOff}
            onOpenChange={setConfirmOff}
            tone="destructive"
            title={labels.disableTitle}
            description={labels.disableDescription}
            confirmLabel={labels.disable}
            onConfirm={async () => {
              await onDisable();
              toast.success(labels.disabled);
            }}
          />
        </>
      }
    >
      {enabled && (method || recoveryCodesLeft !== undefined) ? (
        <div className="grid gap-1 text-sm text-muted-foreground">
          {method ? <p>{labels.method(method)}</p> : null}
          {recoveryCodesLeft !== undefined ? (
            <p>{labels.recoveryCodesLeft(recoveryCodesLeft)}</p>
          ) : null}
        </div>
      ) : null}
    </SettingsCard>
  );
}

export interface AccountSession {
  id: string;
  /** "Chrome on Windows", "Kuraz app on iPhone". */
  device: string;
  kind?: "desktop" | "mobile" | "tablet";
  /** "Addis Ababa, Ethiopia". */
  location?: string;
  lastActive: DateInput;
  /** The session reading this page. It can't be signed out here. */
  current?: boolean;
}

export interface SessionListLabels {
  title: string;
  description: string;
  current: string;
  active: (relative: string) => string;
  activeNow: string;
  signOut: string;
  signOutDevice: (device: string) => string;
  signedOut: (device: string) => string;
  signOutOthers: string;
  signOutOthersTitle: string;
  signOutOthersDescription: string;
  signedOutOthers: string;
  failed: string;
}

export const defaultSessionListLabels: SessionListLabels = {
  title: "Signed-in devices",
  description: "Sign out anywhere you don't recognize, then change your password.",
  current: "This device",
  active: (relative) => `Active ${relative}`,
  activeNow: "Active now",
  signOut: "Sign out",
  signOutDevice: (device) => `Sign out ${device}`,
  signedOut: (device) => `Signed out ${device}`,
  signOutOthers: "Sign out of all other devices",
  signOutOthersTitle: "Sign out of all other devices?",
  signOutOthersDescription: "You'll stay signed in here. Other devices will ask for your password.",
  signedOutOthers: "Signed out of all other devices",
  failed: "That didn't work. Try again.",
};

export interface SessionListProps {
  sessions: readonly AccountSession[];
  /** Signs a session out; remove it from `sessions` afterwards. Throw an Error to show it. */
  onRevoke?: (session: AccountSession) => Promise<void> | void;
  /** Signs out every session but the current one. */
  onRevokeOthers?: () => Promise<void> | void;
  /** The reference time for "Active 5 minutes ago". Defaults to now. */
  now?: Date;
  locale?: string;
  labels?: Partial<SessionListLabels>;
  className?: string;
}

const deviceIcons = { desktop: Laptop, mobile: Smartphone, tablet: Tablet } as const;

/** The devices signed in to the account, with a way to sign each one out. */
export function SessionList({
  sessions,
  onRevoke,
  onRevokeOthers,
  now,
  locale,
  labels: labelsProp,
  className,
}: SessionListProps) {
  const labels = { ...defaultSessionListLabels, ...labelsProp };
  const [pending, setPending] = useState<string | null>(null);
  const [fallbackNow] = useState(() => new Date());
  const list = useRef<HTMLUListElement>(null);
  const reference = now ?? fallbackNow;
  const others = sessions.filter((session) => !session.current);

  async function revoke(session: AccountSession) {
    if (!onRevoke) return;
    setPending(session.id);
    try {
      await onRevoke(session);
      toast.success(labels.signedOut(session.device));
      // Its row is gone with the button that had focus.
      list.current?.focus();
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : labels.failed);
    } finally {
      setPending(null);
    }
  }

  return (
    <SettingsCard
      title={labels.title}
      description={labels.description}
      {...(className ? { className } : {})}
      {...(onRevokeOthers && others.length > 0
        ? {
            footer: (
              <ConfirmDialog
                tone="destructive"
                trigger={<Button variant="outline">{labels.signOutOthers}</Button>}
                title={labels.signOutOthersTitle}
                description={labels.signOutOthersDescription}
                confirmLabel={labels.signOutOthers}
                onConfirm={async () => {
                  await onRevokeOthers();
                  toast.success(labels.signedOutOthers);
                }}
                onCloseAutoFocus={(event) => {
                  // The button goes away with the other sessions.
                  event.preventDefault();
                  list.current?.focus();
                }}
              />
            ),
          }
        : {})}
    >
      <ul
        ref={list}
        tabIndex={-1}
        aria-label={labels.title}
        className="grid divide-y rounded-lg border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {sessions.map((session) => {
          const Icon = deviceIcons[session.kind ?? "desktop"];
          const lastActive = toDate(session.lastActive);
          const recent = reference.getTime() - lastActive.getTime() < 120_000;
          return (
            <li key={session.id} className="flex items-start gap-3 px-4 py-3">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4"
              >
                <Icon />
              </span>
              {/* The button wraps under the text on narrow cards, beside the icon. */}
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="grid min-w-0 flex-1 basis-48 gap-0.5 text-sm">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                    {session.device}
                    {session.current ? <Badge tone="success">{labels.current}</Badge> : null}
                  </p>
                  <p className="text-muted-foreground">
                    {[
                      session.location,
                      session.current || recent
                        ? labels.activeNow
                        : labels.active(formatRelativeTime(lastActive, { now: reference, locale })),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {onRevoke && !session.current ? (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={labels.signOutDevice(session.device)}
                    loading={pending === session.id}
                    onClick={() => void revoke(session)}
                  >
                    {labels.signOut}
                  </Button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </SettingsCard>
  );
}
