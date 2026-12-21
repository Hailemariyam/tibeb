"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { IconButton, Input, Progress, type InputProps, type ProgressTone } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { CircleCheck, Circle, Eye, EyeOff, TriangleAlert } from "lucide-react";
import { useState, type ComponentProps, type KeyboardEvent } from "react";

export interface PasswordInputLabels {
  /** Name of the visibility toggle; its pressed state says whether the password shows. */
  show: string;
  /** Warning shown while Caps Lock is on. */
  capsLock: string;
}

export const defaultPasswordInputLabels: PasswordInputLabels = {
  show: "Show password",
  capsLock: "Caps Lock is on",
};

export interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** Whether the password shows as text. */
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  /** Warn while Caps Lock is on. Defaults to true. */
  capsLockWarning?: boolean;
  labels?: Partial<PasswordInputLabels>;
}

/**
 * A password field with a show/hide toggle and a Caps Lock warning. Inside a `Field` or
 * `FormField` it picks up its label, description and error like `Input`. Set `autoComplete` to
 * `current-password` or `new-password` so password managers fill and save it.
 */
export function PasswordInput({
  visible: visibleProp,
  defaultVisible = false,
  onVisibleChange,
  capsLockWarning = true,
  labels: labelsProp,
  className,
  disabled,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: PasswordInputProps) {
  const labels = { ...defaultPasswordInputLabels, ...labelsProp };
  const [visible, setVisible] = useControllableState({
    value: visibleProp,
    defaultValue: defaultVisible,
    onChange: onVisibleChange,
  });
  const [capsLock, setCapsLock] = useState(false);
  const readCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    if (capsLockWarning) setCapsLock(event.getModifierState("CapsLock"));
  };

  return (
    <div data-slot="password-input" className="grid">
      <div className="relative">
        <Input
          type={visible ? "text" : "password"}
          spellCheck={false}
          autoCapitalize="none"
          disabled={disabled}
          className={cn("pe-11", className)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            readCapsLock(event);
          }}
          onKeyUp={(event) => {
            onKeyUp?.(event);
            readCapsLock(event);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setCapsLock(false);
          }}
          {...props}
        />
        <IconButton
          type="button"
          variant="ghost"
          size="sm"
          label={labels.show}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible(!visible)}
          className="absolute end-1 top-1/2 -translate-y-1/2 text-muted-foreground"
        >
          {visible ? <EyeOff /> : <Eye />}
        </IconButton>
      </div>
      {/* Always present, so the warning is announced when it appears. */}
      <p
        aria-live="polite"
        className="flex items-center gap-1.5 text-xs font-medium text-warning-emphasis not-empty:mt-1.5"
      >
        {capsLock ? (
          <>
            <TriangleAlert aria-hidden="true" className="size-3.5" />
            {labels.capsLock}
          </>
        ) : null}
      </p>
    </div>
  );
}

export interface PasswordRule {
  id: string;
  /** What the rule asks for, such as "At least 12 characters". */
  label: string;
  test: (value: string) => boolean;
}

/** Twelve or more characters, mixed case, a number and a symbol. */
export const defaultPasswordRules: readonly PasswordRule[] = [
  { id: "length", label: "At least 12 characters", test: (value) => value.length >= 12 },
  {
    id: "case",
    label: "Upper- and lowercase letters",
    test: (value) => /\p{Ll}/u.test(value) && /\p{Lu}/u.test(value),
  },
  { id: "number", label: "A number", test: (value) => /\p{Nd}/u.test(value) },
  {
    id: "symbol",
    label: "A symbol, such as ! or #",
    test: (value) => /[^\p{L}\p{Nd}\s]/u.test(value),
  },
];

export type PasswordStrengthLevel = 0 | 1 | 2 | 3 | 4;

export interface PasswordCheck {
  /** Ids of the rules the value meets. */
  met: string[];
  /** 0 (too weak) to 4 (strong), from the share of rules met. */
  level: PasswordStrengthLevel;
  /** `true` when every rule is met. */
  valid: boolean;
}

/** Checks a password against rules, for a schema refinement or a custom meter. */
export function checkPassword(
  value: string,
  rules: readonly PasswordRule[] = defaultPasswordRules,
): PasswordCheck {
  const met = rules.filter((rule) => rule.test(value)).map((rule) => rule.id);
  const share = rules.length === 0 ? 1 : met.length / rules.length;
  return {
    met,
    level: (value ? Math.round(share * 4) : 0) as PasswordStrengthLevel,
    valid: met.length === rules.length,
  };
}

export interface PasswordStrengthLabels {
  /** Names the meter. */
  meter: string;
  /** Shown before anything is typed. */
  empty: string;
  /** One name per level, from too weak to strong. */
  levels: readonly [string, string, string, string, string];
  /** Read before a rule that is met or not yet met. */
  met: string;
  unmet: string;
}

export const defaultPasswordStrengthLabels: PasswordStrengthLabels = {
  meter: "Password strength",
  empty: "Start typing a password",
  levels: ["Too weak", "Weak", "Fair", "Good", "Strong"],
  met: "Done",
  unmet: "Not yet",
};

const levelTones: readonly ProgressTone[] = [
  "destructive",
  "destructive",
  "warning",
  "primary",
  "success",
];

export interface PasswordStrengthProps extends Omit<ComponentProps<"div">, "children"> {
  /** The password to rate. */
  value: string;
  rules?: readonly PasswordRule[];
  /** List each rule with whether it is met. Defaults to true. */
  showRules?: boolean;
  labels?: Partial<PasswordStrengthLabels>;
}

/**
 * A strength meter and checklist for a new password. The level comes from the share of rules
 * met; pair it with the same rules in your schema (`checkPassword(value).valid`) so the meter
 * and validation never disagree.
 */
export function PasswordStrength({
  value,
  rules = defaultPasswordRules,
  showRules = true,
  labels: labelsProp,
  className,
  ...props
}: PasswordStrengthProps) {
  const labels = { ...defaultPasswordStrengthLabels, ...labelsProp };
  const check = checkPassword(value, rules);
  const levelLabel = labels.levels[check.level];
  return (
    // A container, so the checklist takes two columns when there is room for them.
    <div
      data-slot="password-strength"
      className={cn("@container grid gap-2", className)}
      {...props}
    >
      <div className="flex items-center gap-3">
        <Progress
          aria-label={labels.meter}
          aria-valuetext={value ? levelLabel : labels.empty}
          value={value ? (check.level / 4) * 100 : 0}
          tone={levelTones[check.level]}
          size="sm"
          className="flex-1"
        />
        <p aria-live="polite" className="min-w-16 text-end text-xs font-medium">
          {value ? levelLabel : <span className="text-muted-foreground">{labels.empty}</span>}
        </p>
      </div>
      {showRules ? (
        <ul className="grid gap-1 text-xs @sm:grid-cols-2">
          {rules.map((rule) => {
            const ok = check.met.includes(rule.id);
            const Icon = ok ? CircleCheck : Circle;
            return (
              <li
                key={rule.id}
                data-met={ok || undefined}
                className={cn(
                  "flex items-center gap-1.5",
                  ok ? "text-success-emphasis" : "text-muted-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="sr-only">{ok ? labels.met : labels.unmet}: </span>
                {rule.label}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
