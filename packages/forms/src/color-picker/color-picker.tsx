"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from "@tibeb-ui/overlays";
import { useSound } from "@tibeb-ui/sound";
import { IconButton, inputVariants, useField } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, ChevronDown, Pipette } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { PickerTrigger, type PickerTriggerProps } from "../internal/picker-trigger.js";
import { usePickerPopover } from "../internal/use-picker-popover.js";
import { describeColor, hexToHsv, hsvToHex, normalizeHex, type HsvColor } from "./color.js";

export interface ColorSwatch {
  /** A hex color, "#1d5fd1". */
  value: string;
  /** Its name, read by screen readers and shown on hover: "Abay blue". */
  label?: string;
}

export interface ColorPickerLabels {
  saturation: string;
  brightness: string;
  hue: string;
  alpha: string;
  hex: string;
  /** Names the group of preset colors. */
  swatches: string;
  /** The button that picks a color from the screen. */
  eyeDropper: string;
  /** Shown under the hex field when it does not hold a color. */
  invalidHex: string;
  /** Describes a color in words for screen readers. Defaults to English names. */
  describe: (color: HsvColor) => string;
}

const defaultLabels: ColorPickerLabels = {
  saturation: "Saturation",
  brightness: "Brightness",
  hue: "Hue",
  alpha: "Opacity",
  hex: "Hex",
  swatches: "Suggested colors",
  eyeDropper: "Pick a color from the screen",
  invalidHex: "Enter a hex color like #1D5FD1.",
  describe: describeColor,
};

const FALLBACK: HsvColor = { h: 216, s: 0, v: 50, a: 1 };

const checkerboard: CSSProperties = {
  backgroundImage: "repeating-conic-gradient(#d4d4d4 0% 25%, #ffffff 0% 50%)",
  backgroundSize: "10px 10px",
};

const round = Math.round;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

interface EyeDropperApi {
  open: () => Promise<{ sRGBHex: string }>;
}

const subscribeNever = () => () => {};

function useEyeDropper(): (new () => EyeDropperApi) | null {
  return useSyncExternalStore(
    subscribeNever,
    () => (window as unknown as { EyeDropper?: new () => EyeDropperApi }).EyeDropper ?? null,
    () => null,
  );
}

export interface ColorPickerPanelProps {
  /** The color as "#rrggbb", or "#rrggbbaa" with `alpha`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Offer an opacity slider; values become "#rrggbbaa" when not opaque. */
  alpha?: boolean;
  /** Preset colors, such as the brand palette. */
  swatches?: Array<string | ColorSwatch>;
  labels?: Partial<ColorPickerLabels>;
  className?: string;
}

function toSwatch(swatch: string | ColorSwatch): ColorSwatch {
  return typeof swatch === "string" ? { value: swatch } : swatch;
}

/**
 * The color controls without a popover: a saturation and brightness area, a hue slider, an
 * optional opacity slider, a hex field and preset swatches. Use it inline, in a settings page,
 * or through ColorPicker.
 *
 * Every control works from the keyboard. The area is two sliders: Left and Right change
 * saturation, Up and Down change brightness, and Shift moves in steps of 10.
 */
export function ColorPickerPanel({
  value,
  defaultValue = null,
  onValueChange,
  alpha = false,
  swatches = [],
  labels: labelsProp,
  className,
}: ColorPickerPanelProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [color, setColor] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: (next) => {
      if (next) onValueChange?.(next);
    },
  });
  // Hue and saturation are kept apart from the hex value: gray has no hue, and dragging
  // brightness to black should not lose the hue the user chose.
  const [hsv, setHsv] = useState<HsvColor>(() => (color && hexToHsv(color)) || FALLBACK);
  const [seen, setSeen] = useState(color);
  if (color !== seen) {
    setSeen(color);
    const next = color ? hexToHsv(color) : null;
    if (next && hsvToHex(hsv) !== color) setHsv(next);
  }
  const { play } = useSound();
  const EyeDropper = useEyeDropper();

  const change = (next: HsvColor) => {
    const opaque = alpha ? next : { ...next, a: 1 };
    setHsv(opaque);
    const hex = hsvToHex(opaque);
    setSeen(hex);
    setColor(hex);
  };

  const current = hsvToHex(hsv);
  const description = labels.describe(hsv);
  const pure = hsvToHex({ h: hsv.h, s: 100, v: 100, a: 1 });
  const opaqueHex = hsvToHex({ ...hsv, a: 1 });
  const items = swatches.map(toSwatch);

  return (
    <div data-slot="color-picker-panel" className={cn("grid w-full gap-3", className)}>
      <ColorArea hsv={hsv} pure={pure} onChange={change} labels={labels} />
      <ColorSlider
        label={labels.hue}
        value={round(hsv.h)}
        max={360}
        valueText={`${round(hsv.h)} degrees, ${description}`}
        trackStyle={{
          background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
        }}
        onChange={(h) => change({ ...hsv, h })}
      />
      {alpha ? (
        <ColorSlider
          label={labels.alpha}
          value={round(hsv.a * 100)}
          max={100}
          valueText={`${round(hsv.a * 100)}%`}
          trackStyle={{
            ...checkerboard,
            backgroundImage: `linear-gradient(to right, transparent, ${opaqueHex}), ${String(checkerboard.backgroundImage)}`,
            backgroundSize: `100% 100%, ${String(checkerboard.backgroundSize)}`,
          }}
          onChange={(a) => change({ ...hsv, a: a / 100 })}
        />
      ) : null}
      <div className="flex items-start gap-2">
        <span
          aria-hidden="true"
          data-slot="color-picker-preview"
          className="size-control-md shrink-0 overflow-hidden rounded-lg border border-black/15 shadow-xs dark:border-white/20"
          style={checkerboard}
        >
          <span className="block size-full" style={{ backgroundColor: current }} />
        </span>
        <HexField
          value={current}
          alpha={alpha}
          labels={labels}
          onCommit={(hex) => {
            const next = hexToHsv(hex);
            if (next) change(next);
          }}
        />
        {EyeDropper ? (
          <IconButton
            variant="outline"
            label={labels.eyeDropper}
            onClick={() => {
              new EyeDropper().open().then(
                (result) => {
                  const next = hexToHsv(result.sRGBHex);
                  if (next) change({ ...next, a: hsv.a });
                },
                // The user pressed Escape: keep the color.
                () => {},
              );
            }}
          >
            <Pipette />
          </IconButton>
        ) : null}
      </div>
      {items.length > 0 ? (
        <div
          role="group"
          aria-label={labels.swatches}
          data-slot="color-picker-swatches"
          className="grid grid-cols-[repeat(auto-fill,minmax(1.5rem,1fr))] gap-1.5"
        >
          {items.map((swatch) => {
            const swatchHsv = hexToHsv(swatch.value);
            if (!swatchHsv) return null;
            const hex = hsvToHex(swatchHsv);
            const selected = hex === current;
            const name = swatch.label ?? labels.describe(swatchHsv);
            return (
              <button
                key={swatch.value}
                type="button"
                title={swatch.label ?? hex.toUpperCase()}
                aria-label={`${name}, ${hex.toUpperCase()}`}
                aria-pressed={selected}
                onClick={() => {
                  play("select");
                  change(alpha ? swatchHsv : { ...swatchHsv, a: 1 });
                }}
                className={cn(
                  "relative grid aspect-square min-h-6 place-items-center rounded-md border border-black/15 shadow-xs dark:border-white/20",
                  "transition-transform duration-150 hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100",
                  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
                  "aria-pressed:ring-2 aria-pressed:ring-ring aria-pressed:ring-offset-2 aria-pressed:ring-offset-surface",
                )}
                style={{ backgroundColor: hex }}
              >
                {selected ? (
                  <Check
                    aria-hidden="true"
                    className="size-4 drop-shadow-[0_0_1px_rgb(0_0_0/0.8)]"
                    style={{ color: swatchHsv.v > 70 && swatchHsv.s < 40 ? "#000" : "#fff" }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function ColorArea({
  hsv,
  pure,
  onChange,
  labels,
}: {
  hsv: HsvColor;
  pure: string;
  onChange: (next: HsvColor) => void;
  labels: ColorPickerLabels;
}) {
  const areaRef = useRef<HTMLDivElement>(null);
  const saturationRef = useRef<HTMLInputElement>(null);

  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    onChange({
      ...hsv,
      s: clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100),
      v: clamp(100 - ((event.clientY - rect.top) / rect.height) * 100, 0, 100),
    });
  };

  // Both sliders answer all four arrows, so the area moves like a 2D control.
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = event.shiftKey ? 10 : 1;
    const moves: Record<string, Partial<HsvColor>> = {
      ArrowLeft: { s: clamp(hsv.s - step, 0, 100) },
      ArrowRight: { s: clamp(hsv.s + step, 0, 100) },
      ArrowDown: { v: clamp(hsv.v - step, 0, 100) },
      ArrowUp: { v: clamp(hsv.v + step, 0, 100) },
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onChange({ ...hsv, ...move });
  };

  const description = labels.describe(hsv);
  const inputClass = "sr-only";

  return (
    <div
      ref={areaRef}
      data-slot="color-area"
      // The area maps saturation left to right in every language.
      dir="ltr"
      className="relative h-36 w-full touch-none rounded-md shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] select-none"
      style={{
        backgroundColor: pure,
        backgroundImage:
          "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        fromPointer(event);
        saturationRef.current?.focus({ preventScroll: true });
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) fromPointer(event);
      }}
    >
      <div
        className={cn(
          "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.4)]",
          "has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        )}
        style={{
          left: `${hsv.s}%`,
          top: `${100 - hsv.v}%`,
          backgroundColor: hsvToHex({ ...hsv, a: 1 }),
        }}
      >
        <input
          ref={saturationRef}
          type="range"
          min={0}
          max={100}
          step={1}
          value={round(hsv.s)}
          aria-label={labels.saturation}
          aria-valuetext={`${round(hsv.s)}%, ${description}`}
          className={inputClass}
          onKeyDown={handleKeyDown}
          onChange={(event) => onChange({ ...hsv, s: Number(event.target.value) })}
        />
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={round(hsv.v)}
          aria-label={labels.brightness}
          aria-valuetext={`${round(hsv.v)}%, ${description}`}
          className={inputClass}
          onKeyDown={handleKeyDown}
          onChange={(event) => onChange({ ...hsv, v: Number(event.target.value) })}
        />
      </div>
    </div>
  );
}

function ColorSlider({
  label,
  value,
  max,
  valueText,
  trackStyle,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  valueText: string;
  trackStyle: CSSProperties;
  onChange: (value: number) => void;
}) {
  const position = max === 0 ? 0 : value / max;
  return (
    <div dir="ltr" className="relative h-3 rounded-full" style={trackStyle}>
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]"
      />
      {/* The native slider sits on the track, invisible, 24px tall for a comfortable target. */}
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        aria-label={label}
        aria-valuetext={valueText}
        className="peer absolute inset-x-0 -inset-y-1.5 m-0 w-full cursor-pointer opacity-0"
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-transparent shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.4)]",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
        )}
        style={{ left: `calc(${position} * (100% - 1rem) + 0.5rem)` }}
      />
    </div>
  );
}

function HexField({
  value,
  alpha,
  labels,
  onCommit,
}: {
  value: string;
  alpha: boolean;
  labels: ColorPickerLabels;
  onCommit: (hex: string) => void;
}) {
  const id = useId();
  // While the user types, the field holds their text; otherwise it shows the color.
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const text = draft ?? value.toUpperCase();

  const commit = () => {
    if (draft === null) return;
    const hex = normalizeHex(draft);
    const allowed = hex && (alpha || hex.length === 7);
    if (allowed) {
      onCommit(hex);
      setDraft(null);
      setInvalid(false);
    } else {
      setInvalid(true);
    }
  };

  return (
    <div className="grid min-w-0 flex-1 gap-1">
      <div className="relative">
        {/* The label sits inside the field, before the value, like an input prefix. */}
        <label
          htmlFor={id}
          className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-xs font-medium text-muted-foreground"
        >
          {labels.hex}
        </label>
        <input
          id={id}
          value={text}
          spellCheck={false}
          autoComplete="off"
          inputMode="text"
          maxLength={alpha ? 9 : 7}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className={cn(inputVariants({ size: "md" }), "ps-11 font-mono uppercase")}
          onChange={(event) => {
            setDraft(event.target.value);
            setInvalid(false);
          }}
          onBlur={() => {
            commit();
            if (draft !== null && !normalizeHex(draft)) setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit();
            }
          }}
        />
      </div>
      {invalid ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {labels.invalidHex}
        </p>
      ) : null}
    </div>
  );
}

export interface ColorPickerProps
  extends
    Omit<ColorPickerPanelProps, "className">,
    Omit<
      PickerTriggerProps,
      "value" | "defaultValue" | "onChange" | "children" | "placeholder" | "name" | "icon"
    > {
  /** Shown when no color is chosen. Defaults to "Pick a color". */
  placeholder?: string;
  /** Submits the color with a native form in a hidden input. */
  name?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Alignment of the panel against the field. Defaults to "start". */
  align?: PopoverContentProps["align"];
  container?: PopoverContentProps["container"];
  /** Class of the panel. */
  panelClassName?: string;
}

/**
 * A field that shows a color and opens the color controls in a popover. The field reads as
 * the color's hex value and a description in words, so screen reader users know the color
 * without seeing it. Joins the surrounding Field.
 *
 * @example
 * <Field>
 *   <FieldLabel>Brand color</FieldLabel>
 *   <ColorPicker name="brand" defaultValue="#1d5fd1" swatches={brandPalette} />
 * </Field>
 */
export function ColorPicker({
  value,
  defaultValue = null,
  onValueChange,
  alpha,
  swatches,
  labels: labelsProp,
  placeholder = "Pick a color",
  name,
  open: openProp,
  defaultOpen,
  onOpenChange,
  onBlur,
  align = "start",
  container,
  panelClassName,
  disabled,
  ...props
}: ColorPickerProps) {
  const field = useField();
  const labels = { ...defaultLabels, ...labelsProp };
  const [color, setColor] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: (next) => {
      if (next) onValueChange?.(next);
    },
  });
  const { popoverProps, handleBlur } = usePickerPopover({
    open: openProp,
    defaultOpen,
    onOpenChange,
    onBlur,
  });
  const hsv = color ? hexToHsv(color) : null;

  return (
    <>
      <Popover {...popoverProps}>
        <PopoverTrigger asChild>
          <PickerTrigger
            placeholder={placeholder}
            disabled={disabled}
            icon={<ChevronDown aria-hidden="true" className="text-muted-foreground" />}
            onBlur={handleBlur}
            {...props}
          >
            {color && hsv ? (
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-4 shrink-0 overflow-hidden rounded-sm border border-black/15 dark:border-white/20"
                  style={checkerboard}
                >
                  <span className="block size-full" style={{ backgroundColor: color }} />
                </span>
                <span className="font-mono uppercase">{color}</span>
                <span className="sr-only">, {labels.describe(hsv)}</span>
              </span>
            ) : null}
          </PickerTrigger>
        </PopoverTrigger>
        <PopoverContent
          data-slot="color-picker-content"
          align={align}
          container={container}
          className="w-68 p-3"
          aria-labelledby={field?.labelId}
          aria-label={field ? undefined : placeholder}
        >
          <ColorPickerPanel
            value={color}
            onValueChange={setColor}
            alpha={alpha}
            swatches={swatches}
            labels={labelsProp}
            className={panelClassName}
          />
        </PopoverContent>
      </Popover>
      {name ? <input type="hidden" name={name} value={color ?? ""} disabled={disabled} /> : null}
    </>
  );
}
