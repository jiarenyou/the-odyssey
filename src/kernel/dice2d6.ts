import type { DiceRollOutcome, DieFace, DifficultyTier } from './types';

export type RngFn = () => number;

/**
 * 投掷单枚 d6（支持注入确定性 RNG 供 Vitest 精确覆盖边界）。
 */
export function rollDie(rng: RngFn = Math.random): DieFace {
  const sample = rng();
  const normalized = Number.isFinite(sample)
    ? Math.min(0.999999999999, Math.max(0, sample))
    : 0;
  return (Math.floor(normalized * 6) + 1) as DieFace;
}

/**
 * 投掷 2d6。
 */
export function roll2d6(rng: RngFn = Math.random): [DieFace, DieFace] {
  return [rollDie(rng), rollDie(rng)];
}

/**
 * 精确遍历全部 36 组 (d1, d2) ∈ [1..6]×[1..6] 计算 2d6 胜率百分比：
 * - 双 6 (6, 6) 恒计为神佑大成功（保底 1/36 ≈ 3%）
 * - 双 1 (1, 1) 恒计为厄运大失败（上限 35/36 ≈ 97%）
 * - 其余 34 组满足 d1 + d2 + effectiveSkill + modifierSum >= dc 计为成功
 */
export function calculate2d6Chance(
  effectiveSkill: number,
  modifierSum: number,
  dc: number,
): number {
  let winCount = 0;
  for (let d1 = 1; d1 <= 6; d1 += 1) {
    for (let d2 = 1; d2 <= 6; d2 += 1) {
      if (d1 === 6 && d2 === 6) {
        winCount += 1;
        continue;
      }
      if (d1 === 1 && d2 === 1) {
        continue;
      }
      if (d1 + d2 + effectiveSkill + modifierSum >= dc) {
        winCount += 1;
      }
    }
  }
  return Math.round((winCount / 36) * 100);
}

/**
 * 判定 2d6 投掷结局（支持第 4 章海峡伪装不可能白骰的 shatterOnRoll 碎骰覆盖）。
 */
export function evaluate2d6Outcome(
  die1: DieFace,
  die2: DieFace,
  total: number,
  dc: number,
  shatterOnRoll = false,
): DiceRollOutcome {
  if (shatterOnRoll) {
    return 'shattered';
  }
  if (die1 === 6 && die2 === 6) {
    return 'crit_success';
  }
  if (die1 === 1 && die2 === 1) {
    return 'crit_fail';
  }
  return total >= dc ? 'success' : 'fail';
}

export function isOutcomePassed(outcome: DiceRollOutcome): boolean {
  return outcome === 'crit_success' || outcome === 'success';
}

export function getDifficultyTierForDc(dc: number): DifficultyTier {
  if (dc <= 6) return 'trivial';
  if (dc <= 8) return 'easy';
  if (dc <= 10) return 'medium';
  if (dc <= 12) return 'challenging';
  if (dc <= 14) return 'formidable';
  return 'legendary';
}
