"use client";

import { useEffect, useRef } from "react";

export interface UseKeyboardShortcutOptions {
  /** Turn the shortcut off without unmounting. Defaults to true. */
  enabled?: boolean;
  /**
   * Also fire while typing in inputs, textareas and editable content. Shortcuts with
   * Mod, Ctrl, Alt or Meta always fire; plain keys such as "/" do not, unless this is set.
   */
  allowInEditable?: boolean;
  /** Call `preventDefault()` on matching events. Defaults to true. */
  preventDefault?: boolean;
}

interface ParsedShortcut {
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

/** True on Apple platforms, where "mod" means ⌘ instead of Ctrl. */
export function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  // User-Agent Client Hints first ("macOS"), then the older (deprecated) platform string.
  const { userAgentData } = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /Mac|iPhone|iPad|iPod/i.test(
    userAgentData?.platform || navigator.platform || navigator.userAgent,
  );
}

function parse(shortcut: string): ParsedShortcut {
  const parts = shortcut.toLowerCase().split("+");
  // "mod++" means Mod and the plus key.
  const key = shortcut.endsWith("++") ? "+" : (parts.pop() ?? "");
  const has = (name: string) => parts.includes(name);
  return {
    key,
    mod: has("mod"),
    ctrl: has("ctrl"),
    meta: has("meta") || has("cmd"),
    alt: has("alt") || has("option"),
    shift: has("shift"),
  };
}

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag !== "INPUT") return false;
  const type = (target as HTMLInputElement).type;
  return !["checkbox", "radio", "button", "submit", "reset", "range", "color", "file"].includes(
    type,
  );
}

/** Whether a keyboard event matches a shortcut such as "mod+k", "shift+?" or "/". */
export function matchesShortcut(event: KeyboardEvent, shortcut: string, apple = isApplePlatform()) {
  const wanted = parse(shortcut);
  const ctrl = wanted.ctrl || (wanted.mod && !apple);
  const meta = wanted.meta || (wanted.mod && apple);
  if (event.ctrlKey !== ctrl || event.metaKey !== meta || event.altKey !== wanted.alt) return false;
  const key = event.key.toLowerCase();
  // Shift changes symbols ("/" becomes "?"), so only letters and named keys check it strictly.
  const strictShift = /^[a-z]$/.test(wanted.key) || wanted.key.length > 1;
  if (strictShift && event.shiftKey !== wanted.shift) return false;
  return key === wanted.key || (wanted.key === "space" && key === " ");
}

/**
 * Runs `handler` when a keyboard shortcut is pressed anywhere on the page. "mod" is ⌘ on Apple
 * platforms and Ctrl elsewhere. Ignores key presses while an input method is composing text,
 * so typing Amharic or other IME scripts never triggers shortcuts.
 *
 * @example
 * useKeyboardShortcut("mod+k", () => setPaletteOpen(true));
 */
export function useKeyboardShortcut(
  shortcut: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  {
    enabled = true,
    allowInEditable = false,
    preventDefault = true,
  }: UseKeyboardShortcutOptions = {},
): void {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });

  const shortcuts = typeof shortcut === "string" ? [shortcut] : shortcut;
  const key = shortcuts.join("|");

  useEffect(() => {
    if (!enabled) return;
    const list = key.split("|");
    const apple = isApplePlatform();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.repeat) return;
      const match = list.find((item) => matchesShortcut(event, item, apple));
      if (!match) return;
      const modified = /(^|\+)(mod|ctrl|meta|cmd|alt|option)\+/.test(match.toLowerCase());
      if (!modified && !allowInEditable && isEditable(event.target)) return;
      if (preventDefault) event.preventDefault();
      handlerRef.current(event);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [key, enabled, allowInEditable, preventDefault]);
}

/** One key of a shortcut, ready to display: what to show and how to say it. */
export interface ShortcutKey {
  /** What a keycap shows: "⌘", "Ctrl", "K". */
  label: string;
  /** The key spelled out for screen readers: "Command", "Control", "K". */
  name: string;
}

/**
 * The keys of a shortcut in platform order, for drawing one keycap per key: "mod+shift+p" →
 * ⇧ ⌘ P on Apple platforms and Ctrl Shift P elsewhere. Each key carries a spelled-out `name`,
 * because screen readers read symbols such as "⌘" inconsistently.
 */
export function shortcutKeys(shortcut: string, apple = isApplePlatform()): ShortcutKey[] {
  const { key, mod, ctrl, meta, alt, shift } = parse(shortcut);
  const label = key === "space" ? "Space" : key.length === 1 ? key.toUpperCase() : capitalize(key);
  const keys: Array<ShortcutKey | false> = apple
    ? [
        ctrl && { label: "⌃", name: "Control" },
        alt && { label: "⌥", name: "Option" },
        shift && { label: "⇧", name: "Shift" },
        (mod || meta) && { label: "⌘", name: "Command" },
      ]
    : [
        (mod || ctrl) && { label: "Ctrl", name: "Control" },
        meta && { label: "Win", name: "Windows" },
        alt && { label: "Alt", name: "Alt" },
        shift && { label: "Shift", name: "Shift" },
      ];
  return [...keys.filter((item) => item !== false), { label, name: label }];
}

/**
 * A shortcut written for display: "mod+k" → "⌘K" on Apple platforms and "Ctrl+K" elsewhere.
 */
export function formatShortcut(shortcut: string, apple = isApplePlatform()): string {
  return shortcutKeys(shortcut, apple)
    .map((item) => item.label)
    .join(apple ? "" : "+");
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
