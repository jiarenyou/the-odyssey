/**
 * Web Audio 程序化音效与氛围音景合成器（M4 Track A 精校版 · T4.1）
 *
 * 作为以下两类场景的零延迟可靠引擎：
 * 1. 当 public/audio/*.mp3 尚未解码完成、离线或运行在 Vitest/Node 环境时的无缝回退；
 * 2. 剧本中细粒度剧情与 UI 微交互音效（item_pickup / warm_chime / ghost_whisper / thunder_crack 等）。
 *
 * 遵循 audio-design 技能规范：小幅音高/音量微扰动、支持 Calm Mode 听觉保护（柔和低通 + 峰值衰减）。
 */

export interface ProceduralSfxOptions {
  calmMode?: boolean;
}

const HIGH_TRANSIENT_SFX = new Set([
  'dice_shatter',
  'vital_danger',
  'vital_hurt',
  'dice_crit_fail',
  'hud_shatter',
  'mist_shatter',
  'thunder_crack',
  'roar_cyclops',
  'impact_heavy',
  'wood_break',
  'bow_twang',
]);

export function isHighTransientSfx(sfxId: string): boolean {
  return HIGH_TRANSIENT_SFX.has(sfxId);
}

function jitter(base: number, ratio = 0.04): number {
  return base * (1 + (Math.random() * 2 - 1) * ratio);
}

function createNoiseBuffer(
  ctx: AudioContext,
  durationSec: number,
  color: 'white' | 'pink' | 'brown' = 'white',
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  if (color === 'white') {
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  } else if (color === 'brown') {
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = Math.max(-1, Math.min(1, last * 3.4));
    }
  } else {
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 0.14));
    }
  }
  return buffer;
}

export function playProceduralSfx(
  ctx: AudioContext,
  dest: AudioNode,
  sfxId: string,
  volume = 1,
  options?: ProceduralSfxOptions,
): void {
  const now = ctx.currentTime;
  const calmProtect = Boolean(options?.calmMode && isHighTransientSfx(sfxId));
  // Calm Mode 对高频/强冲击 SFX 降峰 5 dB（~0.562）并串接柔和低通
  const calmAtten = calmProtect ? 0.562 : 1.0;
  const gainScale =
    Math.max(0, Math.min(1.5, volume)) * calmAtten * jitter(1, 0.06);

  let target: AudioNode = dest;
  if (calmProtect && typeof ctx.createBiquadFilter === 'function') {
    const softFilter = ctx.createBiquadFilter();
    softFilter.type = 'lowpass';
    softFilter.frequency.value = 1800;
    softFilter.Q.value = 0.7;
    softFilter.connect(dest);
    target = softFilter;
  }

  switch (sfxId) {
    case 'dice_clatter':
    case 'dice_roll': {
      // 骨骰多段弹跳：6 次递减间距的清脆硬木/象牙撞击
      const offsets = [0, 0.075, 0.15, 0.24, 0.35, 0.48];
      offsets.forEach((off, idx) => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(jitter(820 - idx * 65, 0.08), t);
        osc.frequency.exponentialRampToValueAtTime(190, t + 0.045);

        filter.type = 'bandpass';
        filter.frequency.value = jitter(1400, 0.1);
        filter.Q.value = 2.4;

        const amp = (0.16 - idx * 0.018) * gainScale;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(Math.max(0.02, amp), t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

        osc.connect(filter);
        filter.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.06);

        const noise = ctx.createBufferSource();
        noise.buffer = createNoiseBuffer(ctx, 0.035, 'white');
        const nf = ctx.createBiquadFilter();
        nf.type = 'highpass';
        nf.frequency.value = 2100;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(Math.max(0.015, amp * 0.5), t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
        noise.connect(nf);
        nf.connect(ng);
        ng.connect(target);
        noise.start(t);
      });
      return;
    }

    case 'dice_crit_success': {
      const freqs = [293.66, 440, 587.33, 739.99, 880];
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(jitter(f, 0.008), t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.12 * gainScale, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 1.0);
      });
      return;
    }

    case 'dice_success': {
      const freqs = [392, 523.25];
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.07;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(jitter(f, 0.012), t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.11 * gainScale, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.48);
      });
      return;
    }

    case 'dice_fail': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(jitter(165, 0.05), now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.24);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.18 * gainScale, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 0.3);
      return;
    }

    case 'dice_crit_fail': {
      const freqs = [110, 116.54];
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(jitter(f, 0.02), now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.65);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 460;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.14 * gainScale, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
        osc.connect(filter);
        filter.connect(g);
        g.connect(target);
        osc.start(now);
        osc.stop(now + 0.75);
      });
      return;
    }

    case 'dice_shatter': {
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.45, 'white');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2600, now);
      bp.frequency.exponentialRampToValueAtTime(480, now + 0.4);
      bp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.28 * gainScale, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(target);
      noise.start(now);

      const coldOsc = ctx.createOscillator();
      const cg = ctx.createGain();
      coldOsc.type = 'sine';
      coldOsc.frequency.setValueAtTime(196, now + 0.04);
      coldOsc.frequency.exponentialRampToValueAtTime(92, now + 0.9);
      cg.gain.setValueAtTime(0.0001, now + 0.04);
      cg.gain.linearRampToValueAtTime(0.13 * gainScale, now + 0.08);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      coldOsc.connect(cg);
      cg.connect(target);
      coldOsc.start(now + 0.04);
      coldOsc.stop(now + 1.0);
      return;
    }

    case 'page_turn':
    case 'dialogue_advance': {
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.11, 'pink');
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = jitter(1750, 0.1);
      filter.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08 * gainScale, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      noise.connect(filter);
      filter.connect(g);
      g.connect(target);
      noise.start(now);
      return;
    }

    case 'tab_scan': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(jitter(540, 0.03), now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.16);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.07 * gainScale, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    case 'vital_danger':
    case 'vital_hurt': {
      [0, 0.2].forEach((offset, idx) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 76 : 64, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.16);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime((idx === 0 ? 0.24 : 0.18) * gainScale, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.22);
      });
      return;
    }

    case 'vital_rescue':
    case 'thought_unlock':
    case 'thought_internalized':
    case 'warm_chime':
    case 'item_pickup': {
      const notes =
        sfxId === 'thought_internalized'
          ? [261.63, 392, 523.25]
          : sfxId === 'warm_chime'
            ? [293.66, 369.99, 440]
            : sfxId === 'item_pickup'
              ? [440, 587.33]
              : [329.63, 493.88];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.06;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(jitter(f, 0.01), t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.095 * gainScale, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.82);
      });
      return;
    }

    case 'ghost_whisper':
    case 'mist_dissipate': {
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.72, 'pink');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(jitter(1450, 0.08), now);
      bp.frequency.exponentialRampToValueAtTime(340, now + 0.68);
      bp.Q.value = 2.0;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.13 * gainScale, now + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(target);
      noise.start(now);

      const shimmer = ctx.createOscillator();
      const sg = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(jitter(659.25, 0.02), now);
      shimmer.frequency.exponentialRampToValueAtTime(493.88, now + 0.65);
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.06 * gainScale, now + 0.06);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      shimmer.connect(sg);
      sg.connect(target);
      shimmer.start(now);
      shimmer.stop(now + 0.72);
      return;
    }

    case 'mist_shatter': {
      const burst = ctx.createBufferSource();
      burst.buffer = createNoiseBuffer(ctx, 0.58, 'white');
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3100, now);
      hp.frequency.exponentialRampToValueAtTime(420, now + 0.52);
      hp.Q.value = 1.2;
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.22 * gainScale, now);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      burst.connect(hp);
      hp.connect(bg);
      bg.connect(target);
      burst.start(now);

      [880, 739.99, 523.25].forEach((f, idx) => {
        const t = now + idx * 0.035;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(jitter(f, 0.03), t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.48, t + 0.42);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.075 * gainScale, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.48);
      });
      return;
    }

    case 'hud_shatter':
    case 'wood_break': {
      const crack = ctx.createBufferSource();
      crack.buffer = createNoiseBuffer(ctx, 0.36, 'white');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(jitter(sfxId === 'wood_break' ? 1400 : 2400, 0.08), now);
      bp.frequency.exponentialRampToValueAtTime(320, now + 0.34);
      bp.Q.value = 1.5;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.22 * gainScale, now);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      crack.connect(bp);
      bp.connect(cg);
      cg.connect(target);
      crack.start(now);

      const wave = ctx.createBufferSource();
      wave.buffer = createNoiseBuffer(ctx, 0.55, 'pink');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(760, now + 0.04);
      lp.frequency.exponentialRampToValueAtTime(160, now + 0.54);
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0001, now + 0.04);
      wg.gain.linearRampToValueAtTime(0.15 * gainScale, now + 0.1);
      wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
      wave.connect(lp);
      lp.connect(wg);
      wg.connect(target);
      wave.start(now + 0.04);
      return;
    }

    case 'thunder_crack':
    case 'impact_heavy':
    case 'roar_cyclops':
    case 'storm_omen': {
      const dur = sfxId === 'impact_heavy' ? 0.55 : 0.95;
      const rumble = ctx.createBufferSource();
      rumble.buffer = createNoiseBuffer(ctx, dur, 'brown');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(sfxId === 'thunder_crack' ? 1400 : 480, now);
      lp.frequency.exponentialRampToValueAtTime(95, now + dur * 0.9);
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.0001, now);
      rg.gain.linearRampToValueAtTime(0.24 * gainScale, now + 0.025);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      rumble.connect(lp);
      lp.connect(rg);
      rg.connect(target);
      rumble.start(now);
      return;
    }

    case 'splash_heavy':
    case 'gulp_drink': {
      const dur = sfxId === 'gulp_drink' ? 0.28 : 0.65;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, dur, 'pink');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(sfxId === 'gulp_drink' ? 520 : 1200, now);
      bp.frequency.exponentialRampToValueAtTime(220, now + dur * 0.9);
      bp.Q.value = 1.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.16 * gainScale, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      noise.connect(bp);
      bp.connect(g);
      g.connect(target);
      noise.start(now);
      return;
    }

    case 'sword_draw': {
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.35, 'white');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, now);
      bp.frequency.exponentialRampToValueAtTime(3800, now + 0.3);
      bp.Q.value = 5.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.14 * gainScale, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      noise.connect(bp);
      bp.connect(g);
      g.connect(target);
      noise.start(now);
      return;
    }

    case 'crew_chant': {
      [146.83, 196.0, 220.0].forEach((f, idx) => {
        const t = now + idx * 0.14;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(jitter(f, 0.015), t);
        lp.type = 'lowpass';
        lp.frequency.value = 620;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.08 * gainScale, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        osc.connect(lp);
        lp.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.48);
      });
      return;
    }

    case 'bow_twang': {
      [146.83, 293.66, 440, 587.33].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(jitter(freq * 1.03, 0.01), now);
        osc.frequency.exponentialRampToValueAtTime(freq, now + 0.12);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1800, now);
        lp.frequency.exponentialRampToValueAtTime(420, now + 1.1);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime((0.13 / (idx + 1)) * gainScale, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
        osc.connect(lp);
        lp.connect(g);
        g.connect(target);
        osc.start(now);
        osc.stop(now + 1.3);
      });
      return;
    }

    case 'homecomer_breeze': {
      const dawnNotes = [261.63, 329.63, 392, 523.25, 659.25];
      dawnNotes.forEach((f, idx) => {
        const t = now + idx * 0.22;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(jitter(f, 0.005), t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.075 * gainScale, t + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 2.9);
      });
      return;
    }

    case 'hotspot_click':
    case 'ui_click':
    default: {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(jitter(420, 0.06), now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.085 * gainScale, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  }
}

export interface ProceduralAmbienceHandle {
  stop: (fadeSec?: number) => void;
}

/**
 * 轻量循环环境音景程序化回退（当真实 MP3 Buffer 尚未解码完成或处于无网络环境时使用）。
 */
export function startProceduralAmbience(
  ctx: AudioContext,
  dest: AudioNode,
  ambienceId: string,
  fadeSec = 0.8,
): ProceduralAmbienceHandle {
  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(0.22, now + Math.max(0.05, fadeSec));
  masterGain.connect(dest);

  const sources: AudioScheduledSourceNode[] = [];
  let crackleTimer: ReturnType<typeof setInterval> | null = null;
  let harmonicTimer: ReturnType<typeof setInterval> | null = null;

  const isSea =
    ambienceId.includes('sea') ||
    ambienceId.includes('storm') ||
    ambienceId.includes('maelstrom');
  const isSiren = ambienceId.includes('siren');
  const isDawn = ambienceId.includes('dawn');
  const isCirce = ambienceId.includes('circe') || ambienceId.includes('hearth');
  const isUnderworld =
    ambienceId.includes('underworld') ||
    ambienceId.includes('mist') ||
    ambienceId.includes('wind');
  const isFire =
    isCirce ||
    ambienceId.includes('fire') ||
    ambienceId.includes('cave') ||
    ambienceId.includes('hall');

  const baseNoise = ctx.createBufferSource();
  baseNoise.buffer = createNoiseBuffer(
    ctx,
    4.0,
    isSea || isUnderworld || isDawn ? 'pink' : 'brown',
  );
  baseNoise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = isSea || isUnderworld || isDawn ? 'bandpass' : 'lowpass';
  filter.frequency.value = isDawn
    ? 360
    : isSea
      ? 420
      : isUnderworld
        ? 310
        : isCirce
          ? 250
          : isFire
            ? 280
            : 190;
  filter.Q.value = isUnderworld ? 1.85 : isDawn ? 1.1 : isSea ? 0.85 : 0.7;

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.value = isDawn ? 0.08 : isSea ? 0.16 : isUnderworld ? 0.11 : 0.09;
  lfoGain.gain.value = isDawn ? 110 : isSea ? 220 : isUnderworld ? 145 : 65;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  baseNoise.connect(filter);
  filter.connect(masterGain);

  baseNoise.start(now);
  lfo.start(now);
  sources.push(baseNoise, lfo);

  if (isUnderworld) {
    const drone = ctx.createOscillator();
    const droneFilter = ctx.createBiquadFilter();
    const droneGain = ctx.createGain();
    drone.type = 'sine';
    drone.frequency.value = 82.41;
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 180;
    droneGain.gain.value = 0.09;
    drone.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);
    drone.start(now);
    sources.push(drone);
  }

  if ((isFire || ambienceId.includes('horse')) && typeof setInterval !== 'undefined') {
    crackleTimer = setInterval(() => {
      if (ctx.state !== 'running') return;
      if (Math.random() > (isCirce ? 0.34 : 0.42)) return;
      const t = ctx.currentTime;
      const pop = ctx.createBufferSource();
      pop.buffer = createNoiseBuffer(ctx, 0.025, 'white');
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = jitter(isCirce ? 1950 : 2400, 0.25);
      hp.Q.value = 3.0;
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0.0001, t);
      pg.gain.linearRampToValueAtTime(jitter(isCirce ? 0.055 : 0.075, 0.3), t + 0.004);
      pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
      pop.connect(hp);
      hp.connect(pg);
      pg.connect(masterGain);
      pop.start(t);
    }, isCirce ? 440 : 360);
  }

  if ((isCirce || isSiren || isDawn) && typeof setInterval !== 'undefined') {
    const notes = isDawn
      ? [261.63, 329.63, 392, 523.25]
      : isSiren
        ? [329.63, 392, 466.16, 587.33]
        : [220, 293.66, 329.63, 440];
    let noteIndex = 0;
    harmonicTimer = setInterval(() => {
      if (ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const freq = notes[noteIndex % notes.length];
      noteIndex += 1;

      const osc = ctx.createOscillator();
      const hg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(jitter(freq, 0.006), t);
      hg.gain.setValueAtTime(0.0001, t);
      hg.gain.linearRampToValueAtTime(isDawn ? 0.055 : isSiren ? 0.045 : 0.05, t + 0.75);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + 3.1);
      osc.connect(hg);
      hg.connect(masterGain);
      osc.start(t);
      osc.stop(t + 3.2);
    }, isDawn ? 3600 : isSiren ? 2900 : 3200);
  }

  return {
    stop: (outFade = 0.6) => {
      if (crackleTimer !== null) {
        clearInterval(crackleTimer);
        crackleTimer = null;
      }
      if (harmonicTimer !== null) {
        clearInterval(harmonicTimer);
        harmonicTimer = null;
      }
      const t = ctx.currentTime;
      try {
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), t);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, outFade));
      } catch {
        // ignore closed context
      }
      if (typeof setTimeout !== 'undefined') {
        setTimeout(() => {
          for (const s of sources) {
            try {
              s.stop();
            } catch {
              // already stopped
            }
          }
          try {
            masterGain.disconnect();
          } catch {
            // ignore
          }
        }, Math.ceil((outFade + 0.08) * 1000));
      }
    },
  };
}
