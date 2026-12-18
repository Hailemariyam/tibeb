import { toast } from "@tibeb-ui/feedback";
import { Form, FormField, FormSubmit, OTPInput, useZodForm } from "@tibeb-ui/forms";
import { useConfirm } from "@tibeb-ui/overlays";
import { downloadFile } from "@tibeb-ui/tables";
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Label,
  Progress,
  Switch,
  type ProgressTone,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  CircleCheck,
  Circle,
  Copy,
  Download,
  KeyRound,
  Laptop,
  LogOut,
  Monitor,
  Smartphone,
  Tablet,
  type LucideIcon,
} from "lucide-react";
import { useId, useState } from "react";
import { z } from "zod";
import { timeAgo } from "../../lib/format.js";
import { useAdminStore } from "../../state/store.js";
import { Eyebrow, SaveStatus, SettingsCard, wait } from "./shared.js";

const requirements = [
  { id: "length", label: "At least 12 characters", test: (value: string) => value.length >= 12 },
  {
    id: "case",
    label: "Upper- and lowercase letters",
    test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
  { id: "number", label: "A number", test: (value: string) => /\d/.test(value) },
  {
    id: "symbol",
    label: "A symbol, such as ! or #",
    test: (value: string) => /[^A-Za-z0-9\s]/.test(value),
  },
] as const;

const strengths: ReadonlyArray<{ label: string; tone: ProgressTone }> = [
  { label: "Too weak", tone: "destructive" },
  { label: "Weak", tone: "destructive" },
  { label: "Fair", tone: "warning" },
  { label: "Good", tone: "primary" },
  { label: "Strong", tone: "success" },
];

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z
      .string()
      .refine(
        (value) => requirements.every((rule) => rule.test(value)),
        "Use at least 12 characters with upper- and lowercase letters, a number and a symbol",
      ),
    confirm: z.string().min(1, "Enter the new password again"),
  })
  .refine((values) => values.next === values.confirm, {
    path: ["confirm"],
    message: "The passwords don't match",
  })
  .refine((values) => values.next !== values.current, {
    path: ["next"],
    message: "Choose a password you haven't used here before",
  });

function ChangePassword() {
  const showId = useId();
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const form = useZodForm(passwordSchema, {
    defaultValues: { current: "", next: "", confirm: "" },
  });
  const next = form.watch("next");
  const met = requirements.filter((rule) => rule.test(next)).length;
  const strength = strengths[met]!;
  const type = show ? "text" : "password";

  return (
    <Form
      form={form}
      aria-label="Change password"
      onSubmit={async () => {
        await wait();
        form.reset();
        setSaved("Password changed. Other devices stay signed in.");
        toast.success("Password changed");
      }}
    >
      <SettingsCard
        title="Password"
        description="Use a long passphrase you don't use anywhere else."
        footer={
          <>
            <SaveStatus message={saved} className="me-auto" />
            <FormSubmit>Change password</FormSubmit>
          </>
        }
      >
        <div className="grid gap-5 @3xl/page:grid-cols-[minmax(0,1fr)_16rem] @3xl/page:gap-8">
          <div className="grid gap-5">
            <FormField
              control={form.control}
              name="current"
              label="Current password"
              required
              render={({ field }) => (
                <Input type={type} autoComplete="current-password" {...field} />
              )}
            />
            <FormField
              control={form.control}
              name="next"
              label="New password"
              required
              render={({ field }) => <Input type={type} autoComplete="new-password" {...field} />}
            />
            <FormField
              control={form.control}
              name="confirm"
              label="Confirm new password"
              required
              render={({ field }) => <Input type={type} autoComplete="new-password" {...field} />}
            />
            <div className="flex items-center gap-2">
              <Checkbox
                id={showId}
                checked={show}
                onCheckedChange={(checked) => setShow(checked === true)}
              />
              <Label htmlFor={showId}>Show passwords</Label>
            </div>
          </div>
          <div className="grid content-start gap-3 rounded-xl border bg-muted/40 p-4">
            <Eyebrow>Strength</Eyebrow>
            <Progress
              aria-label="Password strength"
              aria-valuetext={strength.label}
              value={(met / requirements.length) * 100}
              tone={strength.tone}
              size="sm"
            />
            <p className="text-sm font-medium" aria-live="polite">
              {next ? strength.label : "Start typing a new password"}
            </p>
            <ul className="grid gap-2 text-sm">
              {requirements.map((rule) => {
                const ok = rule.test(next);
                const Icon = ok ? CircleCheck : Circle;
                return (
                  <li
                    key={rule.id}
                    className={cn(
                      "flex items-center gap-2",
                      ok ? "text-success-emphasis" : "text-muted-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {rule.label}
                    <span className="sr-only">{ok ? ", met" : ", not met yet"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </SettingsCard>
    </Form>
  );
}

const SETUP_KEY = "AKSM 4XQ2 7HBN LP3D 9VW2";

/** A deterministic, QR-like pattern with the three finder squares: a sample, not a real code. */
function QrSample() {
  const size = 21;
  const finder = (row: number, col: number) => {
    const inBox = (r: number, c: number) => row >= r && row < r + 7 && col >= c && col < c + 7;
    const boxes: Array<[number, number]> = [
      [0, 0],
      [0, size - 7],
      [size - 7, 0],
    ];
    for (const [r, c] of boxes) {
      if (!inBox(r, c)) continue;
      const y = row - r;
      const x = col - c;
      const ring = y === 0 || y === 6 || x === 0 || x === 6;
      const core = y >= 2 && y <= 4 && x >= 2 && x <= 4;
      return ring || core;
    }
    return null;
  };
  const cells = Array.from({ length: size * size }, (_, index) => {
    const row = Math.floor(index / size);
    const col = index % size;
    const fixed = finder(row, col);
    if (fixed !== null) return fixed;
    return ((row * 31 + col * 17 + row * col) % 7) % 3 === 0;
  });
  return (
    <div
      role="img"
      aria-label="QR code for your authenticator app"
      className="grid size-44 grid-cols-[repeat(21,1fr)] gap-0 rounded-lg border bg-surface p-3 shadow-sm"
    >
      {cells.map((dark, index) => (
        <span key={index} className={cn("aspect-square", dark && "bg-foreground")} />
      ))}
    </div>
  );
}

function recoveryCodes(): string[] {
  return Array.from({ length: 10 }, (_, index) => {
    const value = ((index + 7) * 7_919 * 104_729).toString(36).toUpperCase().padStart(8, "0");
    return `${value.slice(-8, -4)}-${value.slice(-4)}`;
  });
}

async function copy(text: string, what: string) {
  try {
    if (!navigator.clipboard) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied`);
  } catch {
    toast.error(`Couldn't copy the ${what.toLowerCase()}`, {
      description: "Select the text and copy it yourself.",
    });
  }
}

function TwoFactorSetup({
  open,
  onOpenChange,
  onEnabled,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEnabled: () => void;
}) {
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const codes = recoveryCodes();

  function close(next: boolean) {
    onOpenChange(next);
    if (!next) {
      setStep(0);
      setCode("");
      setError(null);
    }
  }

  async function verify() {
    if (code.length < 6) {
      setError("Enter all 6 digits from the app");
      return;
    }
    setVerifying(true);
    await wait();
    setVerifying(false);
    if (code === "000000") {
      setError("That code has expired. Enter the newest one from the app.");
      return;
    }
    setError(null);
    setStep(2);
  }

  const titles = ["Scan the QR code", "Enter the code", "Save your recovery codes"];

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="md">
        <DialogHeader>
          <Eyebrow>Step {step + 1} of 3</Eyebrow>
          <DialogTitle>{titles[step]}</DialogTitle>
          <DialogDescription>
            {step === 0
              ? "Open an authenticator app on your phone and scan this code, or enter the key by hand."
              : step === 1
                ? "The app now shows a 6-digit code that changes every 30 seconds."
                : "Each code signs you in once if you lose your phone. Keep them somewhere safe."}
          </DialogDescription>
        </DialogHeader>

        {step === 0 ? (
          <div className="grid justify-items-center gap-4">
            <QrSample />
            <div className="grid w-full gap-1.5 text-center">
              <p className="text-xs text-muted-foreground">Setup key</p>
              <p className="flex items-center justify-center gap-2">
                <code className="rounded-md bg-muted px-2 py-1 font-mono text-sm tracking-wider">
                  {SETUP_KEY}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  startIcon={<Copy />}
                  onClick={() => void copy(SETUP_KEY.replaceAll(" ", ""), "Setup key")}
                >
                  Copy
                </Button>
              </p>
            </div>
          </div>
        ) : step === 1 ? (
          <form
            className="grid justify-items-center gap-2 py-2"
            onSubmit={(event) => {
              event.preventDefault();
              void verify();
            }}
          >
            <Field error={error ?? undefined} className="justify-items-center">
              <FieldLabel>6-digit code</FieldLabel>
              <OTPInput
                value={code}
                onValueChange={(value) => {
                  setCode(value);
                  setError(null);
                }}
                groups={[3, 3]}
                size="lg"
              />
              <FieldDescription>Codes refresh every 30 seconds.</FieldDescription>
              <FieldError />
            </Field>
            <Button type="submit" loading={verifying} className="mt-2">
              Verify
            </Button>
          </form>
        ) : (
          <div className="grid gap-3">
            <ul
              aria-label="Recovery codes"
              className="grid grid-cols-2 gap-2 rounded-xl border bg-muted/40 p-4 font-mono text-sm"
            >
              {codes.map((value) => (
                <li key={value} className="rounded-md bg-surface px-2 py-1 text-center">
                  {value}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                startIcon={<Download />}
                onClick={() =>
                  downloadFile(
                    "aksum-recovery-codes.txt",
                    `Aksum Atelier recovery codes\n\n${codes.join("\n")}\n`,
                    "text/plain;charset=utf-8",
                  )
                }
              >
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                startIcon={<Copy />}
                onClick={() => void copy(codes.join("\n"), "Recovery codes")}
              >
                Copy all
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => close(false)}>
            Cancel
          </Button>
          {step === 0 ? <Button onClick={() => setStep(1)}>I've scanned it</Button> : null}
          {step === 2 ? (
            <Button
              onClick={() => {
                onEnabled();
                close(false);
              }}
            >
              Turn on two-factor
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TwoFactor() {
  const { me, saveMember, log } = useAdminStore();
  const confirm = useConfirm();
  const switchId = useId();
  const [enabled, setEnabled] = useState(me.twoFactor);
  const [setupOpen, setSetupOpen] = useState(false);

  async function change(checked: boolean) {
    if (checked) {
      setSetupOpen(true);
      return;
    }
    const ok = await confirm({
      title: "Turn off two-factor authentication?",
      description:
        "Anyone with your password could then sign in as you. Owners are strongly advised to keep it on.",
      confirmLabel: "Turn off",
      tone: "destructive",
    });
    if (!ok) return;
    setEnabled(false);
    saveMember({ ...me, twoFactor: false });
    log({ action: "turned off two-factor authentication for", target: me.name, tone: "warning" });
    toast.warning("Two-factor authentication is off");
  }

  return (
    <SettingsCard
      title="Two-factor authentication"
      description="A code from your phone each time you sign in on a new device."
      action={
        <div className="flex items-center gap-2">
          <Label htmlFor={switchId} className="sr-only">
            Two-factor authentication
          </Label>
          <Switch
            id={switchId}
            checked={enabled}
            onCheckedChange={(checked) => void change(checked)}
          />
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-4">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-11 place-items-center rounded-xl",
            enabled
              ? "bg-success-soft text-success-emphasis"
              : "bg-warning-soft text-warning-emphasis",
          )}
        >
          <KeyRound className="size-5" />
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p className="flex items-center gap-2 font-medium">
            Authenticator app
            <Badge tone={enabled ? "success" : "warning"} appearance="soft">
              {enabled ? "On" : "Off"}
            </Badge>
          </p>
          <p className="text-sm text-muted-foreground">
            {enabled
              ? "Your account asks for a code from your authenticator app."
              : "Your account is protected by your password alone."}
          </p>
        </div>
      </div>
      <TwoFactorSetup
        open={setupOpen}
        onOpenChange={setSetupOpen}
        onEnabled={() => {
          setEnabled(true);
          saveMember({ ...me, twoFactor: true });
          log({
            action: "turned on two-factor authentication for",
            target: me.name,
            tone: "success",
          });
          toast.success("Two-factor authentication is on", {
            description: "You'll be asked for a code on new devices.",
          });
        }}
      />
    </SettingsCard>
  );
}

interface Session {
  id: string;
  device: string;
  icon: LucideIcon;
  location: string;
  minutesAgo: number;
  current?: boolean;
}

const initialSessions: Session[] = [
  {
    id: "s1",
    device: "Chrome on macOS",
    icon: Laptop,
    location: "Addis Ababa, Ethiopia",
    minutesAgo: 0,
    current: true,
  },
  {
    id: "s2",
    device: "Safari on iPhone",
    icon: Smartphone,
    location: "Addis Ababa, Ethiopia",
    minutesAgo: 125,
  },
  {
    id: "s3",
    device: "Firefox on Windows",
    icon: Monitor,
    location: "Hawassa, Ethiopia",
    minutesAgo: 60 * 52,
  },
  {
    id: "s4",
    device: "Safari on iPad",
    icon: Tablet,
    location: "Nairobi, Kenya",
    minutesAgo: 60 * 24 * 12,
  },
];

function Sessions() {
  const { now } = useAdminStore();
  const confirm = useConfirm();
  const [sessions, setSessions] = useState(initialSessions);
  const others = sessions.filter((session) => !session.current);

  async function revoke(session: Session) {
    const ok = await confirm({
      title: `Sign out ${session.device}?`,
      description: `The device in ${session.location} will need your password and a code to sign in again.`,
      confirmLabel: "Sign out device",
      tone: "destructive",
    });
    if (!ok) return;
    setSessions((list) => list.filter((entry) => entry.id !== session.id));
    toast.success(`${session.device} signed out`);
  }

  async function revokeAll() {
    const ok = await confirm({
      title: "Sign out of all other sessions?",
      description: `${String(others.length)} other devices will be signed out. This one stays signed in.`,
      confirmLabel: "Sign out others",
      tone: "destructive",
    });
    if (!ok) return;
    setSessions((list) => list.filter((entry) => entry.current));
    toast.success("Signed out of all other sessions");
  }

  return (
    <SettingsCard
      title="Where you're signed in"
      description="Sign out anything you don't recognize, then change your password."
      footer={
        <Button
          variant="outline"
          startIcon={<LogOut />}
          disabled={others.length === 0}
          onClick={() => void revokeAll()}
        >
          Sign out of all other sessions
        </Button>
      }
    >
      <ul className="grid divide-y" aria-label="Signed-in devices">
        {sessions.map((session) => {
          const Icon = session.icon;
          const at = new Date(now.getTime() - session.minutesAgo * 60_000);
          return (
            <li
              key={session.id}
              className="flex flex-wrap items-center gap-4 py-3 first:pt-0 last:pb-0"
            >
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-lg border bg-muted/50 text-muted-foreground"
              >
                <Icon className="size-5" />
              </span>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {session.device}
                  {session.current ? (
                    <Badge tone="primary" appearance="soft">
                      This device
                    </Badge>
                  ) : null}
                </p>
                <p className="text-sm text-muted-foreground">
                  {session.location} ·{" "}
                  {session.current ? "Active now" : `Last active ${timeAgo(at, now)}`}
                </p>
              </div>
              {session.current ? null : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void revoke(session)}
                  aria-label={`Sign out ${session.device}`}
                >
                  Sign out
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </SettingsCard>
  );
}

export function SecuritySettings() {
  return (
    <>
      <ChangePassword />
      <TwoFactor />
      <Sessions />
    </>
  );
}
