import { SKILLS } from '../config/constants';
import { addXp, getEffectiveSkillLevel } from './characterEngine';
import type { ContentBundle } from './contentRegistry';
import {
  calculate2d6Chance,
  evaluate2d6Outcome,
  getDifficultyTierForDc,
  isOutcomePassed,
  roll2d6,
  type RngFn,
} from './dice2d6';
import { hasEquippedItem, hasInventoryItem } from './inventoryEngine';
import type {
  ActiveCheckDef,
  CheckDynamicModifierRule,
  CheckKind,
  CheckModifier,
  ChoiceCheckPreview,
  DiceRollResult,
  HotspotDef,
  HotspotStatus,
  LockedWhiteCheck,
  PassiveInterjectionMeta,
  RunState,
  SkillId,
} from './types';

export const PASSIVE_CHECK_BASE = 6;
export const PASSIVE_CHECK_XP = 5;
export const DEFAULT_CHECK_SUCCESS_XP = 20;
export const DEFAULT_RED_FAIL_XP = 15;
export const DEFAULT_WHITE_FAIL_XP = 0;

/**
 * 评估被动检定（《极乐迪斯科》公式：6 + effectiveSkill >= dc）。
 * effectiveSkill 已实时聚合基础等级、装备与思维阁修正。
 */
export function evalPassive(
  run: RunState,
  skillId: SkillId,
  dc: number,
  content: ContentBundle,
  isInverse = false,
): PassiveInterjectionMeta {
  const effectiveSkill = getEffectiveSkillLevel(run, skillId, content);
  const score = PASSIVE_CHECK_BASE + effectiveSkill;
  const skillDef = content.skills[skillId] ?? SKILLS[skillId];

  return {
    skill: skillId,
    attribute: skillDef.attribute,
    tier: getDifficultyTierForDc(dc),
    dc,
    score,
    passed: score >= dc,
    ...(isInverse ? { isInverse: true } : {}),
  };
}

/**
 * 判断某条动态修正规则在当前 RunState 下是否满足生效条件。
 */
export function isModifierRuleActive(
  rule: CheckDynamicModifierRule,
  run: RunState,
): boolean {
  if (rule.requiresClue && !run.clues.includes(rule.requiresClue)) {
    return false;
  }
  if (
    rule.requiresEquippedItem &&
    !hasEquippedItem(run, rule.requiresEquippedItem)
  ) {
    return false;
  }
  if (
    rule.requiresInventoryItem &&
    !hasInventoryItem(run, rule.requiresInventoryItem)
  ) {
    return false;
  }
  if (
    rule.requiresThoughtInternalized &&
    run.thoughts[rule.requiresThoughtInternalized]?.status !== 'internalized'
  ) {
    return false;
  }
  if (
    rule.requiresThoughtResearching &&
    run.thoughts[rule.requiresThoughtResearching]?.status !== 'researching'
  ) {
    return false;
  }
  if (rule.requiresFlag && !run.storyFlags[rule.requiresFlag]) {
    return false;
  }
  return true;
}

/**
 * 计算某项主动检定当前生效的全部动态修正列表（线索/器物/思维/状态/剧情 + 第 5 章思维合鸣拉弓修正）。
 */
export function resolveCheckModifiers(
  checkDef: ActiveCheckDef,
  run: RunState,
  content?: ContentBundle,
): CheckModifier[] {
  const active: CheckModifier[] = [];
  for (const rule of checkDef.modifiers) {
    if (isModifierRuleActive(rule, run)) {
      active.push({
        id: rule.id,
        label: rule.label,
        delta: rule.delta,
        source: rule.source,
      });
    }
  }

  const perThoughtBonus = checkDef.bonusPerInternalizedThought;
  if (typeof perThoughtBonus === 'number' && perThoughtBonus !== 0) {
    for (const progress of Object.values(run.thoughts)) {
      if (progress.status !== 'internalized') continue;
      const thDef = content?.thoughts[progress.thoughtId];
      active.push({
        id: `internalized_bow:${progress.thoughtId}`,
        label: `已内在化：${thDef?.name ?? progress.thoughtId}`,
        delta: perThoughtBonus,
        source: 'thought',
      });
    }
  }

  return active;
}

export function sumCheckModifiers(modifiers: readonly CheckModifier[]): number {
  return modifiers.reduce((sum, mod) => sum + mod.delta, 0);
}

export function computeModifierHash(modifiers: readonly CheckModifier[]): string {
  return [...modifiers]
    .map((m) => `${m.id}:${m.delta}`)
    .sort()
    .join('|');
}

/**
 * 获取主动检定使用的有效技能等级（支持双系检定 secondarySkill 取较高者）。
 */
export function getCheckEffectiveSkill(
  run: RunState,
  checkDef: ActiveCheckDef,
  content: ContentBundle,
): number {
  const primary = getEffectiveSkillLevel(run, checkDef.skill, content);
  if (!checkDef.secondarySkill) {
    return primary;
  }
  const secondary = getEffectiveSkillLevel(
    run,
    checkDef.secondarySkill,
    content,
  );
  return Math.max(primary, secondary);
}

/**
 * 判断一条已锁定的白色检定当前是否满足解锁重掷条件：
 * - 有效技能等级提高（升级技能 / 装备 / 思维内在化导致 effectiveSkill 提升），或
 * - 检定动态修正总和提高（新调查线索 / 器物 / 思维 / 剧情修正使 modSum 提升）。
 */
export function isWhiteCheckUnlocked(
  locked: LockedWhiteCheck,
  currentEffectiveSkill: number,
  currentModifiers: readonly CheckModifier[],
): boolean {
  const currentModSum = sumCheckModifiers(currentModifiers);
  return (
    currentEffectiveSkill > locked.lockedAtSkillLevel ||
    currentModSum > locked.lockedModifierSum
  );
}

/**
 * 构建供右侧选项栏展示的 2d6 检定预览（胜率、修正明细、白骰锁定/解锁态）。
 */
export function buildChoiceCheckPreview(
  checkDef: ActiveCheckDef,
  run: RunState,
  content: ContentBundle,
  kindOverride?: CheckKind,
): ChoiceCheckPreview {
  const kind = kindOverride ?? checkDef.kind;
  const skillDef = content.skills[checkDef.skill] ?? SKILLS[checkDef.skill];
  const effectiveSkillLevel = getCheckEffectiveSkill(run, checkDef, content);
  const modifiers = resolveCheckModifiers(checkDef, run, content);
  const modifierSum = sumCheckModifiers(modifiers);
  const chancePercent = calculate2d6Chance(
    effectiveSkillLevel,
    modifierSum,
    checkDef.dc,
  );

  let isLocked = false;
  let isUnlockedRetry = false;
  let lockReason: string | undefined;

  if (kind === 'white') {
    const locked = run.lockedWhiteChecks[checkDef.id];
    if (locked) {
      if (isWhiteCheckUnlocked(locked, effectiveSkillLevel, modifiers)) {
        isLocked = false;
        isUnlockedRetry = true;
      } else {
        isLocked = true;
        isUnlockedRetry = false;
        lockReason = `白色检定已锁定：升级【${skillDef.name}】、调查新线索、更换器物或内在化思维后可重新投掷。`;
      }
    }
  }

  return {
    checkId: checkDef.id,
    kind,
    skill: checkDef.skill,
    skillName: skillDef.name,
    attribute: skillDef.attribute,
    tier: checkDef.tier,
    dc: checkDef.dc,
    effectiveSkillLevel,
    modifiers,
    chancePercent,
    isLocked,
    isUnlockedRetry,
    ...(lockReason ? { lockReason } : {}),
  };
}

/**
 * 执行一次 2d6 主动检定掷骰（纯计算，不直接修改 RunState）。
 */
export function rollActiveCheck(
  checkDef: ActiveCheckDef,
  run: RunState,
  content: ContentBundle,
  rng: RngFn = Math.random,
  kindOverride?: CheckKind,
): DiceRollResult {
  const kind = kindOverride ?? checkDef.kind;
  const effectiveSkill = getCheckEffectiveSkill(run, checkDef, content);
  const modifiers = resolveCheckModifiers(checkDef, run, content);
  const modifierSum = sumCheckModifiers(modifiers);
  const [die1, die2] = roll2d6(rng);
  const total = die1 + die2 + effectiveSkill + modifierSum;
  const outcome = evaluate2d6Outcome(
    die1,
    die2,
    total,
    checkDef.dc,
    Boolean(checkDef.shatterOnRoll),
  );

  return {
    checkId: checkDef.id,
    kind,
    skill: checkDef.skill,
    die1,
    die2,
    skillLevel: effectiveSkill,
    modifiers,
    total,
    dc: checkDef.dc,
    outcome,
  };
}

/**
 * 将一次主动检定掷骰结果结算回 RunState：
 * - 白骰成功：移除 lockedWhiteChecks[checkId]
 * - 白骰失败（含大失败与碎骰）：写入/更新 lockedWhiteChecks[checkId]
 * - 红骰：永不写入 lockedWhiteChecks（不可重骰，走 Fail Forward）
 * - 发放对应 XP
 */
export function applyActiveCheckResult(
  run: RunState,
  checkDef: ActiveCheckDef,
  result: DiceRollResult,
): { run: RunState; passed: boolean; xpGained: number; pointsGained: number } {
  const passed = isOutcomePassed(result.outcome);
  const nextLocked = { ...run.lockedWhiteChecks };

  if (result.kind === 'white' && !checkDef.shatterOnRoll) {
    if (passed) {
      delete nextLocked[result.checkId];
    } else {
      const prev = nextLocked[result.checkId];
      nextLocked[result.checkId] = {
        checkId: result.checkId,
        skill: result.skill,
        lockedAtSkillLevel: result.skillLevel,
        lockedModifierSum: sumCheckModifiers(result.modifiers),
        lockedModifierHash: computeModifierHash(result.modifiers),
        attempts: (prev?.attempts ?? 0) + 1,
      };
    }
  }

  const xpGained = passed
    ? (checkDef.xpOnSuccess ?? DEFAULT_CHECK_SUCCESS_XP)
    : (checkDef.xpOnFail ??
      (result.kind === 'red' ? DEFAULT_RED_FAIL_XP : DEFAULT_WHITE_FAIL_XP));

  const withLock: RunState = {
    ...run,
    lockedWhiteChecks: nextLocked,
  };

  const xpResult = addXp(withLock, xpGained);

  return {
    run: xpResult.run,
    passed,
    xpGained,
    pointsGained: xpResult.pointsGained,
  };
}

/**
 * 列出当前所有曾失败锁定、且现已满足解锁条件可重掷的白骰 ID。
 */
export function getUnlockedRetryCheckIds(
  run: RunState,
  content: ContentBundle,
): string[] {
  const unlocked: string[] = [];
  for (const [checkId, locked] of Object.entries(run.lockedWhiteChecks)) {
    const def = content.checks[checkId];
    if (!def) continue;
    const effectiveSkill = getCheckEffectiveSkill(run, def, content);
    const modifiers = resolveCheckModifiers(def, run, content);
    if (isWhiteCheckUnlocked(locked, effectiveSkill, modifiers)) {
      unlocked.push(checkId);
    }
  }
  return unlocked;
}

/**
 * 计算场景热点当前视觉状态：未调查 / 有可重掷白骰 / 已查清。
 */
export function getHotspotStatus(
  hotspot: HotspotDef,
  run: RunState,
  content: ContentBundle,
): HotspotStatus {
  if (hotspot.associatedCheckIds && hotspot.associatedCheckIds.length > 0) {
    for (const checkId of hotspot.associatedCheckIds) {
      const locked = run.lockedWhiteChecks[checkId];
      const def = content.checks[checkId];
      if (locked && def) {
        const effectiveSkill = getCheckEffectiveSkill(run, def, content);
        const modifiers = resolveCheckModifiers(def, run);
        if (isWhiteCheckUnlocked(locked, effectiveSkill, modifiers)) {
          return 'white_check_open';
        }
      }
    }
  }

  if (!run.visitedHotspots.includes(hotspot.id)) {
    return 'unvisited';
  }
  return 'visited';
}
