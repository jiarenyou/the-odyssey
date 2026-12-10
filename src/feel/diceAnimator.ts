import type { DiceRollOutcome, DiceRollResult, DieFace } from '../kernel/types';

export type DiceAnimationPhase = 'rolling' | 'landed' | 'verdict' | 'shattered';

export interface DiceOutcomePresentation {
  label: string;
  subtitle: string;
  color: string;
  sfxId: string;
}

export function getDiceOutcomePresentation(
  outcome: DiceRollOutcome,
): DiceOutcomePresentation {
  switch (outcome) {
    case 'crit_success':
      return {
        label: '神佑大成功',
        subtitle: '双六落定，命运向你的意志俯首。',
        color: '#f3c65f',
        sfxId: 'dice_crit_success',
      };
    case 'success':
      return {
        label: '检定成功',
        subtitle: '筹码到位，局势如你所料。',
        color: '#5ba182',
        sfxId: 'dice_success',
      };
    case 'fail':
      return {
        label: '检定失败',
        subtitle: '算盘落空，但海风不会就此停下。',
        color: '#a89a8c',
        sfxId: 'dice_fail',
      };
    case 'crit_fail':
      return {
        label: '厄运大失败',
        subtitle: '双一现世，命运的反噬迎面砸来。',
        color: '#d94c38',
        sfxId: 'dice_crit_fail',
      };
    case 'shattered':
      return {
        label: '骰骨碎裂',
        subtitle: '此处无解。你不是神。',
        color: '#9bb0c4',
        sfxId: 'dice_shatter',
      };
  }
}

/** 3x3 网格中每一面（1..6）的点位索引（0..8） */
export const DIE_PIP_POSITIONS: Readonly<Record<DieFace, readonly number[]>> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export interface DiceAnimationFrame {
  phase: DiceAnimationPhase;
  die1: DieFace;
  die2: DieFace;
  revealMath: boolean;
  revealVerdict: boolean;
}

/**
 * 驱动 2d6 双骰抛掷演出时间线：
 * - 普通模式：~620ms 翻滚 -> 落定显示公式 -> 240ms 后揭示成败（或半空碎骰）
 * - Calm Mode：极速稳定落定，无高频率闪烁与抖动
 */
export function runDiceRollAnimation(
  result: DiceRollResult,
  calmMode: boolean,
  onFrame: (frame: DiceAnimationFrame) => void,
  onPhaseSound?: (sfxId: string) => void,
): () => void {
  if (calmMode) {
    const finalPhase: DiceAnimationPhase =
      result.outcome === 'shattered' ? 'shattered' : 'verdict';
    onFrame({
      phase: finalPhase,
      die1: result.die1,
      die2: result.die2,
      revealMath: result.outcome !== 'shattered',
      revealVerdict: true,
    });
    onPhaseSound?.(getDiceOutcomePresentation(result.outcome).sfxId);
    return () => {};
  }

  let cancelled = false;
  let tickCount = 0;
  const timers: number[] = [];

  onPhaseSound?.('dice_clatter');
  onFrame({
    phase: 'rolling',
    die1: ((result.die1 % 6) + 1) as DieFace,
    die2: (((result.die2 + 2) % 6) + 1) as DieFace,
    revealMath: false,
    revealVerdict: false,
  });

  const intervalId = window.setInterval(() => {
    if (cancelled) return;
    tickCount += 1;
    const f1 = (((tickCount * 3 + result.die1) % 6) + 1) as DieFace;
    const f2 = (((tickCount * 5 + result.die2) % 6) + 1) as DieFace;
    onFrame({
      phase: 'rolling',
      die1: f1,
      die2: f2,
      revealMath: false,
      revealVerdict: false,
    });
  }, 75);

  const landTimer = window.setTimeout(() => {
    if (cancelled) return;
    window.clearInterval(intervalId);

    if (result.outcome === 'shattered') {
      // 第 4 章海峡：双骰落定一瞬先闪现点数，随即半空裂成碎石
      onFrame({
        phase: 'landed',
        die1: result.die1,
        die2: result.die2,
        revealMath: false,
        revealVerdict: false,
      });

      const shatterTimer = window.setTimeout(() => {
        if (cancelled) return;
        onPhaseSound?.('dice_shatter');
        onFrame({
          phase: 'shattered',
          die1: result.die1,
          die2: result.die2,
          revealMath: false,
          revealVerdict: true,
        });
      }, 260);
      timers.push(shatterTimer);
      return;
    }

    onFrame({
      phase: 'landed',
      die1: result.die1,
      die2: result.die2,
      revealMath: true,
      revealVerdict: false,
    });

    const verdictTimer = window.setTimeout(() => {
      if (cancelled) return;
      onPhaseSound?.(getDiceOutcomePresentation(result.outcome).sfxId);
      onFrame({
        phase: 'verdict',
        die1: result.die1,
        die2: result.die2,
        revealMath: true,
        revealVerdict: true,
      });
    }, 240);
    timers.push(verdictTimer);
  }, 620);

  timers.push(landTimer);

  return () => {
    cancelled = true;
    window.clearInterval(intervalId);
    for (const id of timers) {
      window.clearTimeout(id);
    }
  };
}
