import { eventBus } from '../kernel/eventBus';
import type { ShakeIntensity } from '../kernel/types';

export interface ShakeOffset {
  x: number;
  y: number;
  rotationDeg: number;
  trauma: number;
}

const TRAUMA_AMOUNTS: Record<ShakeIntensity, number> = {
  light: 0.24,
  medium: 0.5,
  heavy: 0.88,
};

const MAX_OFFSET_PX = { x: 14, y: 10 };
const MAX_ROTATION_DEG = 1.15;
const DECAY_PER_SEC = 1.45;

/**
 * 纯数学步进函数（遵循 game-feel 技能 Squirrel Eiserloh trauma² + 非公度正弦合成模型，
 * 便于 Vitest 单元测试与无头验证）。
 */
export function stepTraumaShake(
  prevTrauma: number,
  prevTime: number,
  dtSec: number,
  calmMode: boolean,
): { nextTrauma: number; nextTime: number; offset: ShakeOffset } {
  if (calmMode || prevTrauma <= 0) {
    return {
      nextTrauma: 0,
      nextTime: 0,
      offset: { x: 0, y: 0, rotationDeg: 0, trauma: 0 },
    };
  }
  const safeDt = Math.max(0, Math.min(dtSec, 0.1));
  const nextTrauma = Math.max(0, prevTrauma - DECAY_PER_SEC * safeDt);
  if (nextTrauma <= 0.001) {
    return {
      nextTrauma: 0,
      nextTime: 0,
      offset: { x: 0, y: 0, rotationDeg: 0, trauma: 0 },
    };
  }
  const nextTime = prevTime + safeDt * 34;
  const shake = nextTrauma * nextTrauma;
  return {
    nextTrauma,
    nextTime,
    offset: {
      x: MAX_OFFSET_PX.x * shake * Math.sin(nextTime * 1.7),
      y: MAX_OFFSET_PX.y * shake * Math.sin(nextTime * 2.3),
      rotationDeg: MAX_ROTATION_DEG * shake * Math.sin(nextTime * 1.1),
      trauma: nextTrauma,
    },
  };
}

type ShakeListener = (offset: ShakeOffset) => void;

class TraumaShakeController {
  private trauma = 0;
  private time = 0;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private calmMode = false;
  private readonly listeners = new Set<ShakeListener>();
  private unsubBus: (() => void) | null = null;

  private ensureBusSubscribed(): void {
    if (this.unsubBus) return;
    this.unsubBus = eventBus.on('feel:shake', ({ intensity }) => {
      this.addIntensity(intensity);
    });
  }

  setCalmMode(calm: boolean): void {
    this.calmMode = calm;
    if (calm) {
      this.reset();
    }
  }

  addIntensity(intensity: ShakeIntensity): void {
    if (this.calmMode) {
      this.reset();
      return;
    }
    const amount = TRAUMA_AMOUNTS[intensity] ?? 0.35;
    this.trauma = Math.min(1, this.trauma + amount);
    this.startLoop();
  }

  reset(): void {
    this.trauma = 0;
    this.time = 0;
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.emit({ x: 0, y: 0, rotationDeg: 0, trauma: 0 });
  }

  subscribe(listener: ShakeListener): () => void {
    this.ensureBusSubscribed();
    this.listeners.add(listener);
    listener(
      this.calmMode
        ? { x: 0, y: 0, rotationDeg: 0, trauma: 0 }
        : { x: 0, y: 0, rotationDeg: 0, trauma: this.trauma },
    );
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(offset: ShakeOffset): void {
    for (const listener of this.listeners) {
      listener(offset);
    }
  }

  private startLoop(): void {
    if (this.calmMode) {
      this.reset();
      return;
    }
    if (this.rafId !== null || typeof requestAnimationFrame !== 'function') {
      return;
    }
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dtSec = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const stepped = stepTraumaShake(this.trauma, this.time, dtSec, this.calmMode);
      this.trauma = stepped.nextTrauma;
      this.time = stepped.nextTime;
      this.emit(stepped.offset);

      if (this.trauma > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }
}

export const traumaShake = new TraumaShakeController();
