import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../../config/constants';
import { eventBus } from '../../kernel/eventBus';
import {
  CALM_MODE_LOWPASS_HZ,
  CALM_MODE_PEAK_ATTENUATION,
  MAX_SFX_POLYPHONY,
  OdysseyAudioEngine,
  resolveAmbienceId,
  resolveAudioAssetUrl,
  SFX_REFERENCE_TRIM,
  sliderToBusGain,
} from '../AudioEngine';

interface ScheduledTargetCall {
  target: number;
  startTime: number;
  timeConstant: number;
}

class MockAudioParam {
  value = 1;
  targetCalls: ScheduledTargetCall[] = [];
  valueAtTimeCalls: Array<{ value: number; time: number }> = [];
  cancelled = 0;

  setValueAtTime(value: number, time: number): this {
    this.value = value;
    this.valueAtTimeCalls.push({ value, time });
    return this;
  }

  linearRampToValueAtTime(value: number): this {
    this.value = value;
    return this;
  }

  exponentialRampToValueAtTime(value: number): this {
    this.value = value;
    return this;
  }

  setTargetAtTime(target: number, startTime: number, timeConstant: number): this {
    this.value = target;
    this.targetCalls.push({ target, startTime, timeConstant });
    return this;
  }

  cancelScheduledValues(): this {
    this.cancelled += 1;
    return this;
  }
}

class MockNode {
  connections: MockNode[] = [];
  disconnected = false;

  connect(dest: MockNode): MockNode {
    this.connections.push(dest);
    return dest;
  }

  disconnect(): void {
    this.disconnected = true;
  }
}

class MockGainNode extends MockNode {
  gain = new MockAudioParam();
}

class MockBiquadFilterNode extends MockNode {
  type: BiquadFilterType = 'lowpass';
  frequency = new MockAudioParam();
  Q = new MockAudioParam();
}

class MockDynamicsCompressorNode extends MockNode {
  threshold = new MockAudioParam();
  knee = new MockAudioParam();
  ratio = new MockAudioParam();
  attack = new MockAudioParam();
  release = new MockAudioParam();
}

class MockOscillatorNode extends MockNode {
  type: OscillatorType = 'sine';
  frequency = new MockAudioParam();
  started = false;
  stopped = false;
  start(): void {
    this.started = true;
  }
  stop(): void {
    this.stopped = true;
  }
}

class MockBufferSourceNode extends MockNode {
  buffer: AudioBuffer | null = null;
  loop = false;
  playbackRate = new MockAudioParam();
  onended: (() => void) | null = null;
  started = false;
  stopped = false;
  start(): void {
    this.started = true;
  }
  stop(): void {
    this.stopped = true;
  }
}

class MockAudioContext {
  state: AudioContextState = 'running';
  currentTime = 10;
  sampleRate = 44100;
  destination = new MockNode();

  gainNodes: MockGainNode[] = [];
  filterNodes: MockBiquadFilterNode[] = [];
  compressors: MockDynamicsCompressorNode[] = [];
  bufferSources: MockBufferSourceNode[] = [];
  decodedBuffers: AudioBuffer[] = [];

  createGain(): MockGainNode {
    const node = new MockGainNode();
    this.gainNodes.push(node);
    return node;
  }

  createBiquadFilter(): MockBiquadFilterNode {
    const node = new MockBiquadFilterNode();
    this.filterNodes.push(node);
    return node;
  }

  createDynamicsCompressor(): MockDynamicsCompressorNode {
    const node = new MockDynamicsCompressorNode();
    this.compressors.push(node);
    return node;
  }

  createOscillator(): MockOscillatorNode {
    return new MockOscillatorNode();
  }

  createBufferSource(): MockBufferSourceNode {
    const node = new MockBufferSourceNode();
    this.bufferSources.push(node);
    return node;
  }

  createBuffer(channels: number, length: number, sampleRate: number): AudioBuffer {
    const data = new Float32Array(length);
    return {
      numberOfChannels: channels,
      length,
      sampleRate,
      duration: length / sampleRate,
      getChannelData: () => data,
    } as unknown as AudioBuffer;
  }

  async decodeAudioData(): Promise<AudioBuffer> {
    const buf = this.createBuffer(2, 44100, 44100);
    this.decodedBuffers.push(buf);
    return buf;
  }

  async resume(): Promise<void> {
    this.state = 'running';
  }
}

describe('AudioEngine (M4 Track A · T4.1)', () => {
  let mockCtx: MockAudioContext;
  let originalWindow: unknown;
  let originalFetch: unknown;

  beforeEach(() => {
    originalWindow = (globalThis as Record<string, unknown>).window;
    originalFetch = (globalThis as Record<string, unknown>).fetch;
    mockCtx = new MockAudioContext();

    const listeners = new Map<string, Set<EventListener>>();
    const mockWindow = {
      AudioContext: function MockAudioContextCtor() {
        return mockCtx;
      },
      addEventListener: (type: string, fn: EventListener) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(fn);
      },
      removeEventListener: (type: string, fn: EventListener) => {
        listeners.get(type)?.delete(fn);
      },
      _listeners: listeners,
    };

    (globalThis as Record<string, unknown>).window = mockWindow;
    (globalThis as Record<string, unknown>).fetch = vi.fn(async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(16),
    }));
  });

  afterEach(() => {
    eventBus.clear();
    if (originalWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = originalWindow;
    }
    if (originalFetch === undefined) {
      delete (globalThis as Record<string, unknown>).fetch;
    } else {
      (globalThis as Record<string, unknown>).fetch = originalFetch;
    }
    vi.restoreAllMocks();
  });

  it('maps 0..1 sliders with squared curve and enforces true silence at 0', () => {
    expect(sliderToBusGain(0)).toBe(0);
    expect(sliderToBusGain(-0.5)).toBe(0);
    expect(sliderToBusGain(Number.NaN)).toBe(0);
    expect(sliderToBusGain(0.5)).toBeCloseTo(0.25, 6);
    expect(sliderToBusGain(0.85)).toBeCloseTo(0.7225, 6);
    expect(sliderToBusGain(1)).toBe(1);
    expect(sliderToBusGain(1.5)).toBe(1);
  });

  it('resolves relative audio asset URLs safely for itch.io subfolder hosting', () => {
    expect(resolveAudioAssetUrl('audio/ambience/amb_horse_creak.mp3', './')).toBe(
      './audio/ambience/amb_horse_creak.mp3',
    );
    expect(resolveAudioAssetUrl('/audio/sfx/dice_clatter.mp3', '/odyssey/')).toBe(
      '/odyssey/audio/sfx/dice_clatter.mp3',
    );
    expect(resolveAudioAssetUrl('audio/sfx/bow_twang.mp3', '/game')).toBe(
      '/game/audio/sfx/bow_twang.mp3',
    );
  });

  it('maps legacy scene ambience tags and scene IDs to optimal production tracks', () => {
    expect(resolveAmbienceId('amb_horse_creak')).toBe('amb_horse_creak');
    expect(resolveAmbienceId('scene_07_siren_mast')).toBe('amb_siren_sea');
    expect(resolveAmbienceId('scene_11_olive_bed_dawn')).toBe('amb_ithaca_dawn');
    expect(resolveAmbienceId('amb_storm_sea', 'scene_07_siren_mast')).toBe(
      'amb_siren_sea',
    );
    expect(resolveAmbienceId('amb_circe_hearth', 'scene_11_olive_bed_dawn')).toBe(
      'amb_ithaca_dawn',
    );
    expect(resolveAmbienceId('amb_strait_maelstrom')).toBe('amb_storm_sea');
    expect(resolveAmbienceId('none')).toBe('none');
  });

  it('builds 4-bus graph with -1.5 dB Master Limiter and dedicated ducking buses without overwriting sliders', () => {
    const engine = new OdysseyAudioEngine();
    engine.init({
      ...DEFAULT_SETTINGS,
      masterVolume: 0.8,
      musicVolume: 0.5,
      ambienceVolume: 0.6,
      sfxVolume: 0.0,
    });
    engine.unlock();

    // gainNodes order in ensureGraph: [master, music, musicDuck, ambience, ambienceDuck, sfx]
    const [master, music, musicDuck, ambience, ambienceDuck, sfx] = mockCtx.gainNodes;
    expect(mockCtx.compressors[0].threshold.value).toBe(-1.5);
    expect(master.gain.value).toBeCloseTo(0.64, 6);
    expect(music.gain.value).toBeCloseTo(0.25, 6);
    expect(ambience.gain.value).toBeCloseTo(0.36, 6);
    expect(sfx.gain.value).toBe(0);

    // Ducking acts strictly on musicDuck & ambienceDuck, leaving player slider buses untouched
    engine.duckBrief(0.8, 0.5);
    expect(music.gain.value).toBeCloseTo(0.25, 6);
    expect(ambience.gain.value).toBeCloseTo(0.36, 6);
    expect(musicDuck.gain.targetCalls.length).toBe(2);
    expect(ambienceDuck.gain.targetCalls.length).toBe(2);
    expect(ambienceDuck.gain.targetCalls[0].target).toBeCloseTo(0.5, 4);
    expect(ambienceDuck.gain.targetCalls[1].target).toBe(1.0);

    engine.dispose();
  });

  it('applies Calm Mode auditory protection (peak reduction + lowpass) on high-transient SFX', async () => {
    const engine = new OdysseyAudioEngine();
    engine.init({ ...DEFAULT_SETTINGS, calmMode: true });
    engine.unlock();

    // Prime buffer cache for dice_shatter
    engine.playSfx('dice_shatter', 1.0);
    await vi.waitFor(() => {
      expect(engine.getDiagnostics().cachedBufferCount).toBeGreaterThanOrEqual(1);
    });

    const filtersBefore = mockCtx.filterNodes.length;
    const gainsBefore = mockCtx.gainNodes.length;
    engine.playSfx('dice_shatter', 1.0);

    // Calm Mode inserts a 1800 Hz soft lowpass filter and reduces peak by ~5 dB (0.562)
    expect(mockCtx.filterNodes.length).toBe(filtersBefore + 1);
    const calmFilter = mockCtx.filterNodes[mockCtx.filterNodes.length - 1];
    expect(calmFilter.type).toBe('lowpass');
    expect(calmFilter.frequency.value).toBe(CALM_MODE_LOWPASS_HZ);

    const voiceGain = mockCtx.gainNodes[gainsBefore];
    // With ±11% jitter around 1.0 * SFX_REFERENCE_TRIM * CALM_MODE_PEAK_ATTENUATION
    const expectedCenter = SFX_REFERENCE_TRIM * CALM_MODE_PEAK_ATTENUATION;
    expect(voiceGain.gain.value).toBeGreaterThan(expectedCenter * 0.85);
    expect(voiceGain.gain.value).toBeLessThan(expectedCenter * 1.15);

    engine.dispose();
  });

  it('enforces max_polyphony = 4 per SFX and gracefully upgrades ambience from procedural to decoded sample', async () => {
    const engine = new OdysseyAudioEngine();
    engine.init({ ...DEFAULT_SETTINGS, calmMode: false });
    engine.unlock();

    // Trigger ambience via camera:focus + audio:ambience (verifying scene_07 override)
    eventBus.emit('camera:focus', {
      sceneId: 'scene_07_siren_mast',
      hotspotId: null,
      camera: { x: 0.5, y: 0.5, zoom: 1 },
    });
    eventBus.emit('audio:ambience', { ambienceId: 'amb_storm_sea', fadeMs: 400 });

    await vi.waitFor(() => {
      expect(engine.getDiagnostics().activeAmbienceIsSample).toBe(true);
    });
    expect(engine.getDiagnostics().currentAmbienceId).toBe('amb_siren_sea');

    // Prime dice_clatter buffer, then fire 6 overlapping hits -> capped at MAX_SFX_POLYPHONY (4)
    engine.playSfx('dice_clatter', 0.9);
    await vi.waitFor(() => {
      expect(mockCtx.decodedBuffers.length).toBeGreaterThanOrEqual(2);
    });
    for (let i = 0; i < 6; i++) {
      engine.playSfx('dice_clatter', 0.9);
    }
    expect(engine.getDiagnostics().activeSfxVoiceCount).toBeLessThanOrEqual(
      MAX_SFX_POLYPHONY,
    );

    // Clean disposal stops active voices, ambience, and unsubscribes event listeners
    engine.dispose();
    const diag = engine.getDiagnostics();
    expect(diag.initialized).toBe(false);
    expect(diag.currentAmbienceId).toBeNull();
    expect(diag.activeSfxVoiceCount).toBe(0);
  });

  it('never throws when running in headless Node without window or fetch', () => {
    delete (globalThis as Record<string, unknown>).window;
    delete (globalThis as Record<string, unknown>).fetch;

    const engine = new OdysseyAudioEngine();
    expect(() => {
      engine.init(DEFAULT_SETTINGS);
      engine.unlock();
      engine.setAmbience('amb_horse_creak', 500);
      engine.playSfx('dice_clatter', 0.8);
      engine.duckBrief(0.5);
      engine.dispose();
    }).not.toThrow();
  });
});
