import { describe, expect, it } from 'vitest';
import {
  MAX_SKILL_RANK,
  MAX_THOUGHT_SLOTS,
  M1_ARCHETYPE_IDS,
  M1_ITEM_IDS,
  M1_THOUGHT_IDS,
  VITAL_DANGER_DURATION_MS,
} from '../../config/constants';
import {
  addXp,
  applyVitalDelta,
  createRunStateFromArchetype,
  getAllEffectiveSkills,
  getEffectiveSkillLevel,
  getMaxVital,
  upgradeSkill,
  useEmergencySupply,
} from '../characterEngine';
import {
  createDefaultContentBundle,
  normalizeCollectionById,
  normalizeStorySource,
} from '../contentRegistry';
import {
  equipItem,
  giveAndEquipItem,
  giveItem,
  giveSupply,
  unequipSlot,
} from '../inventoryEngine';
import { sceneDefSchema } from '../schema';
import {
  advanceResearchStep,
  forgetThought,
  startThoughtResearch,
  unlockThought,
} from '../thoughtEngine';

describe('characterEngine, inventoryEngine, thoughtEngine & schema', () => {
  it('aggregates 4 attributes x 8 skills with items, thoughts, and Circe stay debuff', () => {
    const content = createDefaultContentBundle();
    // 诡计船长：ares=2, metis=4, soma=3, nostos=3
    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN, content);
    expect(getAllEffectiveSkills(run, content)).toEqual({
      authority: 2,
      halflife: 2,
      rhetoric: 4,
      logic: 4,
      electrochem: 3,
      endurance: 3,
      inland: 3,
      empathy: 3,
    });

    // 装备踩扁的青铜盾（authority +1, logic -1）
    run = giveAndEquipItem(run, M1_ITEM_IDS.FLAT_SHIELD, content).run;
    expect(getEffectiveSkillLevel(run, 'authority', content)).toBe(3);
    expect(getEffectiveSkillLevel(run, 'logic', content)).toBe(3);

    // 思维阁研究期阵痛（《无名之身》研究期 authority -1）
    run = unlockThought(run, M1_THOUGHT_IDS.OUTIS, content).run;
    run = startThoughtResearch(run, M1_THOUGHT_IDS.OUTIS, content).run;
    expect(getEffectiveSkillLevel(run, 'authority', content)).toBe(2);

    // 内在化完成后转为永久修正（rhetoric +1, logic +1，阵痛消失）
    const done = advanceResearchStep(run, content, 4);
    run = done.run;
    expect(done.newlyInternalized).toHaveLength(1);
    expect(done.newlyInternalized[0].thoughtId).toBe(M1_THOUGHT_IDS.OUTIS);
    expect(getEffectiveSkillLevel(run, 'authority', content)).toBe(3);
    expect(getEffectiveSkillLevel(run, 'rhetoric', content)).toBe(5);
    expect(getEffectiveSkillLevel(run, 'logic', content)).toBe(4);

    // 第 2 章喀耳刻温水留宿阶段 2：非凡躯技能临时 -2，凡躯（食髓/忍耐）不受影响
    run = {
      ...run,
      presentation: { ...run.presentation, circeStayStage: 2 },
    };
    expect(getEffectiveSkillLevel(run, 'rhetoric', content)).toBe(3);
    expect(getEffectiveSkillLevel(run, 'endurance', content)).toBe(3);
  });

  it('converts every 100 XP to +1 skillPoints and links endurance/empathy to max vitals', () => {
    const content = createDefaultContentBundle();
    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN, content);

    const xp1 = addXp(run, 250);
    expect(xp1.pointsGained).toBe(2);
    expect(xp1.run.skillPoints).toBe(2);
    expect(xp1.run.xp).toBe(50);

    // 升级忍耐（3 -> 4）同步提高体格上限并 +1 当前体格
    const up = upgradeSkill(xp1.run, 'endurance', content);
    expect(up.upgraded).toBe(true);
    expect(up.run.skillPoints).toBe(1);
    expect(getMaxVital(up.run, 'health', content)).toBe(4);
    expect(up.run.health).toBe(4);

    // 上限 MAX_SKILL_RANK = 6 不可突破
    let maxed = { ...up.run, skillPoints: 10, skillRanks: { ...up.run.skillRanks, logic: MAX_SKILL_RANK } };
    expect(upgradeSkill(maxed, 'logic', content).upgraded).toBe(false);
  });

  it('triggers 3.5s vital danger window on 0 health/morale and rescues with emergency supply', () => {
    const content = createDefaultContentBundle();
    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN, content); // health=3, supplies.health=1

    // 扣至 1 不触发濒危
    const hit1 = applyVitalDelta(run, 'health', -2, content, 1000);
    expect(hit1.run.health).toBe(1);
    expect(hit1.danger).toBeNull();

    // 扣至 0 触发 3500ms 濒危抢救态
    const hit2 = applyVitalDelta(hit1.run, 'health', -2, content, 2000);
    expect(hit2.run.health).toBe(0);
    expect(hit2.danger).toEqual({
      kind: 'health',
      startedAt: 2000,
      durationMs: VITAL_DANGER_DURATION_MS,
      canRescue: true,
      availableSupplies: 1,
    });

    // 消耗 1 份应急补给回 1 格解除濒危
    const rescue = useEmergencySupply(hit2.run, 'health', content, true);
    expect(rescue.rescued).toBe(true);
    expect(rescue.run.health).toBe(1);
    expect(rescue.run.supplies.health).toBe(0);

    // 补给耗尽无法再次抢救
    const failRescue = useEmergencySupply(rescue.run, 'health', content, true);
    expect(failRescue.rescued).toBe(false);
  });

  it('manages 4-slot equipment, supplies, and 4-slot thought cabinet lifecycle', () => {
    const content = createDefaultContentBundle();
    let run = createRunStateFromArchetype(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN, content);

    // 幂等入包与穿脱
    const g1 = giveItem(run, M1_ITEM_IDS.BLISTERED_OAR);
    expect(g1.added).toBe(true);
    const g2 = giveItem(g1.run, M1_ITEM_IDS.BLISTERED_OAR);
    expect(g2.added).toBe(false);

    run = equipItem(g1.run, M1_ITEM_IDS.BLISTERED_OAR, content).run;
    expect(run.equipped.hand).toBe(M1_ITEM_IDS.BLISTERED_OAR);
    expect(getMaxVital(run, 'health', content)).toBe(4); // 3 + 1

    run = unequipSlot(run, 'hand', content).run;
    expect(run.equipped.hand).toBeUndefined();
    expect(run.inventory).toContain(M1_ITEM_IDS.BLISTERED_OAR);

    run = giveSupply(run, 'morale', 2);
    expect(run.supplies.morale).toBe(3);

    // 思维阁 4 槽位限制 + 4 步推进 + 遗忘释放槽位
    const thoughtIds = [
      M1_THOUGHT_IDS.OUTIS,
      M1_THOUGHT_IDS.CITY_BREAKER_CURSE,
      M1_THOUGHT_IDS.SWALLOWED_SALT,
      M1_THOUGHT_IDS.UNRULY_TONGUE,
    ];
    for (const tid of thoughtIds) {
      run = unlockThought(run, tid, content).run;
      const started = startThoughtResearch(run, tid, content);
      expect(started.started).toBe(true);
      run = started.run;
    }
    expect(run.thoughtSlots).toHaveLength(MAX_THOUGHT_SLOTS);

    // 满 4 槽不可再置入第 5 个念头
    run = unlockThought(run, 'th_extra_fifth', content).run;
    expect(startThoughtResearch(run, 'th_extra_fifth', content).started).toBe(false);

    // 推进 3 步尚未内在化，第 4 步完成内在化
    let stepRes = advanceResearchStep(run, content, 3);
    expect(stepRes.newlyInternalized).toHaveLength(0);
    expect(stepRes.run.thoughts[M1_THOUGHT_IDS.OUTIS].stepsDone).toBe(3);

    stepRes = advanceResearchStep(stepRes.run, content, 1);
    expect(stepRes.newlyInternalized).toHaveLength(4);
    expect(stepRes.run.thoughts[M1_THOUGHT_IDS.OUTIS].status).toBe('internalized');

    // 遗忘 1 个念头腾出槽位，第 5 个念头即可开始研究
    const forgot = forgetThought(stepRes.run, M1_THOUGHT_IDS.OUTIS, content);
    expect(forgot.forgotten).toBe(true);
    expect(forgot.run.thoughtSlots).toHaveLength(3);
    expect(startThoughtResearch(forgot.run, 'th_extra_fifth', content).started).toBe(true);
  });

  it('normalizes BOM story JSON, collection formats, and validates scene polygons via Zod', () => {
    expect(normalizeStorySource('\uFEFF{"inkVersion":21}')).toBe('{"inkVersion":21}');
    expect(normalizeStorySource({ inkVersion: 21 })).toEqual({ inkVersion: 21 });
    expect(normalizeStorySource('   ')).toBeNull();

    const fromArray = normalizeCollectionById<{ id: string; v: number }>([
      { id: 'a', v: 1 },
    ]);
    const fromWrapped = normalizeCollectionById<{ id: string; v: number }>(
      { items: [{ id: 'b', v: 2 }] },
      ['items'],
    );
    expect(fromArray.a.v).toBe(1);
    expect(fromWrapped.b.v).toBe(2);

    const badScene = sceneDefSchema.safeParse({
      id: 'scene_bad',
      chapter: 1,
      title: '坏场景',
      image: 'images/scenes/bad.webp',
      ambience: 'amb',
      particlePreset: 'none',
      defaultCamera: { x: 0.5, y: 0.5, zoom: 1 },
      hotspots: [
        {
          id: 'hs_bad',
          kind: 'inspect',
          label: '少于三点',
          polygon: '10,10 20,20',
          labelAnchor: { x: 10, y: 10 },
          focusCamera: { x: 0.5, y: 0.5, zoom: 1.2 },
          inkKnot: 'k1',
        },
      ],
    });
    expect(badScene.success).toBe(false);
  });
});
