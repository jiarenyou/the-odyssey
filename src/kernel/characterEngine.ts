import {
  DEFAULT_CAMERA,
  MAX_SKILL_RANK,
  M1_ARCHETYPE_IDS,
  M1_SCENE_IDS,
  SCHEMA_VERSION,
  SKILL_IDS,
  SKILLS,
  VITAL_DANGER_DURATION_MS,
  XP_PER_SKILL_POINT,
} from '../config/constants';
import type { ContentBundle } from './contentRegistry';
import type {
  AttributeId,
  CheckModifier,
  RunState,
  SkillId,
  VitalDangerState,
  VitalKind,
} from './types';

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

/**
 * 汇总某项技能来自装备、思维阁（研究期/内在化）与特殊状态的修正明细。
 */
export function getSkillModifierBreakdown(
  run: RunState,
  skillId: SkillId,
  content: ContentBundle,
): CheckModifier[] {
  const breakdown: CheckModifier[] = [];

  // 1. 已装备器物修正
  for (const itemId of Object.values(run.equipped)) {
    if (!itemId) continue;
    const item = content.items[itemId];
    const delta = item?.skillModifiers?.[skillId];
    if (item && typeof delta === 'number' && delta !== 0) {
      breakdown.push({
        id: `item:${item.id}:${skillId}`,
        label: `装备：${item.name}`,
        delta,
        source: 'item',
      });
    }
  }

  // 2. 思维阁研究期（阵痛）与内在化（永久）修正
  for (const progress of Object.values(run.thoughts)) {
    const def = content.thoughts[progress.thoughtId];
    if (!def) continue;

    if (progress.status === 'researching') {
      const delta = def.researchModifiers?.[skillId];
      if (typeof delta === 'number' && delta !== 0) {
        breakdown.push({
          id: `thought_research:${def.id}:${skillId}`,
          label: `思索中：${def.name}`,
          delta,
          source: 'thought',
        });
      }
    } else if (progress.status === 'internalized') {
      const delta = def.internalizedModifiers?.[skillId];
      if (typeof delta === 'number' && delta !== 0) {
        breakdown.push({
          id: `thought_internalized:${def.id}:${skillId}`,
          label: `思维：${def.name}`,
          delta,
          source: 'thought',
        });
      }
    }
  }

  // 3. 第 2 章喀耳刻温水留宿阶段：非凡躯技能临时减级
  const stayStage = run.presentation?.circeStayStage ?? 0;
  if (stayStage > 0) {
    const skillMeta = content.skills[skillId] ?? SKILLS[skillId];
    if (skillMeta.attribute !== 'soma') {
      breakdown.push({
        id: `status:circe_stay:${skillId}`,
        label: `喀耳刻温水留宿（阶段 ${stayStage}）`,
        delta: -stayStage,
        source: 'status',
      });
    }
  }

  // 4. 第 4 章塞壬桅杆立誓封口：被封口属性的 2 项技能临时 -2
  const sealedAttr = run.presentation?.sealedAttribute ?? null;
  if (sealedAttr) {
    const skillMeta = content.skills[skillId] ?? SKILLS[skillId];
    if (skillMeta.attribute === sealedAttr) {
      breakdown.push({
        id: `status:sealed_attr:${skillId}`,
        label: '桅杆立誓封口',
        delta: -2,
        source: 'status',
      });
    }
  }

  return breakdown;
}

/**
 * 实时计算指定技能的有效等级 = 基础等级 + 装备修正 + 思维阁修正 + 状态修正。
 */
export function getEffectiveSkillLevel(
  run: RunState,
  skillId: SkillId,
  content: ContentBundle,
): number {
  const base = run.skillRanks[skillId] ?? 0;
  const mods = getSkillModifierBreakdown(run, skillId, content);
  const deltaSum = mods.reduce((sum, mod) => sum + mod.delta, 0);
  return base + deltaSum;
}

export function getAllEffectiveSkills(
  run: RunState,
  content: ContentBundle,
): Record<SkillId, number> {
  const result = {} as Record<SkillId, number>;
  for (const skillId of SKILL_IDS) {
    result[skillId] = getEffectiveSkillLevel(run, skillId, content);
  }
  return result;
}

/**
 * 体格（health）上限 = 有效忍耐（endurance），至少为 1；
 * 定神（morale）上限 = 有效共情（empathy），至少为 1。
 */
export function getMaxVital(
  run: RunState,
  kind: VitalKind,
  content: ContentBundle,
): number {
  const governingSkill: SkillId = kind === 'health' ? 'endurance' : 'empathy';
  return Math.max(1, getEffectiveSkillLevel(run, governingSkill, content));
}

/**
 * 当装备或思维阁改变生存上限时，将当前值安全钳制到不超过新上限。
 * 注意：单纯卸装或研究期阵痛不会将原本 > 0 的生存槽扣死至 0。
 */
export function clampVitalsToMax(
  run: RunState,
  content: ContentBundle,
): RunState {
  const maxHealth = getMaxVital(run, 'health', content);
  const maxMorale = getMaxVital(run, 'morale', content);

  const nextHealth =
    run.health > maxHealth ? maxHealth : run.health;
  const nextMorale =
    run.morale > maxMorale ? maxMorale : run.morale;

  if (nextHealth === run.health && nextMorale === run.morale) {
    return run;
  }

  return {
    ...run,
    health: nextHealth,
    morale: nextMorale,
  };
}

/**
 * 将体格与定神同时恢复至当前有效上限（第 2 章喀耳刻温水留宿「再留一天」满状态恢复）。
 */
export function restoreAllVitals(
  run: RunState,
  content: ContentBundle,
): RunState {
  const maxHealth = getMaxVital(run, 'health', content);
  const maxMorale = getMaxVital(run, 'morale', content);

  if (run.health === maxHealth && run.morale === maxMorale) {
    return run;
  }

  return {
    ...run,
    health: maxHealth,
    morale: maxMorale,
  };
}

/**
 * 发放经验值；每满 XP_PER_SKILL_POINT (100) 自动转化为 +1 skillPoints。
 */
export function addXp(
  run: RunState,
  amount: number,
): { run: RunState; pointsGained: number } {
  if (!Number.isFinite(amount) || amount <= 0) {
    return { run, pointsGained: 0 };
  }
  const totalXp = run.xp + Math.trunc(amount);
  const pointsGained = Math.floor(totalXp / XP_PER_SKILL_POINT);
  const remainingXp = totalXp % XP_PER_SKILL_POINT;

  return {
    run: {
      ...run,
      xp: remainingXp,
      skillPoints: run.skillPoints + pointsGained,
    },
    pointsGained,
  };
}

/**
 * 消耗 1 技能点升级指定技能（上限 MAX_SKILL_RANK = 6）。
 * 升级忍耐或共情时同步提升对应体格/定神上限并恢复 +1 当前格。
 */
export function upgradeSkill(
  run: RunState,
  skillId: SkillId,
  content: ContentBundle,
): { run: RunState; upgraded: boolean } {
  const currentRank = run.skillRanks[skillId];
  if (run.skillPoints < 1 || currentRank >= MAX_SKILL_RANK) {
    return { run, upgraded: false };
  }

  let nextRun: RunState = {
    ...run,
    skillPoints: run.skillPoints - 1,
    skillRanks: {
      ...run.skillRanks,
      [skillId]: currentRank + 1,
    },
  };

  if (skillId === 'endurance') {
    const maxHealth = getMaxVital(nextRun, 'health', content);
    nextRun = {
      ...nextRun,
      health: Math.min(maxHealth, nextRun.health + 1),
    };
  } else if (skillId === 'empathy') {
    const maxMorale = getMaxVital(nextRun, 'morale', content);
    nextRun = {
      ...nextRun,
      morale: Math.min(maxMorale, nextRun.morale + 1),
    };
  }

  return { run: nextRun, upgraded: true };
}

/**
 * 增减体格或定神。
 * 若扣减后 <= 0，则钳制为 0 并返回 3.5 秒（VITAL_DANGER_DURATION_MS）濒危抢救窗口状态。
 */
export function applyVitalDelta(
  run: RunState,
  kind: VitalKind,
  delta: number,
  content: ContentBundle,
  now: number = Date.now(),
): { run: RunState; danger: VitalDangerState | null } {
  if (!Number.isFinite(delta) || delta === 0) {
    return { run, danger: null };
  }

  const maxVal = getMaxVital(run, kind, content);
  const current = kind === 'health' ? run.health : run.morale;
  const rawNext = current + Math.trunc(delta);
  const clamped = Math.min(maxVal, Math.max(0, rawNext));

  const nextRun: RunState =
    kind === 'health'
      ? { ...run, health: clamped }
      : { ...run, morale: clamped };

  if (rawNext <= 0) {
    const availableSupplies = nextRun.supplies[kind];
    return {
      run: nextRun,
      danger: {
        kind,
        startedAt: now,
        durationMs: VITAL_DANGER_DURATION_MS,
        canRescue: availableSupplies > 0,
        availableSupplies,
      },
    };
  }

  return { run: nextRun, danger: null };
}

/**
 * 消耗 1 份对应应急补给，恢复 +1 格体格或定神（可用于 3.5s 濒危抢救或非满格恢复）。
 */
export function useEmergencySupply(
  run: RunState,
  kind: VitalKind,
  content: ContentBundle,
  forceAllowDuringDanger = false,
): { run: RunState; rescued: boolean } {
  const available = run.supplies[kind];
  if (available <= 0) {
    return { run, rescued: false };
  }

  const maxVal = getMaxVital(run, kind, content);
  const current = kind === 'health' ? run.health : run.morale;
  if (current >= maxVal && !forceAllowDuringDanger) {
    return { run, rescued: false };
  }

  const restored = Math.min(maxVal, Math.max(0, current) + 1);
  const nextSupplies = {
    ...run.supplies,
    [kind]: available - 1,
  };

  const nextRun: RunState =
    kind === 'health'
      ? { ...run, health: restored, supplies: nextSupplies }
      : { ...run, morale: restored, supplies: nextSupplies };

  return { run: nextRun, rescued: true };
}

/**
 * 根据开局倾向预设（及可选自定义属性点）创建全新 RunState。
 */
export function createRunStateFromArchetype(
  archetypeId: string,
  content: ContentBundle,
  customAttributes?: Partial<Record<AttributeId, number>>,
): RunState {
  const archetype =
    content.archetypes[archetypeId] ??
    content.archetypes[M1_ARCHETYPE_IDS.CUNNING_CAPTAIN] ??
    Object.values(content.archetypes)[0];

  const baseAttrs: Record<AttributeId, number> = archetype
    ? { ...archetype.attributes }
    : { ares: 3, metis: 3, soma: 3, nostos: 3 };

  const attributes: Record<AttributeId, number> = {
    ares: clampInt(customAttributes?.ares ?? baseAttrs.ares, 1, MAX_SKILL_RANK),
    metis: clampInt(
      customAttributes?.metis ?? baseAttrs.metis,
      1,
      MAX_SKILL_RANK,
    ),
    soma: clampInt(customAttributes?.soma ?? baseAttrs.soma, 1, MAX_SKILL_RANK),
    nostos: clampInt(
      customAttributes?.nostos ?? baseAttrs.nostos,
      1,
      MAX_SKILL_RANK,
    ),
  };

  const skillRanks: Record<SkillId, number> = {
    authority: attributes.ares,
    halflife: attributes.ares,
    rhetoric: attributes.metis,
    logic: attributes.metis,
    electrochem: attributes.soma,
    endurance: attributes.soma,
    inland: attributes.nostos,
    empathy: attributes.nostos,
  };

  if (archetype?.skillBonuses) {
    for (const skillId of SKILL_IDS) {
      const bonus = archetype.skillBonuses[skillId];
      if (typeof bonus === 'number') {
        skillRanks[skillId] = clampInt(
          skillRanks[skillId] + bonus,
          1,
          MAX_SKILL_RANK,
        );
      }
    }
  }

  const initialSceneId = M1_SCENE_IDS.TROJAN_HORSE;
  const initialScene = content.scenes[initialSceneId];
  const startingItems = Array.from(new Set(archetype?.startingItems ?? []));
  const startingSupplies = archetype?.startingSupplies
    ? { ...archetype.startingSupplies }
    : { health: 1, morale: 1 };

  const draft: RunState = {
    schemaVersion: SCHEMA_VERSION,
    archetypeId: archetype?.id ?? archetypeId,
    inkStateJson: '',
    sceneId: initialSceneId,
    camera: initialScene ? { ...initialScene.defaultCamera } : { ...DEFAULT_CAMERA },
    activeHotspotId: null,
    attributes,
    skillRanks,
    skillPoints: 0,
    xp: 0,
    health: skillRanks.endurance,
    morale: skillRanks.empathy,
    supplies: startingSupplies,
    equipped: {},
    inventory: startingItems,
    thoughts: {},
    thoughtSlots: [],
    clues: [],
    visitedHotspots: [],
    lockedWhiteChecks: {},
    dialogueLog: [],
    currentChoices: [],
    canContinue: false,
    storyFlags: {},
    lastCheckpointId: null,
    playTimeSec: 0,
    presentation: {
      objectiveText: '等待舱门开启的信号，带这群人活着离开特洛伊。',
      circeStayStage: 0,
      corruptedObjectiveText: null,
      motherEmbraceCount: 0,
      sealedAttribute: null,
      hudShatterLevel: 0,
      protagonistForm: 'war',
      activeDetourId: null,
      activeEndingId: null,
      ambienceId: initialScene?.ambience ?? 'amb_horse_creak',
      transitionBanner: null,
    },
  };

  draft.health = getMaxVital(draft, 'health', content);
  draft.morale = getMaxVital(draft, 'morale', content);

  return draft;
}
