import { DEFAULT_SETTINGS } from '../config/constants';
import { eventBus } from '../kernel/eventBus';
import type { GameSettings } from '../kernel/types';
import {
  isHighTransientSfx,
  playProceduralSfx,
  startProceduralAmbience,
  type ProceduralAmbienceHandle,
} from './sfxSynth';

/**
 * 与 scripts/verify-audio-loudness.py 严格对齐的参考总线标定常量：
 * 在 DEFAULT_SETTINGS（master=0.85, ambience=0.80, sfx=0.85）下，
 * 使已校准至 -24 LUFS 的母带音景与 SFX 实机混音落在 -24 LUFS (±2) / <= -1 dBTP。
 */
export const AMBIENCE_REFERENCE_TRIM = 1.95;
export const SFX_REFERENCE_TRIM = 1.35;
export const MAX_SFX_POLYPHONY = 4;
export const CALM_MODE_PEAK_ATTENUATION = 0.562; // -5.0 dB（落在 4~6 dB 柔化区间内）
export const CALM_MODE_LOWPASS_HZ = 1800;

/**
 * 7 段正式循环环境音景映射（落盘于 public/audio/ambience/*.mp3）
 */
export const AMBIENCE_TRACK_PATHS: Readonly<Record<string, string>> = {
  amb_horse_creak: 'audio/ambience/amb_horse_creak.mp3',
  amb_cave_fire: 'audio/ambience/amb_cave_fire.mp3',
  amb_storm_sea: 'audio/ambience/amb_storm_sea.mp3',
  amb_circe_hearth: 'audio/ambience/amb_circe_hearth.mp3',
  amb_underworld_wind: 'audio/ambience/amb_underworld_wind.mp3',
  amb_siren_sea: 'audio/ambience/amb_siren_sea.mp3',
  amb_ithaca_dawn: 'audio/ambience/amb_ithaca_dawn.mp3',
};

/**
 * 场景 ID 到最佳专属音景的权威映射表（支持直接传入 sceneId 或修正旧章节脚本标签）
 */
const SCENE_PREFERRED_AMBIENCE: Readonly<Record<string, string>> = {
  scene_00_trojan_horse: 'amb_horse_creak',
  scene_01_cyclops_cave: 'amb_cave_fire',
  scene_02_cliff_deck: 'amb_storm_sea',
  scene_03_circe_courtyard: 'amb_circe_hearth',
  scene_04_circe_banquet: 'amb_circe_hearth',
  scene_05_underworld_pit: 'amb_underworld_wind',
  scene_06_mother_mist: 'amb_underworld_wind',
  scene_07_siren_mast: 'amb_siren_sea',
  scene_08_strait_scylla: 'amb_storm_sea',
  scene_09_ithaca_gate: 'amb_horse_creak',
  scene_10_ithaca_hall: 'amb_circe_hearth',
  scene_11_olive_bed_dawn: 'amb_ithaca_dawn',
};

const AMBIENCE_ALIASES: Readonly<Record<string, string>> = {
  amb_strait_maelstrom: 'amb_storm_sea',
  amb_ithaca_courtyard: 'amb_ithaca_dawn',
  amb_ithaca_hall: 'amb_circe_hearth',
};

/**
 * 10 段高辨识度正式 SFX 采样映射（落盘于 public/audio/sfx/*.mp3）
 */
export const SFX_SAMPLE_PATHS: Readonly<Record<string, string>> = {
  dice_clatter: 'audio/sfx/dice_clatter.mp3',
  dice_roll: 'audio/sfx/dice_clatter.mp3',
  dice_crit_success: 'audio/sfx/dice_crit_success.mp3',
  dice_success: 'audio/sfx/dice_success.mp3',
  dice_fail: 'audio/sfx/dice_fail.mp3',
  dice_crit_fail: 'audio/sfx/dice_crit_fail.mp3',
  dice_shatter: 'audio/sfx/dice_shatter.mp3',
  page_turn: 'audio/sfx/page_turn.mp3',
  dialogue_advance: 'audio/sfx/page_turn.mp3',
  vital_danger: 'audio/sfx/vital_danger.mp3',
  vital_hurt: 'audio/sfx/vital_danger.mp3',
  bow_twang: 'audio/sfx/bow_twang.mp3',
  homecomer_breeze: 'audio/sfx/homecomer_breeze.mp3',
};

/** 需要短暂压低环境音与音乐总线（ambienceDuck / musicDuck）的重大演出 SFX */
const DUCKING_SFX_DURATIONS: Readonly<Record<string, number>> = {
  dice_crit_success: 1.1,
  dice_success: 0.55,
  dice_crit_fail: 0.9,
  dice_shatter: 1.25,
  vital_danger: 0.95,
  bow_twang: 1.25,
  homecomer_breeze: 2.2,
  roar_cyclops: 0.85,
  thunder_crack: 0.85,
  impact_heavy: 0.65,
  mist_shatter: 0.75,
  hud_shatter: 0.75,
};

/** 旋律/和声类 SFX 使用较克制的音高微扰（±2%），打击/翻页类使用 ±4.5% */
const TONAL_SFX = new Set([
  'dice_crit_success',
  'dice_success',
  'bow_twang',
  'homecomer_breeze',
]);

interface ActiveBufferVoice {
  stop: () => void;
}

/**
 * 将 0..1 滑块值映射为听感均衡的平方增益（遵循 audio-design 技能 Pattern 1：0 即真静音）。
 */
export function sliderToBusGain(slider01: number): number {
  if (!Number.isFinite(slider01)) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(1, slider01));
  if (clamped <= 0) {
    return 0;
  }
  return clamped * clamped;
}

/**
 * 基于 Vite `import.meta.env.BASE_URL` 解析相对音频资源路径，
 * 100% 兼容本地开发与 itch.io CDN 子目录托管。
 */
export function resolveAudioAssetUrl(relativePath: string, baseUrl?: string): string {
  const rawBase =
    baseUrl ??
    ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || './');
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanRel = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanRel}`;
}

/**
 * 将传入的 ambienceId 或场景 ID 规范化为正式环境音景 ID。
 * 保持与 scene.ambience 100% 兼容，同时自动为 scene_07_siren_mast / scene_11_olive_bed_dawn
 * 映射专属音景，避免旧章节 Ink #amb 标签覆盖新音景。
 */
export function resolveAmbienceId(
  ambienceId: string,
  currentSceneId?: string | null,
): string {
  if (!ambienceId || ambienceId === 'none') {
    return 'none';
  }
  if (SCENE_PREFERRED_AMBIENCE[ambienceId]) {
    return SCENE_PREFERRED_AMBIENCE[ambienceId];
  }
  // 兼容旧剧本行内标签（如 scene_07_siren_mast 行内带 #amb:amb_storm_sea，scene_11_olive_bed_dawn 带 #amb:amb_circe_hearth）
  if (currentSceneId === 'scene_07_siren_mast' && ambienceId === 'amb_storm_sea') {
    return 'amb_siren_sea';
  }
  if (currentSceneId === 'scene_11_olive_bed_dawn' && ambienceId === 'amb_circe_hearth') {
    return 'amb_ithaca_dawn';
  }
  if (AMBIENCE_ALIASES[ambienceId]) {
    return AMBIENCE_ALIASES[ambienceId];
  }
  return ambienceId;
}

/**
 * 单 AudioContext 4 总线混音引擎：
 *   music -> musicDuck -> master -> limiter(-1.5 dB) -> destination
 *   ambience -> ambienceDuck -> master -> limiter(-1.5 dB) -> destination
 *   sfx -> master -> limiter(-1.5 dB) -> destination
 *
 * 特性：
 * - 按需异步 fetch + decodeAudioData 缓存 public/audio/*.mp3，加载前或离线自动无缝回退程序化合成；
 * - 环境音平滑交叉淡化过渡；
 * - SFX 音高/音量微扰、同种 SFX 最大并发限制（max_polyphony = 4）；
 * - 独立 musicDuck / ambienceDuck 总线，绝不覆写玩家音量滑块；
 * - Calm Mode 听觉保护（强冲击/高频突刺 SFX 自动降峰 5 dB + 1800 Hz 柔和低通）。
 */
export class OdysseyAudioEngine {
  private ctx: AudioContext | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceDuckGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private settings: GameSettings = { ...DEFAULT_SETTINGS };
  private currentSceneId: string | null = null;
  private currentAmbienceId: string | null = null;
  private pendingAmbienceId: string | null = null;
  private activeAmbience: ProceduralAmbienceHandle | null = null;
  private activeAmbienceIsSample = false;
  private ambienceTransitionSeq = 0;

  private bufferCache = new Map<string, AudioBuffer>();
  private inFlightLoads = new Map<string, Promise<AudioBuffer | null>>();
  private failedPaths = new Set<string>();
  private activeSfxVoices = new Map<string, Set<ActiveBufferVoice>>();
  private preloadedCoreSfx = false;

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
      eventBus.on('camera:focus', ({ sceneId }) => {
        this.currentSceneId = sceneId;
      }),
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
    // Master Limiter：-1.5 dB 峰值硬保护，杜绝多轨并发削波
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.5;
    limiter.knee.value = 6;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;

    const master = ctx.createGain();
    const music = ctx.createGain();
    const musicDuck = ctx.createGain();
    const ambience = ctx.createGain();
    const ambienceDuck = ctx.createGain();
    const sfx = ctx.createGain();

    musicDuck.gain.value = 1;
    ambienceDuck.gain.value = 1;

    music.connect(musicDuck);
    musicDuck.connect(master);
    ambience.connect(ambienceDuck);
    ambienceDuck.connect(master);
    sfx.connect(master);
    master.connect(limiter);
    limiter.connect(ctx.destination);

    this.ctx = ctx;
    this.limiter = limiter;
    this.masterGain = master;
    this.musicGain = music;
    this.musicDuckGain = musicDuck;
    this.ambienceGain = ambience;
    this.ambienceDuckGain = ambienceDuck;
    this.sfxGain = sfx;

    this.applySettings(this.settings);
    return ctx;
  }

  unlock(): void {
    const ctx = this.ensureGraph();
    if (!ctx) return;

    const onRunning = () => {
      this.warmPreloadCoreSfx();
      if (this.pendingAmbienceId && !this.activeAmbience) {
        this.setAmbience(this.pendingAmbienceId, 700);
      }
    };

    if (ctx.state === 'suspended') {
      void ctx.resume().then(onRunning).catch(() => {
        // ignore autoplay block before user gesture
      });
    } else {
      onRunning();
    }
  }

  applySettings(settings: GameSettings): void {
    this.settings = { ...settings };
    if (
      !this.ctx ||
      !this.masterGain ||
      !this.musicGain ||
      !this.ambienceGain ||
      !this.sfxGain
    ) {
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(
      sliderToBusGain(settings.masterVolume),
      now,
      0.03,
    );
    this.musicGain.gain.setTargetAtTime(
      sliderToBusGain(settings.musicVolume),
      now,
      0.03,
    );
    this.ambienceGain.gain.setTargetAtTime(
      sliderToBusGain(settings.ambienceVolume),
      now,
      0.03,
    );
    this.sfxGain.gain.setTargetAtTime(
      sliderToBusGain(settings.sfxVolume),
      now,
      0.03,
    );
  }

  getSettings(): Readonly<GameSettings> {
    return this.settings;
  }

  private warmPreloadCoreSfx(): void {
    if (this.preloadedCoreSfx) return;
    this.preloadedCoreSfx = true;
    const priorityPaths = [
      SFX_SAMPLE_PATHS.page_turn,
      SFX_SAMPLE_PATHS.dice_clatter,
      SFX_SAMPLE_PATHS.dice_success,
      SFX_SAMPLE_PATHS.dice_fail,
    ];
    for (const rel of priorityPaths) {
      void this.loadAudioBuffer(rel);
    }
  }

  private async loadAudioBuffer(relativePath: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(relativePath);
    if (cached) {
      return cached;
    }
    if (this.failedPaths.has(relativePath)) {
      return null;
    }
    const existing = this.inFlightLoads.get(relativePath);
    if (existing) {
      return existing;
    }
    if (!this.ctx || typeof fetch !== 'function') {
      return null;
    }

    const url = resolveAudioAssetUrl(relativePath);
    const promise = (async (): Promise<AudioBuffer | null> => {
      try {
        const res = await fetch(url);
        if (!res.ok) {
          this.failedPaths.add(relativePath);
          return null;
        }
        const arrayBuf = await res.arrayBuffer();
        if (!this.ctx || typeof this.ctx.decodeAudioData !== 'function') {
          return null;
        }
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        this.bufferCache.set(relativePath, decoded);
        return decoded;
      } catch {
        this.failedPaths.add(relativePath);
        return null;
      } finally {
        this.inFlightLoads.delete(relativePath);
      }
    })();

    this.inFlightLoads.set(relativePath, promise);
    return promise;
  }

  private startBufferAmbience(
    ctx: AudioContext,
    dest: AudioNode,
    buffer: AudioBuffer,
    fadeSec: number,
  ): ProceduralAmbienceHandle {
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const fadeGain = ctx.createGain();
    const targetGain = AMBIENCE_REFERENCE_TRIM;
    fadeGain.gain.setValueAtTime(0.0001, now);
    fadeGain.gain.linearRampToValueAtTime(targetGain, now + Math.max(0.08, fadeSec));

    source.connect(fadeGain);
    fadeGain.connect(dest);
    source.start(now);

    let stopped = false;
    return {
      stop: (outFade = 0.6) => {
        if (stopped) return;
        stopped = true;
        const t = ctx.currentTime;
        const dur = Math.max(0.05, outFade);
        try {
          fadeGain.gain.cancelScheduledValues(t);
          fadeGain.gain.setValueAtTime(Math.max(0.0001, fadeGain.gain.value), t);
          fadeGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          source.stop(t + dur + 0.05);
        } catch {
          try {
            source.stop();
          } catch {
            // already stopped
          }
        }
        if (typeof setTimeout !== 'undefined') {
          setTimeout(() => {
            try {
              source.disconnect();
              fadeGain.disconnect();
            } catch {
              // ignore
            }
          }, Math.ceil((dur + 0.1) * 1000));
        }
      },
    };
  }

  private playBufferSfx(
    ctx: AudioContext,
    dest: AudioNode,
    canonicalSfxId: string,
    buffer: AudioBuffer,
    volume: number,
  ): void {
    const now = ctx.currentTime;

    // 同种 SFX 最大并发控制（max_polyphony = 4），超出时平滑回收最早声部防止爆音
    let voices = this.activeSfxVoices.get(canonicalSfxId);
    if (!voices) {
      voices = new Set<ActiveBufferVoice>();
      this.activeSfxVoices.set(canonicalSfxId, voices);
    }
    while (voices.size >= MAX_SFX_POLYPHONY) {
      const oldest = voices.values().next().value as ActiveBufferVoice | undefined;
      if (!oldest) break;
      oldest.stop();
      voices.delete(oldest);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Pattern 3：细微随机音高（±2%~4.5%）与微音量偏移（±1.1 dB），杜绝机关枪式重复
    const pitchSpread = TONAL_SFX.has(canonicalSfxId) ? 0.02 : 0.045;
    const rateJitter = 1 + (Math.random() * 2 - 1) * pitchSpread;
    if (source.playbackRate) {
      source.playbackRate.value = rateJitter;
    }

    const volJitter = 1 + (Math.random() * 2 - 1) * 0.11;
    const calmProtect = Boolean(
      this.settings.calmMode && isHighTransientSfx(canonicalSfxId),
    );
    const calmAtten = calmProtect ? CALM_MODE_PEAK_ATTENUATION : 1.0;
    const clampedVol = Math.max(0, Math.min(1.5, volume));
    const finalGain = clampedVol * SFX_REFERENCE_TRIM * volJitter * calmAtten;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(Math.max(0.0001, finalGain), now);

    let chainHead: AudioNode = source;
    if (calmProtect && typeof ctx.createBiquadFilter === 'function') {
      const softLp = ctx.createBiquadFilter();
      softLp.type = 'lowpass';
      softLp.frequency.value = CALM_MODE_LOWPASS_HZ;
      softLp.Q.value = 0.7;
      chainHead.connect(softLp);
      chainHead = softLp;
    }

    chainHead.connect(voiceGain);
    voiceGain.connect(dest);

    let cleaned = false;
    const voiceHandle: ActiveBufferVoice = {
      stop: () => {
        if (cleaned) return;
        cleaned = true;
        const t = ctx.currentTime;
        try {
          voiceGain.gain.cancelScheduledValues(t);
          voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), t);
          voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
          source.stop(t + 0.05);
        } catch {
          // ignore
        }
        voices?.delete(voiceHandle);
      },
    };

    voices.add(voiceHandle);
    source.onended = () => {
      if (cleaned) return;
      cleaned = true;
      voices?.delete(voiceHandle);
      try {
        source.disconnect();
        voiceGain.disconnect();
      } catch {
        // ignore
      }
    };

    source.start(now);
  }

  playSfx(sfxId: string, volume = 1): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxGain || ctx.state !== 'running') {
      return;
    }

    // 大冲击 / 濒危心跳 / 掷骰揭晓时优雅压低环境音与音乐总线
    const duckDuration = DUCKING_SFX_DURATIONS[sfxId];
    if (duckDuration) {
      this.duckBrief(duckDuration);
    }

    const sampleRelPath = SFX_SAMPLE_PATHS[sfxId];
    if (sampleRelPath) {
      const cached = this.bufferCache.get(sampleRelPath);
      if (cached) {
        this.playBufferSfx(ctx, this.sfxGain, sfxId, cached, volume);
        return;
      }
      // 尚未缓存时：立即触发后台加载，同时本次零延迟回退至程序化合成，不阻塞 UI
      void this.loadAudioBuffer(sampleRelPath);
    }

    playProceduralSfx(ctx, this.sfxGain, sfxId, volume, {
      calmMode: this.settings.calmMode,
    });
  }

  setAmbience(ambienceId: string, fadeMs = 800): void {
    const resolvedId = resolveAmbienceId(ambienceId, this.currentSceneId);
    this.pendingAmbienceId = resolvedId;

    if (this.currentAmbienceId === resolvedId && this.activeAmbience) {
      return;
    }

    const ctx = this.ensureGraph();
    if (!ctx || !this.ambienceGain || ctx.state !== 'running') {
      return;
    }

    const seq = ++this.ambienceTransitionSeq;
    const fadeSec = Math.max(0.1, fadeMs / 1000);

    if (this.activeAmbience) {
      this.activeAmbience.stop(fadeSec * 0.85);
      this.activeAmbience = null;
      this.activeAmbienceIsSample = false;
    }

    this.currentAmbienceId = resolvedId;
    if (!resolvedId || resolvedId === 'none') {
      return;
    }

    const trackRelPath = AMBIENCE_TRACK_PATHS[resolvedId];
    if (trackRelPath) {
      const cached = this.bufferCache.get(trackRelPath);
      if (cached) {
        this.activeAmbience = this.startBufferAmbience(
          ctx,
          this.ambienceGain,
          cached,
          fadeSec,
        );
        this.activeAmbienceIsSample = true;
        return;
      }

      // 首次加载期间无缝以程序化音景过渡，解码完成后平滑交叉淡入正式母带
      this.activeAmbience = startProceduralAmbience(
        ctx,
        this.ambienceGain,
        resolvedId,
        fadeSec,
      );
      this.activeAmbienceIsSample = false;

      void this.loadAudioBuffer(trackRelPath).then((decoded) => {
        if (
          !decoded ||
          !this.ctx ||
          !this.ambienceGain ||
          this.ambienceTransitionSeq !== seq ||
          this.currentAmbienceId !== resolvedId ||
          this.ctx.state !== 'running'
        ) {
          return;
        }
        const prev = this.activeAmbience;
        const swapFade = Math.max(0.6, Math.min(1.4, fadeSec));
        this.activeAmbience = this.startBufferAmbience(
          this.ctx,
          this.ambienceGain,
          decoded,
          swapFade,
        );
        this.activeAmbienceIsSample = true;
        if (prev) {
          prev.stop(swapFade * 0.9);
        }
      });
      return;
    }

    this.activeAmbience = startProceduralAmbience(
      ctx,
      this.ambienceGain,
      resolvedId,
      fadeSec,
    );
    this.activeAmbienceIsSample = false;
  }

  /**
   * 通过独立 musicDuck / ambienceDuck 总线短暂压低音乐与环境音（绝不覆盖玩家音量滑块）。
   */
  duckBrief(durationSec = 0.65, targetGain = 0.52): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const clampedTarget = Math.max(0.2, Math.min(1.0, targetGain));
    const holdSec = Math.max(0.12, durationSec);

    const duckNode = (node: GainNode | null, dipGain: number) => {
      if (!node) return;
      node.gain.cancelScheduledValues(now);
      node.gain.setTargetAtTime(dipGain, now, 0.04);
      node.gain.setTargetAtTime(1.0, now + holdSec, 0.35);
    };

    duckNode(this.musicDuckGain, Math.min(0.45, clampedTarget));
    duckNode(this.ambienceDuckGain, clampedTarget);
  }

  /** 仅供自动化单测只读检查内部总线状态 */
  getDiagnostics(): {
    initialized: boolean;
    currentSceneId: string | null;
    currentAmbienceId: string | null;
    activeAmbienceIsSample: boolean;
    limiterThresholdDb: number | null;
    cachedBufferCount: number;
    activeSfxVoiceCount: number;
  } {
    let voiceCount = 0;
    for (const set of this.activeSfxVoices.values()) {
      voiceCount += set.size;
    }
    return {
      initialized: this.initialized,
      currentSceneId: this.currentSceneId,
      currentAmbienceId: this.currentAmbienceId,
      activeAmbienceIsSample: this.activeAmbienceIsSample,
      limiterThresholdDb: this.limiter ? this.limiter.threshold.value : null,
      cachedBufferCount: this.bufferCache.size,
      activeSfxVoiceCount: voiceCount,
    };
  }

  dispose(): void {
    this.ambienceTransitionSeq += 1;
    if (this.activeAmbience) {
      this.activeAmbience.stop(0.05);
      this.activeAmbience = null;
      this.activeAmbienceIsSample = false;
    }
    for (const voices of this.activeSfxVoices.values()) {
      for (const v of voices) {
        v.stop();
      }
      voices.clear();
    }
    this.activeSfxVoices.clear();
    this.currentAmbienceId = null;
    this.pendingAmbienceId = null;
    this.currentSceneId = null;
    for (const unsub of this.unsubscribers) {
      unsub();
    }
    this.unsubscribers = [];
    this.initialized = false;
  }
}

export const audioEngine = new OdysseyAudioEngine();
