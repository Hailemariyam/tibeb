import { defaultSounds, type SoundName, type SoundNote, type SoundSet } from "./sounds.js";

export interface SoundEngineOptions {
  /** Master volume, 0–1. Defaults to 0.5. */
  volume?: number;
  /** Replacements for the default sounds. */
  sounds?: SoundSet;
  /** The same sound is not repeated within this many milliseconds. Defaults to 60. */
  minInterval?: number;
}

export interface SoundEngine {
  /** Plays a sound now. Never throws: sound is an enhancement, not part of the interaction. */
  play(name: SoundName): void;
  setVolume(volume: number): void;
  setSounds(sounds: SoundSet | undefined): void;
  /** Whether this browser can play audio at all. */
  readonly supported: boolean;
}

type AudioContextConstructor = new () => AudioContext;

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  const candidate = window as Window & { webkitAudioContext?: AudioContextConstructor };
  return window.AudioContext ?? candidate.webkitAudioContext ?? null;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const SILENCE = 0.0001;

/**
 * Plays interface sounds with the Web Audio API. Default sounds are synthesized, so there are
 * no files to download. The audio context is created on the first `play`, which browsers only
 * allow after a user gesture; sounds requested before that are skipped.
 */
export function createSoundEngine(options: SoundEngineOptions = {}): SoundEngine {
  const Context = getAudioContextConstructor();
  const minInterval = options.minInterval ?? 60;
  let volume = clamp(options.volume ?? 0.5);
  let overrides: SoundSet = options.sounds ?? {};
  let context: AudioContext | null = null;
  let output: GainNode | null = null;
  const lastPlayed = new Map<SoundName, number>();
  const buffers = new Map<string, Promise<AudioBuffer | null>>();

  function ensureContext(): { context: AudioContext; output: GainNode } | null {
    if (!Context) return null;
    if (!context || !output) {
      context = new Context();
      // A gentle low-pass keeps every timbre soft, whatever the speakers.
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 6000;
      output = context.createGain();
      output.gain.value = volume;
      output.connect(filter);
      filter.connect(context.destination);
    }
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    return { context, output };
  }

  function playNotes(ctx: AudioContext, destination: AudioNode, notes: readonly SoundNote[]) {
    const start = ctx.currentTime + 0.005;
    for (const note of notes) {
      const begin = start + (note.at ?? 0);
      const end = begin + note.duration;
      const oscillator = ctx.createOscillator();
      oscillator.type = note.type ?? "sine";
      oscillator.frequency.setValueAtTime(note.frequency, begin);
      if (note.to) oscillator.frequency.exponentialRampToValueAtTime(note.to, end);
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(SILENCE, begin);
      envelope.gain.exponentialRampToValueAtTime(
        Math.max(SILENCE, note.gain ?? 0.15),
        begin + (note.attack ?? 0.005),
      );
      envelope.gain.exponentialRampToValueAtTime(SILENCE, end);
      oscillator.connect(envelope);
      envelope.connect(destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(begin);
      oscillator.stop(end + 0.02);
    }
  }

  function playFile(ctx: AudioContext, destination: AudioNode, url: string) {
    let buffer = buffers.get(url);
    if (!buffer) {
      buffer = fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`Could not load sound ${url}`);
          return response.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null);
      buffers.set(url, buffer);
    }
    void buffer.then((decoded) => {
      if (!decoded) return;
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.connect(destination);
      source.start();
    });
  }

  return {
    supported: Context !== null,
    play(name) {
      if (volume === 0) return;
      const now = typeof performance === "undefined" ? Date.now() : performance.now();
      const last = lastPlayed.get(name);
      if (last !== undefined && now - last < minInterval) return;
      try {
        const audio = ensureContext();
        if (!audio) return;
        lastPlayed.set(name, now);
        const definition = overrides[name] ?? defaultSounds[name];
        if (typeof definition === "string") playFile(audio.context, audio.output, definition);
        else playNotes(audio.context, audio.output, definition);
      } catch {
        // Audio can fail for reasons outside the app's control; the interaction still works.
      }
    },
    setVolume(next) {
      volume = clamp(next);
      if (context && output) output.gain.setValueAtTime(volume, context.currentTime);
    },
    setSounds(next) {
      overrides = next ?? {};
    },
  };
}
