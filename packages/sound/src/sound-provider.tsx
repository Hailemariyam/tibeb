"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createSoundEngine, type SoundEngine } from "./engine.js";
import { soundCategories, type SoundName, type SoundSet } from "./sounds.js";

export interface SoundContextValue {
  /** Plays a sound if sound is on (and, for interaction sounds, if those are on). */
  play: (name: SoundName) => void;
  /** Plays a sound even when muted, for an explicit request such as a preview button. */
  preview: (name: SoundName) => void;
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  /** False outside a SoundProvider, or when the browser cannot play audio. */
  available: boolean;
}

const noop = () => undefined;
const silent: SoundContextValue = {
  play: noop,
  preview: noop,
  enabled: false,
  setEnabled: noop,
  available: false,
};

const SoundContext = createContext<SoundContextValue | null>(null);

/**
 * Sound controls for the nearest SoundProvider. Outside one, every method is a silent no-op, so
 * components can call `play` unconditionally and apps stay quiet until they opt in.
 */
export function useSound(): SoundContextValue {
  return use(SoundContext) ?? silent;
}

const CHANGE_EVENT = "tibeb-sound-change";

function readStored(key: string): boolean | null {
  try {
    const value = window.localStorage.getItem(key);
    return value === "on" ? true : value === "off" ? false : null;
  } catch {
    return null;
  }
}

function subscribeToStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const subscribeToNothing = () => noop;

export interface SoundProviderProps {
  children: ReactNode;
  /** Controlled on/off state. */
  enabled?: boolean;
  /** Initial state when the user has no saved preference. Defaults to true. */
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  /** Master volume, 0–1. Defaults to 0.5. */
  volume?: number;
  /** Play interaction sounds (taps, toggles, panels). Feedback sounds still play. Defaults to true. */
  interactions?: boolean;
  /** Replace sounds with your own notes or audio file URLs. */
  sounds?: SoundSet;
  /** localStorage key for the user's choice, shared across tabs. `null` disables saving. */
  storageKey?: string | null;
  /** A custom engine, e.g. for tests. Read once, on mount. */
  engine?: SoundEngine;
}

/**
 * Turns on interface sounds for everything inside it. Sounds are opt-in: without this provider,
 * TIBEB components are silent. Users can mute with `SoundToggle`; the choice is remembered.
 *
 * @example
 * <SoundProvider>
 *   <App />
 * </SoundProvider>
 */
export function SoundProvider({
  children,
  enabled: enabledProp,
  defaultEnabled = true,
  onEnabledChange,
  volume = 0.5,
  interactions = true,
  sounds,
  storageKey = "tibeb-sound",
  engine: engineProp,
}: SoundProviderProps) {
  const [engine] = useState(() => engineProp ?? createSoundEngine({ volume, sounds }));
  const [localEnabled, setLocalEnabled] = useState(defaultEnabled);
  const stored = useSyncExternalStore(
    storageKey ? subscribeToStorage : subscribeToNothing,
    () => (storageKey ? readStored(storageKey) : null),
    () => null,
  );

  const enabled = enabledProp ?? stored ?? localEnabled;

  useEffect(() => engine.setVolume(volume), [engine, volume]);
  useEffect(() => engine.setSounds(sounds), [engine, sounds]);

  const setEnabled = useCallback(
    (next: boolean) => {
      if (enabledProp === undefined) {
        setLocalEnabled(next);
        if (storageKey) {
          try {
            window.localStorage.setItem(storageKey, next ? "on" : "off");
          } catch {
            // Storage can be unavailable (private mode, quotas); the in-memory state still works.
          }
          window.dispatchEvent(new Event(CHANGE_EVENT));
        }
      }
      onEnabledChange?.(next);
    },
    [enabledProp, storageKey, onEnabledChange],
  );

  const value = useMemo<SoundContextValue>(
    () => ({
      play: (name) => {
        if (!enabled) return;
        if (!interactions && soundCategories[name] === "interaction") return;
        engine.play(name);
      },
      preview: (name) => engine.play(name),
      enabled,
      setEnabled,
      available: engine.supported,
    }),
    [enabled, interactions, engine, setEnabled],
  );

  return <SoundContext value={value}>{children}</SoundContext>;
}
