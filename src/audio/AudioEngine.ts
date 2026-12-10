import { DEFAULT_SETTINGS } from '../config/constants';
import { eventBus } from '../kernel/eventBus';
import type { GameSettings } from '../kernel/types';
import {
  playProceduralSfx,
  startProceduralAmbience,
  type ProceduralAmbienceHandle,
} from './sfxSynth';

/**
 * 将 0..1 滑块值映射为听感均衡的平方增益（遵循 audio-design 技能 Pattern 1：0 即真静音）。
 */
export function sliderToBusGain(slider01: number): number {
  const clamped = Math.max(0, Math.min(1, slider01));
  if (clamped <= 0) {
    return 0;
  }
  return clamped * clamped;
}

/**
 * 单 AudioContext 4 总线混音引擎（master / music / ambience / sfx），
 * 附带 Master Limiter 防削波、首次点击自动解锁、事件总线自动监听。
 */
class OdysseyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private settings: GameSettings = { ...DEFAULT_SETTINGS };
  private currentAmbienceId: string | null = null;
  private pendingAmbienceId: string | null = null;
  private activeAmbience: ProceduralAmbienceHandle | null = null;
  private initialized = false;
  private unsubscribers: Array<() => void> = [];

  init(initialSettings?: GameSettings): void {
    if (initialSettings) {
      this.settings = { ...initialSettings };
    }
    if (this.initialized) {
      this.applySettings(this.settings);
      return;
    }
    this.initialized = true;

    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
      this.unsubscribers.push(() => {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      });
    }

    this.unsubscribers.push(
      eventBus.on('audio:sfx', ({ sfxId, volume }) => {
        this.playSfx(sfxId, volume);
      }),
      eventBus.on('audio:ambience', ({ ambienceId, fadeMs }) => {
        this.setAmbience(ambienceId, fadeMs);
      }),
      eventBus.on('thought:unlocked', () => {
        this.playSfx('thought_unlock', 0.9);
      }),
      eventBus.on('thought:internalized', () => {
        this.playSfx('thought_internalized', 1.0);
      }),
      eventBus.on('vital:danger', () => {
        this.playSfx('vital_danger', 1.0);
        this.duckBrief(0.8);
      }),
    );
  }

  private ensureGraph(): AudioContext | null {
    if (this.ctx) {
      return this.ctx;
    }
    if (typeof window === 'undefined') {
      return null;
    }
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) {
      return null;
    }

    const ctx = new Ctor();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 12;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;

    const master = ctx.createGain();
    const music = ctx.createGain();
    const musicDuck = ctx.createGain();
    const ambience = ctx.createGain();
    const sfx = ctx.createGain();

    musicDuck.gain.value = 1;

    music.connect(musicDuck);
    musicDuck.connect(master);
    ambience.connect(master);
    sfx.connect(master);
    master.connect(limiter);
    limiter.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = master;
    this.musicGain = music;
    this.musicDuckGain = musicDuck;
    this.ambienceGain = ambience;
    this.sfxGain = sfx;

    this.applySettings(this.settings);
    return ctx;
  }

  unlock(): void {
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.pendingAmbienceId && !this.activeAmbience) {
          this.setAmbience(this.pendingAmbienceId, 700);
        }
      });
    } else if (this.pendingAmbienceId && !this.activeAmbience) {
      this.setAmbience(this.pendingAmbienceId, 700);
    }
  }

  applySettings(settings: GameSettings): void {
    this.settings = { ...settings };
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.ambienceGain || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(sliderToBusGain(settings.masterVolume), now, 0.03);
    this.musicGain.gain.setTargetAtTime(sliderToBusGain(settings.musicVolume), now, 0.03);
    this.ambienceGain.gain.setTargetAtTime(sliderToBusGain(settings.ambienceVolume), now, 0.03);
    this.sfxGain.gain.setTargetAtTime(sliderToBusGain(settings.sfxVolume), now, 0.03);
  }

  playSfx(sfxId: string, volume = 1): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxGain || ctx.state !== 'running') {
      return;
    }
    playProceduralSfx(ctx, this.sfxGain, sfxId, volume);
  }

  setAmbience(ambienceId: string, fadeMs = 800): void {
    this.pendingAmbienceId = ambienceId;
    if (this.currentAmbienceId === ambienceId && this.activeAmbience) {
      return;
    }
    const ctx = this.ensureGraph();
    if (!ctx || !this.ambienceGain || ctx.state !== 'running') {
      return;
    }
    const fadeSec = Math.max(0.1, fadeMs / 1000);
    if (this.activeAmbience) {
      this.activeAmbience.stop(fadeSec * 0.7);
      this.activeAmbience = null;
    }
    this.currentAmbienceId = ambienceId;
    if (!ambienceId || ambienceId === 'none') {
      return;
    }
    this.activeAmbience = startProceduralAmbience(
      ctx,
      this.ambienceGain,
      ambienceId,
      fadeSec,
    );
  }

  duckBrief(durationSec = 0.65): void {
    if (!this.ctx || !this.musicDuckGain) return;
    const now = this.ctx.currentTime;
    this.musicDuckGain.gain.cancelScheduledValues(now);
    this.musicDuckGain.gain.setTargetAtTime(0.4, now, 0.04);
    this.musicDuckGain.gain.setTargetAtTime(1.0, now + durationSec, 0.25);
  }

  dispose(): void {
    if (this.activeAmbience) {
      this.activeAmbience.stop(0.05);
      this.activeAmbience = null;
    }
    this.currentAmbienceId = null;
    for (const unsub of this.unsubscribers) {
      unsub();
    }
    this.unsubscribers = [];
    this.initialized = false;
  }
}

export const audioEngine = new OdysseyAudioEngine();
