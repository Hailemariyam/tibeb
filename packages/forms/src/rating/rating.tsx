"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import { useField, useFieldControlProps } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { cva } from "class-variance-authority";
import { Star } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

const starSizes = cva("shrink-0", {
  variants: {
    size: { sm: "size-4", md: "size-5", lg: "size-7" },
  },
  defaultVariants: { size: "md" },
});

export type RatingSize = "sm" | "md" | "lg";

// Each star is a pointer target of at least 24 by 24 pixels (WCAG 2.5.8).
const targetPadding: Record<RatingSize, string> = { sm: "p-1", md: "p-0.5", lg: "p-0.5" };

export interface RatingLabels {
  /** Names one choice: "4 stars", "4.5 stars". `word` is from `itemLabels`. */
  item: (value: number, max: number, word: string | undefined) => string;
  /** The value of a read-only rating: "4.5 out of 5 stars". */
  valueText: (value: number, max: number) => string;
  /** A read-only rating without a value. */
  empty: string;
}

function formatStars(value: number): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

const defaultLabels: RatingLabels = {
  item: (value, _max, word) =>
    `${formatStars(value)} ${value === 1 ? "star" : "stars"}${word ? `, ${word}` : ""}`,
  valueText: (value, max) => `${formatStars(value)} out of ${max} stars`,
  empty: "Not rated yet",
};

export interface RatingProps {
  /** The rating, or `null` for none. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** Number of stars. Defaults to 5. */
  max?: number;
  /** Allow half stars. Defaults to 1, whole stars. */
  precision?: 1 | 0.5;
  /** Show the value without letting it change. Any fraction is drawn, e.g. 4.3. */
  readOnly?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Mark the value as invalid: sets `aria-invalid`. */
  invalid?: boolean;
  /** Choosing the current value again clears it, as do Delete and Backspace. Defaults to true. */
  clearable?: boolean;
  /** Words for each whole star, shown next to the stars and read with them. */
  itemLabels?: string[];
  /** Show the value, or the hovered choice, next to the stars. */
  showValue?: boolean;
  /** Submits the value with a native form. */
  name?: string;
  id?: string;
  size?: RatingSize;
  /** The glyph. Defaults to a star. */
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
  labels?: Partial<RatingLabels>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  className?: string;
}

function Glyph({
  fill,
  Icon,
  size,
}: {
  fill: number;
  Icon: NonNullable<RatingProps["icon"]>;
  size: RatingSize;
}) {
  return (
    <span aria-hidden="true" className="relative flex">
      <Icon className={cn(starSizes({ size }), "text-muted-foreground")} strokeWidth={1.5} />
      {fill > 0 ? (
        <span
          className="absolute inset-y-0 start-0 flex overflow-hidden"
          style={{ width: `${Math.min(1, fill) * 100}%` }}
        >
          <Icon
            className={cn(starSizes({ size }), "fill-warning text-warning-emphasis")}
            strokeWidth={1.5}
          />
        </span>
      ) : null}
    </span>
  );
}

/**
 * A star rating. Interactive ratings are a group of radio buttons: Tab moves in, arrow keys
 * change the value, and the value is submitted with native forms. Click the left half of a
 * star for a half star when `precision` is 0.5. Read-only ratings are a single image named
 * "4.5 out of 5 stars".
 *
 * @example
 * <Field>
 *   <FieldLabel>How was the service at the branch?</FieldLabel>
 *   <Rating name="service" itemLabels={["Poor", "Fair", "Good", "Very good", "Excellent"]} />
 * </Field>
 */
export function Rating({
  value,
  defaultValue = null,
  onValueChange,
  max = 5,
  precision = 1,
  readOnly = false,
  disabled: disabledProp,
  required: requiredProp,
  invalid,
  clearable = true,
  itemLabels,
  showValue = false,
  name,
  id,
  size = "md",
  icon: Icon = Star,
  labels: labelsProp,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  className,
}: RatingProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const field = useField();
  const {
    id: fieldId,
    required: fieldRequired,
    disabled: fieldDisabled,
    ...fieldAria
  } = useFieldControlProps({
    id,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": invalid || undefined,
    required: requiredProp,
    disabled: disabledProp,
  });
  const disabled = disabledProp ?? fieldDisabled ?? false;
  const required = requiredProp ?? fieldRequired ?? false;
  const [rating, setRating] = useControllableState<number | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [hover, setHover] = useState<number | null>(null);
  const { play } = useSound();
  const generated = useId();
  const groupName = name ?? `${generated}-rating`;
  const inputs = useRef(new Map<number, HTMLInputElement>());
  const stars = Array.from({ length: max }, (_, index) => index + 1);
  const wordFor = (score: number) => itemLabels?.[Math.ceil(score) - 1];

  if (readOnly) {
    const text = rating === null ? labels.empty : labels.valueText(rating, max);
    return (
      <div
        role="img"
        aria-label={text}
        data-slot="rating"
        data-readonly=""
        className={cn("inline-flex items-center gap-2", className)}
        id={id}
      >
        <span className="flex gap-0.5">
          {stars.map((star) => (
            <Glyph key={star} fill={clampFill((rating ?? 0) - star + 1)} Icon={Icon} size={size} />
          ))}
        </span>
        {showValue && rating !== null ? (
          <span aria-hidden="true" className="text-sm font-medium text-foreground tabular-nums">
            {formatStars(rating)}
          </span>
        ) : null}
      </div>
    );
  }

  const choose = (next: number | null) => {
    setRating(next);
    play(next === null ? "tap" : "select");
  };

  const shown = hover ?? rating ?? 0;
  const labelledBy = ariaLabelledBy ?? (field && !ariaLabel ? field.labelId : undefined);

  // A click on the first half of a star picks the half star.
  const pickFromPointer = (
    event: MouseEvent<HTMLLabelElement> | PointerEvent<HTMLLabelElement>,
    star: number,
  ) => {
    if (precision !== 0.5) return star;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return star;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const fromStart = rtl ? rect.right - event.clientX : event.clientX - rect.left;
    return fromStart < rect.width / 2 ? star - 0.5 : star;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (clearable && rating !== null && (event.key === "Delete" || event.key === "Backspace")) {
      event.preventDefault();
      choose(null);
    }
  };

  const options = stars.flatMap((star) => (precision === 0.5 ? [star - 0.5, star] : [star]));

  return (
    <div
      role="radiogroup"
      id={fieldId ?? id}
      data-slot="rating"
      data-disabled={disabled ? "" : undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-describedby={fieldAria["aria-describedby"] ?? ariaDescribedBy}
      aria-invalid={invalid || fieldAria["aria-invalid"] || undefined}
      aria-required={required || undefined}
      aria-disabled={disabled || undefined}
      className={cn(
        "inline-flex items-center gap-2",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
      onPointerLeave={() => setHover(null)}
    >
      <span className="flex">
        {stars.map((star) => (
          <span
            key={star}
            className={cn(
              "relative flex rounded-sm",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-0 has-focus-visible:outline-ring",
            )}
          >
            {options
              .filter((option) => Math.ceil(option) === star)
              .map((option) => (
                <input
                  key={option}
                  id={`${generated}-${option}`}
                  ref={(element) => {
                    if (element) inputs.current.set(option, element);
                    else inputs.current.delete(option);
                  }}
                  type="radio"
                  name={groupName}
                  value={option}
                  checked={rating === option}
                  disabled={disabled}
                  required={required}
                  aria-label={labels.item(option, max, wordFor(option))}
                  className="peer sr-only"
                  onChange={() => choose(option)}
                  onKeyDown={handleKeyDown}
                  onClick={() => {
                    // Selecting the checked option again does not fire change: clear it here.
                    if (clearable && rating === option) choose(null);
                  }}
                />
              ))}
            {/* The pointer target for the whole star, which picks a half or whole star by where
                it is clicked. Keyboard and screen reader users use the radios above. */}
            {/* eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-noninteractive-element-interactions -- the radios are the keyboard path */}
            <label
              htmlFor={`${generated}-${star}`}
              className={cn(
                "flex",
                targetPadding[size],
                disabled ? "cursor-not-allowed" : "cursor-pointer",
              )}
              onPointerMove={(event) => {
                if (!disabled) setHover(pickFromPointer(event, star));
              }}
              onClick={(event) => {
                event.preventDefault();
                if (disabled) return;
                const picked = pickFromPointer(event, star);
                const input = inputs.current.get(picked);
                input?.focus({ preventScroll: true });
                choose(clearable && rating === picked ? null : picked);
              }}
            >
              <Glyph fill={clampFill(shown - star + 1)} Icon={Icon} size={size} />
            </label>
          </span>
        ))}
      </span>
      {showValue ? (
        <span
          aria-hidden="true"
          className="min-w-[2ch] text-sm font-medium text-foreground tabular-nums"
        >
          {hover !== null || rating !== null ? (wordFor(shown) ?? formatStars(shown)) : null}
        </span>
      ) : null}
    </div>
  );
}

function clampFill(fill: number): number {
  return Math.max(0, Math.min(1, fill));
}
