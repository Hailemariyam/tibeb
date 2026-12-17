import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSoundEngine } from "./engine.js";
import { defaultSounds } from "./sounds.js";

class FakeParam {
  value = 0;
  events: [string, number, number][] = [];
  setValueAtTime(value: number, time: number) {
    this.events.push(["set", value, time]);
  }
  exponentialRampToValueAtTime(value: number, time: number) {
    this.events.push(["ramp", value, time]);
  }
}

class FakeNode {
  connect = vi.fn();
  disconnect = vi.fn();
}

class FakeOscillator extends FakeNode {
  type = "sine";
  frequency = new FakeParam();
  start = vi.fn();
  stop = vi.fn();
  onended: (() => void) | null = null;
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  state = "suspended";
  currentTime = 1;
  destination = new FakeNode();
  oscillators: FakeOscillator[] = [];
  gains: FakeGain[] = [];
  resume = vi.fn(() => {
    this.state = "running";
    return Promise.resolve();
  });
  constructor() {
    FakeAudioContext.instances.push(this);
  }
  createOscillator() {
    const oscillator = new FakeOscillator();
    this.oscillators.push(oscillator);
    return oscillator;
  }
  createGain() {
    const gain = new FakeGain();
    this.gains.push(gain);
    return gain;
  }
  createBiquadFilter() {
    return Object.assign(new FakeNode(), { type: "", frequency: new FakeParam() });
  }
  createBufferSource() {
    return Object.assign(new FakeNode(), { buffer: null, start: vi.fn() });
  }
  decodeAudioData = vi.fn(async () => ({ duration: 0.5 }));
}

beforeEach(() => {
  FakeAudioContext.instances = [];
  vi.stubGlobal("AudioContext", FakeAudioContext);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createSoundEngine", () => {
  it("creates the audio context lazily and resumes it on play", () => {
    const engine = createSoundEngine();
    expect(engine.supported).toBe(true);
    expect(FakeAudioContext.instances).toHaveLength(0);

    engine.play("tap");
    const [context] = FakeAudioContext.instances;
    expect(context).toBeDefined();
    expect(context!.resume).toHaveBeenCalledOnce();
  });

  it("synthesizes one oscillator per note, each with a fading envelope", () => {
    const engine = createSoundEngine();
    engine.play("success");
    const context = FakeAudioContext.instances[0]!;
    expect(context.oscillators).toHaveLength(defaultSounds.success.length);
    const first = context.oscillators[0]!;
    expect(first.start).toHaveBeenCalledOnce();
    expect(first.stop).toHaveBeenCalledOnce();
    expect(first.frequency.events[0]?.[1]).toBe(defaultSounds.success[0]!.frequency);
    // Every envelope ends silent, so notes never click off.
    const envelopes = context.gains.slice(1);
    for (const envelope of envelopes) {
      expect(envelope.gain.events.at(-1)?.[1]).toBeLessThan(0.001);
    }
  });

  it("does not repeat the same sound within the minimum interval", () => {
    const engine = createSoundEngine({ minInterval: 1000 });
    engine.play("tap");
    engine.play("tap");
    engine.play("select");
    const context = FakeAudioContext.instances[0]!;
    expect(context.oscillators).toHaveLength(2);
  });

  it("is silent at volume 0 and applies volume changes to the output", () => {
    const engine = createSoundEngine({ volume: 0 });
    engine.play("tap");
    expect(FakeAudioContext.instances).toHaveLength(0);

    engine.setVolume(0.8);
    engine.play("tap");
    const output = FakeAudioContext.instances[0]!.gains[0]!;
    expect(output.gain.value).toBe(0.8);
    engine.setVolume(2);
    expect(output.gain.events.at(-1)?.[1]).toBe(1);
  });

  it("uses custom notes, and decodes audio files once", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    }));
    vi.stubGlobal("fetch", fetchMock);
    const engine = createSoundEngine({
      minInterval: 0,
      sounds: { tap: [{ frequency: 440, duration: 0.1 }], success: "/sounds/success.mp3" },
    });
    engine.play("tap");
    const context = FakeAudioContext.instances[0]!;
    expect(context.oscillators[0]!.frequency.events[0]?.[1]).toBe(440);

    engine.play("success");
    engine.play("success");
    await vi.waitFor(() => expect(context.decodeAudioData).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("does nothing, and does not throw, where audio is unsupported", () => {
    vi.stubGlobal("AudioContext", undefined);
    const engine = createSoundEngine();
    expect(engine.supported).toBe(false);
    expect(() => engine.play("error")).not.toThrow();
  });
});
