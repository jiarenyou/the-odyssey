import { describe, expect, it } from 'vitest';
import {
  M1_ARCHETYPE_IDS,
  M1_ITEM_IDS,
  M1_THOUGHT_IDS,
  M2_THOUGHT_IDS,
  M3_THOUGHT_IDS,
} from '../../config/constants';
import { addXp, createRunStateFromArchetype, upgradeSkill } from '../characterEngine';
import {
  applyActiveCheckResult,
  buildChoiceCheckPreview,
  evalPassive,
  getHotspotStatus,
  getUnlockedRetryCheckIds,
  resolveCheckModifiers,
  rollActiveCheck,
} from '../checkEngine';
import { createDefaultContentBundle, type ContentBundle } from '../contentRegistry';
import { equipItem, giveItem } from '../inventoryEngine';
import { activeCheckDefSchema } from '../schema';
import { advanceResearchStep, startThoughtResearch, unlockThought } from '../thoughtEngine';
import type { ActiveCheckDef, HotspotDef } from '../types';

const WHITE_OUTIS_CHECK: ActiveCheckDef = {
  id: 'chk_cave_outis',
  kind: 'white',
  skill: 'rhetoric',
  tier: 'challenging',
  dc: 12,
  title: '微笑举杯：我的名字叫无名（Outis）',
  modifiers: [
    {
      id: 'mod_boulder',
      label: '调查过封洞巨石',
      delta: 2,
      source: 'clue',
      requiresClue: 'clue_boulder_heavy',
    },
    {
      id: 'mod_shield',
      label: '调查过踩扁的青铜盾',
      delta: 2,
      source: 'clue',
      requiresClue: 'clue_flat_shield',
    },
    {
      id: 'mod_wineskin_inv',
      label: '持有伊斯马罗斯烈酒囊',
      delta: 1,
      source: 'item',
      requiresInventoryItem: M1_ITEM_IDS.WINESKIN,
    },
    {
      id: 'mod_flag',
      label: '船员协同掩护',
      delta: 1,
      source: 'story',
      requiresFlag: 'crew_rallied',
    },
  ],
  xpOnSuccess: 25,
  xpOnFail: 5,
};

const RED_RESTRAIN_CHECK: ActiveCheckDef = {
  id: 'chk_deck_restrain',
  kind: 'red',
  skill: 'empathy',
  secondarySkill: 'endurance',
  tier: 'challenging',
  dc: 12,
  title: '咬紧牙关，低头沉默划桨',
  modifiers: [
    {
      id: 'mod_oar_clue',
      label: '看见菲隆磨出血泡的船桨',
      delta: 2,
      source: 'clue',
      requiresClue: 'clue_philon_oar',
    },
    {
      id: 'mod_shield_penalty',
      label: '佩戴踩扁的青铜盾激起好胜心',
      delta: -1,
      source: 'item',
      requiresEquippedItem: M1_ITEM_IDS.FLAT_SHIELD,
    },
  ],
  xpOnSuccess: 25,
  xpOnFail: 15,
};

const SHATTER_STRAIT_CHECK: ActiveCheckDef = {
  id: 'chk_strait_impossible',
  kind: 'white',
  skill: 'logic',
  tier: 'legendary',
  dc: 20,
  title: '算出全员生还的航道',
  modifiers: [],
  shatterOnRoll: true,
};

function makeBundle(): ContentBundle {
  return createDefaultContentBundle({
    checks: {
      [WHITE_OUTIS_CHECK.id]: WHITE_OUTIS_CHECK,
      [RED_RESTRAIN_CHECK.id]: RED_RESTRAIN_CHECK,
      [SHATTER_STRAIT_CHECK.id]: SHATTER_STRAIT_CHECK,
    },
  });
}

describe('checkEngine', () => {
  it('evaluates passive checks using 6 + effectiveSkill >= dc including gear & thoughts', () => {
    const content = makeBundle();
    // 破城英雄 metis=2 -> rhetoric=2 -> passive score = 6 + 2 = 8
    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CITY_BREAKER, content);
    expect(evalPassive(run, 'rhetoric', 8, content).passed).toBe(true);
    expect(evalPassive(run, 'rhetoric', 9, content).passed).toBe(false);

    // 装备烈酒囊（rhetoric +1）后，effectiveSkill=3 -> score=9 -> DC 9 通过
    run = giveItem(run, M1_ITEM_IDS.WINESKIN).run;
    run = equipItem(run, M1_ITEM_IDS.WINESKIN, content).run;
    const afterEquip = evalPassive(run, 'rhetoric', 9, content);
    expect(afterEquip.score).toBe(9);
    expect(afterEquip.passed).toBe(true);

    // 反面被动标记保留
    const inverse = evalPassive(run, 'halflife', 8, content, true);
    expect(inverse.passed).toBe(true);
    expect(inverse.isInverse).toBe(true);
  });

  it('locks failed white check and automatically unlocks via skill upgrade, clue, equipment, or thought', () => {
    const content = makeBundle();
    let baseRun = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CITY_BREAKER, content); // rhetoric=2

    // 投出 2+3=5 -> total=7 < 12 -> 失败并锁定
    const failRoll = rollActiveCheck(WHITE_OUTIS_CHECK, baseRun, content, () => 0.25); // 2+2
    expect(failRoll.outcome).toBe('fail');
    const settledFail = applyActiveCheckResult(baseRun, WHITE_OUTIS_CHECK, failRoll);
    const lockedRun = settledFail.run;
    expect(lockedRun.lockedWhiteChecks[WHITE_OUTIS_CHECK.id]).toBeDefined();

    // 锁定态预览
    const lockedPreview = buildChoiceCheckPreview(WHITE_OUTIS_CHECK, lockedRun, content);
    expect(lockedPreview.isLocked).toBe(true);
    expect(lockedPreview.isUnlockedRetry).toBe(false);
    expect(getUnlockedRetryCheckIds(lockedRun, content)).toEqual([]);

    // 路径 1：消耗技能点升级 rhetoric 解锁
    let upgradedRun = addXp(lockedRun, 100).run;
    upgradedRun = upgradeSkill(upgradedRun, 'rhetoric', content).run;
    const afterUpgrade = buildChoiceCheckPreview(WHITE_OUTIS_CHECK, upgradedRun, content);
    expect(afterUpgrade.isLocked).toBe(false);
    expect(afterUpgrade.isUnlockedRetry).toBe(true);
    expect(getUnlockedRetryCheckIds(upgradedRun, content)).toContain(WHITE_OUTIS_CHECK.id);

    // 路径 2：获得新线索提升修正总和解锁
    const clueRun = { ...lockedRun, clues: ['clue_boulder_heavy'] };
    const afterClue = buildChoiceCheckPreview(WHITE_OUTIS_CHECK, clueRun, content);
    expect(afterClue.isLocked).toBe(false);
    expect(afterClue.isUnlockedRetry).toBe(true);
    expect(afterClue.modifiers.map((m) => m.id)).toContain('mod_boulder');

    // 路径 3：穿戴提升 rhetoric 的器物解锁
    let gearRun = giveItem(lockedRun, M1_ITEM_IDS.WINESKIN).run;
    gearRun = equipItem(gearRun, M1_ITEM_IDS.WINESKIN, content).run;
    const afterGear = buildChoiceCheckPreview(WHITE_OUTIS_CHECK, gearRun, content);
    expect(afterGear.isLocked).toBe(false);
    expect(afterGear.isUnlockedRetry).toBe(true);

    // 路径 4：内在化提升 rhetoric 的思维《无名之身 Outis》解锁
    let thoughtRun = unlockThought(lockedRun, M1_THOUGHT_IDS.OUTIS, content).run;
    thoughtRun = startThoughtResearch(thoughtRun, M1_THOUGHT_IDS.OUTIS, content).run;
    thoughtRun = advanceResearchStep(thoughtRun, content, 4).run;
    const afterThought = buildChoiceCheckPreview(WHITE_OUTIS_CHECK, thoughtRun, content);
    expect(afterThought.isLocked).toBe(false);
    expect(afterThought.isUnlockedRetry).toBe(true);

    // 重掷成功 -> 彻底移除锁定记录
    const passRoll = rollActiveCheck(WHITE_OUTIS_CHECK, clueRun, content, () => 0.95); // 6+6
    expect(passRoll.outcome).toBe('crit_success');
    const settledPass = applyActiveCheckResult(clueRun, WHITE_OUTIS_CHECK, passRoll);
    expect(settledPass.run.lockedWhiteChecks[WHITE_OUTIS_CHECK.id]).toBeUndefined();
    expect(settledPass.xpGained).toBe(25);
  });

  it('handles red check secondarySkill max, negative equipped modifiers, and never locks on fail', () => {
    const content = makeBundle();
    // 破城英雄：soma=4 (endurance=4), nostos=2 (empathy=2) -> 双系检定取较高者 4
    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CITY_BREAKER, content);
    run = giveItem(run, M1_ITEM_IDS.FLAT_SHIELD).run;
    run = equipItem(run, M1_ITEM_IDS.FLAT_SHIELD, content).run;
    run = { ...run, clues: ['clue_philon_oar'] };

    const mods = resolveCheckModifiers(RED_RESTRAIN_CHECK, run);
    expect(mods.map((m) => m.id)).toEqual(['mod_oar_clue', 'mod_shield_penalty']);

    const preview = buildChoiceCheckPreview(RED_RESTRAIN_CHECK, run, content);
    expect(preview.effectiveSkillLevel).toBe(4);
    expect(preview.isLocked).toBe(false);

    // 双 1 大失败 -> Fail Forward，发放失败 XP，且绝不写入 lockedWhiteChecks
    const failRoll = rollActiveCheck(RED_RESTRAIN_CHECK, run, content, () => 0.0);
    expect(failRoll.outcome).toBe('crit_fail');
    const settled = applyActiveCheckResult(run, RED_RESTRAIN_CHECK, failRoll);
    expect(settled.passed).toBe(false);
    expect(settled.xpGained).toBe(15);
    expect(settled.run.lockedWhiteChecks[RED_RESTRAIN_CHECK.id]).toBeUndefined();
  });

  it('returns shattered on shatterOnRoll check even on double-6', () => {
    const content = makeBundle();
    const run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN, content);
    const result = rollActiveCheck(SHATTER_STRAIT_CHECK, run, content, () => 0.99);
    expect(result.die1).toBe(6);
    expect(result.die2).toBe(6);
    expect(result.outcome).toBe('shattered');
    const settled = applyActiveCheckResult(run, SHATTER_STRAIT_CHECK, result);
    expect(settled.passed).toBe(false);
  });

  it('reports hotspot status transitions: unvisited -> visited -> white_check_open', () => {
    const content = makeBundle();
    const hs: HotspotDef = {
      id: 'hs_cave_polyphemus',
      kind: 'talk',
      label: '独眼巨人',
      polygon: '0,0 100,0 100,100',
      labelAnchor: { x: 50, y: 50 },
      focusCamera: { x: 0.5, y: 0.5, zoom: 1.3 },
      inkKnot: 'ch1_polyphemus',
      associatedCheckIds: [WHITE_OUTIS_CHECK.id],
    };

    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CITY_BREAKER, content);
    expect(getHotspotStatus(hs, run, content)).toBe('unvisited');

    run = { ...run, visitedHotspots: [hs.id] };
    expect(getHotspotStatus(hs, run, content)).toBe('visited');

    // 白骰失败锁定期间仍为 visited
    const failRoll = rollActiveCheck(WHITE_OUTIS_CHECK, run, content, () => 0.1);
    run = applyActiveCheckResult(run, WHITE_OUTIS_CHECK, failRoll).run;
    expect(getHotspotStatus(hs, run, content)).toBe('visited');

    // 获得新线索解锁白骰后变为 white_check_open
    run = { ...run, clues: ['clue_boulder_heavy'] };
    expect(getHotspotStatus(hs, run, content)).toBe('white_check_open');
  });

  it('adds per-thought dynamic modifiers for bonusPerInternalizedThought (Ch.5 bow check) and validates Zod schema', () => {
    const bowCheck: ActiveCheckDef = {
      id: 'chk_ithaca_bow',
      kind: 'red',
      skill: 'endurance',
      secondarySkill: 'inland',
      tier: 'formidable',
      dc: 14,
      title: '拉开二十年无人能动的伊塔卡角弓',
      modifiers: [],
      bonusPerInternalizedThought: 1,
      xpOnSuccess: 40,
      xpOnFail: 20,
    };
    expect(activeCheckDefSchema.safeParse(bowCheck).success).toBe(true);

    const content = createDefaultContentBundle({
      checks: { [bowCheck.id]: bowCheck },
    });
    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN, content);

    // 1) 无已内在化念头时，不产生拉弓思维修正
    const previewZero = buildChoiceCheckPreview(bowCheck, run, content);
    expect(previewZero.modifiers).toEqual([]);

    // 2) 解锁 3 个念头：1 个仅 discovered、1 个 researching、2 个 internalized（含创伤念头）
    run = unlockThought(run, M1_THOUGHT_IDS.OUTIS, content).run;
    run = startThoughtResearch(run, M1_THOUGHT_IDS.OUTIS, content).run;
    run = unlockThought(run, M2_THOUGHT_IDS.HALF_SWEATER, content).run;
    run = startThoughtResearch(run, M2_THOUGHT_IDS.HALF_SWEATER, content).run;
    run = advanceResearchStep(run, content, 4).run; // 两者皆 internalized

    // 第 3 个仅在研究中，第 4 个仅 discovered -> 不应计入拉弓修正
    run = unlockThought(run, M3_THOUGHT_IDS.MORTAL_BOUNDARY, content).run;
    run = startThoughtResearch(run, M3_THOUGHT_IDS.MORTAL_BOUNDARY, content).run;
    run = unlockThought(run, M3_THOUGHT_IDS.OLD_DOG_TAIL, content).run;

    const bowMods = resolveCheckModifiers(bowCheck, run, content);
    expect(bowMods).toHaveLength(2);
    expect(bowMods.map((m) => m.id).sort()).toEqual([
      `internalized_bow:${M2_THOUGHT_IDS.HALF_SWEATER}`,
      `internalized_bow:${M1_THOUGHT_IDS.OUTIS}`,
    ]);
    expect(bowMods.every((m) => m.delta === 1 && m.source === 'thought')).toBe(true);
    expect(bowMods.some((m) => m.label.includes('已内在化：'))).toBe(true);

    const previewBoosted = buildChoiceCheckPreview(bowCheck, run, content);
    expect(previewBoosted.modifiers).toHaveLength(2);
    expect(previewBoosted.chancePercent).toBeGreaterThan(previewZero.chancePercent);

    // 投骰结算应包含 2 枚已内在化思维的 +2 总修正
    const roll = rollActiveCheck(bowCheck, run, content, () => 0.5); // 4+4=8
    expect(roll.modifiers).toHaveLength(2);
    expect(roll.total).toBe(roll.die1 + roll.die2 + roll.skillLevel + 2);
  });
});
