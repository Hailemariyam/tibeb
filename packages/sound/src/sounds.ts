/** The interface sounds TIBEB components play. */
export type SoundName =
  | "tap"
  | "toggleOn"
  | "toggleOff"
  | "select"
  | "open"
  | "close"
  | "step"
  | "success"
  | "error"
  | "warning"
  | "notification"
  | "attention"
  | "destructive";

/**
 * `interaction` sounds acknowledge an input (a press, a toggle, a panel opening) and can be
 * turned off on their own; `feedback` sounds report an outcome (saved, failed, needs attention).
 */
export type SoundCategory = "interaction" | "feedback";

export const soundCategories: Readonly<Record<SoundName, SoundCategory>> = {
  tap: "interaction",
  toggleOn: "interaction",
  toggleOff: "interaction",
  select: "interaction",
  open: "interaction",
  close: "interaction",
  step: "interaction",
  success: "feedback",
  error: "feedback",
  warning: "feedback",
  notification: "feedback",
  attention: "feedback",
  destructive: "feedback",
};

/** One synthesized tone. Times are in seconds from the start of the sound. */
export interface SoundNote {
  /** Pitch in hertz. */
  frequency: number;
  /** Pitch to glide to by the end of the note. */
  to?: number;
  /** Start time. Defaults to 0. */
  at?: number;
  duration: number;
  /** Peak loudness before the master volume, 0–1. Defaults to 0.15. */
  gain?: number;
  /** Defaults to "sine", the softest timbre. */
  type?: OscillatorType;
  /** Fade-in time. Defaults to 5 ms; longer feels like a swell. */
  attack?: number;
}

/** Synthesized notes, or the URL of an audio file (decoded once and cached). */
export type SoundDefinition = readonly SoundNote[] | string;

export type SoundSet = Partial<Record<SoundName, SoundDefinition>>;

// Pitches (Hz), equal temperament.
const E4 = 329.63;
const G4 = 392;
const B4 = 493.88;
const E5 = 659.25;
const G5 = 783.99;
const A5 = 880;
const B5 = 987.77;
const C6 = 1046.5;
const E6 = 1318.51;
const G6 = 1567.98;

/**
 * The default palette: short, quiet and consonant, so repeated sounds stay pleasant. Outcomes
 * are melodic: success rises through a major chord, errors fall a minor third, notifications
 * ring like a small bell.
 */
export const defaultSounds: Readonly<Record<SoundName, readonly SoundNote[]>> = {
  tap: [{ frequency: 1600, to: 1100, duration: 0.04, gain: 0.12, attack: 0.002 }],
  toggleOn: [
    { frequency: A5, duration: 0.06, gain: 0.13 },
    { frequency: E6, at: 0.05, duration: 0.09, gain: 0.13 },
  ],
  toggleOff: [
    { frequency: E6, duration: 0.06, gain: 0.1 },
    { frequency: A5, at: 0.05, duration: 0.09, gain: 0.1 },
  ],
  select: [{ frequency: C6, duration: 0.08, gain: 0.1, type: "triangle" }],
  open: [{ frequency: 520, to: 780, duration: 0.16, gain: 0.08, attack: 0.04 }],
  close: [{ frequency: 780, to: 520, duration: 0.13, gain: 0.06, attack: 0.03 }],
  step: [
    { frequency: G5, duration: 0.07, gain: 0.12 },
    { frequency: C6, at: 0.06, duration: 0.12, gain: 0.12 },
  ],
  success: [
    { frequency: C6, duration: 0.2, gain: 0.13 },
    { frequency: E6, at: 0.08, duration: 0.22, gain: 0.13 },
    { frequency: G6, at: 0.16, duration: 0.4, gain: 0.13 },
    { frequency: G6 * 2, at: 0.16, duration: 0.3, gain: 0.03 },
  ],
  error: [
    { frequency: G4, duration: 0.16, gain: 0.15, type: "triangle" },
    { frequency: E4, at: 0.13, duration: 0.3, gain: 0.15, type: "triangle" },
  ],
  warning: [
    { frequency: A5, duration: 0.12, gain: 0.12, type: "triangle" },
    { frequency: A5, at: 0.17, duration: 0.16, gain: 0.12, type: "triangle" },
  ],
  notification: [
    { frequency: E6, duration: 0.55, gain: 0.12 },
    { frequency: E6 * 2, duration: 0.3, gain: 0.03 },
    { frequency: B5, at: 0.15, duration: 0.7, gain: 0.12 },
    { frequency: B5 * 2, at: 0.15, duration: 0.35, gain: 0.03 },
  ],
  attention: [
    { frequency: E5, duration: 0.16, gain: 0.12 },
    { frequency: A5, at: 0.12, duration: 0.32, gain: 0.12 },
  ],
  destructive: [
    { frequency: B4 / 2, to: B4 / 4, duration: 0.24, gain: 0.25 },
    { frequency: B4, to: B4 / 2, duration: 0.12, gain: 0.05, type: "triangle" },
  ],
};
