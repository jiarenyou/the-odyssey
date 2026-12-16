import { describe, expect, it } from 'vitest';
import {
  calculate2d6Chance,
  evaluate2d6Outcome,
  getDifficultyTierForDc,
  isOutcomePassed,
  roll2d6,
  rollDie,
} from '../dice2d6';

function seqRng(values: number[]): () => number {
  let idx = 0;
  return () => {
    const val = values[idx % values.length];
    idx += 1;
    return val;
  };
}

describe('dice2d6', () => {
  it('computes exact 36-combination probabilities clamped strictly to 3%..97%', () => {
    // 极限高难度（仅双 6 可胜 = 1/36 = 2.78% -> 3%）
    expect(calculate2d6Chance(0, 0, 99)).toBe(3);
    expect(calculate2d6Chance(2, 0, 14)).toBe(3);

    // 极限低难度（仅双 1 必败 = 35/36 = 97.22% -> 97%）
    expect(calculate2d6Chance(20, 10, 2)).toBe(97);
    expect(calculate2d6Chance(5, 2, 10)).toBe(97); // need >= 3 on 2d6 -> all except (1,1)

    // 精确中间概率点校验（基于 36 组合）
    // skill=3, mod=0, dc=10 -> need d1+d2 >= 7 -> 21/36 = 58.33% -> 58
    expect(calculate2d6Chance(3, 0, 10)).toBe(58);
    // skill=3, mod=0, dc=11 -> need d1+d2 >= 8 -> 15/36 = 41.67% -> 42
    expect(calculate2d6Chance(3, 0, 11)).toBe(42);
    // skill=3, mod=0, dc=12 -> need d1+d2 >= 9 -> 10/36 = 27.78% -> 28
    expect(calculate2d6Chance(3, 0, 12)).toBe(28);
    // skill=3, mod=+5 (封洞巨石+2 盾+2 烈酒+1), dc=12 -> need d1+d2 >= 4 -> 33/36 = 91.67% -> 92
    expect(calculate2d6Chance(3, 5, 12)).toBe(92);
  });

  it('enforces double-6 crit_success, double-1 crit_fail, and shatterOnRoll override', () => {
    // 双 6 无视高 DC 必然神佑大成功
    expect(evaluate2d6Outcome(6, 6, 12, 30, false)).toBe('crit_success');
    // 双 1 无视低 DC 必然厄运大失败
    expect(evaluate2d6Outcome(1, 1, 20, 2, false)).toBe('crit_fail');
    // 常规成败
    expect(evaluate2d6Outcome(4, 3, 10, 10, false)).toBe('success');
    expect(evaluate2d6Outcome(4, 2, 9, 10, false)).toBe('fail');
    // 第 4 章海峡伪装传奇白骰：哪怕掷出双 6 依然半空碎骰
    expect(evaluate2d6Outcome(6, 6, 30, 6, true)).toBe('shattered');
    expect(evaluate2d6Outcome(1, 1, 2, 20, true)).toBe('shattered');
  });

  it('supports deterministic injectable RNG and clamps malformed RNG samples', () => {
    expect(rollDie(() => 0)).toBe(1);
    expect(rollDie(() => 0.9999)).toBe(6);
    expect(rollDie(() => -5)).toBe(1);
    expect(rollDie(() => 99)).toBe(6);
    expect(rollDie(() => Number.NaN)).toBe(1);

    const [d1, d2] = roll2d6(seqRng([0.0, 0.95]));
    expect(d1).toBe(1);
    expect(d2).toBe(6);
  });

  it('maps outcome pass semantics and DC difficulty tiers accurately', () => {
    expect(isOutcomePassed('crit_success')).toBe(true);
    expect(isOutcomePassed('success')).toBe(true);
    expect(isOutcomePassed('fail')).toBe(false);
    expect(isOutcomePassed('crit_fail')).toBe(false);
    expect(isOutcomePassed('shattered')).toBe(false);

    expect(getDifficultyTierForDc(6)).toBe('trivial');
    expect(getDifficultyTierForDc(8)).toBe('easy');
    expect(getDifficultyTierForDc(10)).toBe('medium');
    expect(getDifficultyTierForDc(12)).toBe('challenging');
    expect(getDifficultyTierForDc(14)).toBe('formidable');
    expect(getDifficultyTierForDc(16)).toBe('legendary');
    expect(getDifficultyTierForDc(20)).toBe('legendary');
  });
});
