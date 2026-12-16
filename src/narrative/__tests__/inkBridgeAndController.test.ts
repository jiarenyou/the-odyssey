import fs from 'node:fs';
import path from 'node:path';
import { Compiler } from 'inkjs/full';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CAMERA,
  ENDING_IDS,
  M1_ARCHETYPE_IDS,
  M1_ITEM_IDS,
  M1_SCENE_IDS,
  M1_THOUGHT_IDS,
  M2_ITEM_IDS,
  M2_SCENE_IDS,
  M2_THOUGHT_IDS,
  M3_ITEM_IDS,
  M3_SCENE_IDS,
  M3_THOUGHT_IDS,
  OFFICIAL_ENDING_IDS,
  PORTRAIT_IMAGE_PATHS,
  SKILLS,
} from '../../config/constants';
import { exploreReachableEndings } from '../../../scripts/verify-story';
import { getEffectiveSkillLevel, getMaxVital } from '../../kernel/characterEngine';
import {
  buildContentBundleFromSources,
  createDefaultContentBundle,
  type ContentBundle,
} from '../../kernel/contentRegistry';
import { EventBus } from '../../kernel/eventBus';
import { GameController, resolveSpeakerMeta } from '../../kernel/gameController';
import type { ActiveCheckDef, GameEventMap, SceneDef } from '../../kernel/types';
import { CheckpointManager } from '../../state/checkpoints';
import { MemoryStorage, PersistenceManager } from '../../state/persistence';
import {
  createInitialEphemeralState,
  createInitialMetaState,
  createInitialRunState,
} from '../../state/store';
import type { GameStoreState } from '../../state/storeContract';
import { InkBridge } from '../InkBridge';
import { parseChoiceTags, parseLineTags } from '../tagParser';

const TEST_INK_SOURCE = `
VAR last_check_passed = false
VAR last_check_crit = "none"
VAR shoutedName = false

-> prologue_entry

=== prologue_entry ===
木马腹舱里弥漫着松脂与汗味。 #id:pro_001 #spk:narrator #scene:scene_00_trojan_horse #objective:等待舱门开启的信号 #checkpoint:cp_prologue
你听见城墙外的醉歌正在熄灭。 #id:pro_002 #spk:logic #passive:logic:10
城墙下有一道极难察觉的暗哨。 #id:pro_003 #spk:logic #passive:logic:14
你的指节发痒，想立刻拔剑冲出去。 #id:pro_004 #spk:halflife #passive:halflife:8:inverse
+ [直接前往独眼巨人洞穴]
    -> cave_hub
+ [触发濒危与回溯测试]
    -> danger_test

=== cave_hub ===
篝火浓烟照亮了阴湿岩洞。 #id:cave_001 #spk:narrator #scene:scene_01_cyclops_cave #amb:amb_cave_fire #sfx:fire_crackle #feel:shake:light #checkpoint:cp_cave
+ [向独眼巨人报出“无名 Outis” #check:white:chk_cave_outis]
    { last_check_passed:
        巨人迷糊地点头，你暗中松了口气。 #id:cave_win #spk:rhetoric #thought:unlock:th_outis #xp:20 #flag:outis_used:true
        -> deck_climax
    - else:
        你语调微颤，巨人眯起浑浊独眼。 #id:cave_fail #spk:polyphemus #vital:morale:-1
        -> cave_hub
    }
+ [尝试海峡不可能检定 #check:white:chk_strait_shatter]
    { last_check_passed:
        绝无可能抵达此分支。
        -> END
    - else:
        此处无解。你不是神。 #id:strait_shattered #spk:system
        -> cave_hub
    }

=== hs_cave_boulder ===
十人合抱的巨石封死了洞口。 #id:hs_boulder_01 #spk:narrator #clue:clue_boulder_heavy #item:give:item_wineskin #supply:give:health:1
-> DONE

=== hs_cave_shield ===
一面被踩扁的青铜盾躺在角落。 #id:hs_shield_01 #spk:narrator #item:equip:item_flat_shield
多看一眼，盾面还刻着伊塔卡的徽记。 #id:hs_shield_02 #spk:odysseus
-> DONE

=== deck_climax ===
海船破浪离岸，悬崖上的巨人仍在咆哮。 #id:deck_001 #spk:narrator #scene:scene_02_cliff_deck #cam:reset
+ [咬紧牙关，低头沉默划桨 #check:red:chk_deck_restrain]
    { last_check_passed:
        你咽下了海盐与屈辱。 #id:deck_win #spk:empathy #thought:unlock:th_swallowed_salt
        -> m1_done
    - else:
        ~ shoutedName = true
        喉头被野兽接管，你吼出了真名！ #id:deck_fail #spk:halflife #thought:unlock:th_unruly_tongue #vital:morale:-1
        -> m1_done
    }

=== danger_test ===
巨木重重砸在你的肩头！ #id:danger_01 #spk:narrator #vital:health:-10 #feel:shake:heavy
-> END

=== m1_done ===
第一章终。海面沉入漆黑。 #id:m1_end_01 #spk:narrator #m1_complete
-> END

=== ending_branch ===
清晨的橄榄树影落回石阶。这也是一种回家。 #id:end_home #spk:narrator #ending:homecomer
-> END
`;

function compileTestStoryJson(withBom = false): string {
  const story = new Compiler(TEST_INK_SOURCE).Compile();
  const json = story.ToJson();
  if (typeof json !== 'string') {
    throw new Error('Failed to compile test ink fixture');
  }
  return withBom ? `\uFEFF${json}` : json;
}

const TEST_CHECKS: Record<string, ActiveCheckDef> = {
  chk_cave_outis: {
    id: 'chk_cave_outis',
    kind: 'white',
    skill: 'rhetoric',
    tier: 'challenging',
    dc: 12,
    title: '报出无名（Outis）',
    modifiers: [
      {
        id: 'mod_boulder',
        label: '调查过封洞巨石',
        delta: 2,
        source: 'clue',
        requiresClue: 'clue_boulder_heavy',
      },
    ],
    xpOnSuccess: 25,
    xpOnFail: 0,
  },
  chk_strait_shatter: {
    id: 'chk_strait_shatter',
    kind: 'white',
    skill: 'logic',
    tier: 'legendary',
    dc: 20,
    title: '算出全员生还的航道',
    modifiers: [],
    shatterOnRoll: true,
  },
  chk_deck_restrain: {
    id: 'chk_deck_restrain',
    kind: 'red',
    skill: 'empathy',
    secondarySkill: 'endurance',
    tier: 'challenging',
    dc: 12,
    title: '咬紧牙关沉默划桨',
    modifiers: [],
    xpOnSuccess: 25,
    xpOnFail: 15,
  },
};

const TEST_CAVE_SCENE: SceneDef = {
  id: M1_SCENE_IDS.CYCLOPS_CAVE,
  chapter: 1,
  chapterLabel: '第 1 章',
  title: '独眼巨人洞穴',
  image: 'images/scenes/scene_01_cyclops_cave.webp',
  ambience: 'amb_cave_fire',
  particlePreset: 'torch_sparks',
  defaultCamera: { ...DEFAULT_CAMERA },
  hotspots: [
    {
      id: 'hs_cave_boulder',
      kind: 'inspect',
      label: '封洞巨石',
      polygon: '1500,180 1860,220 1890,820 1480,790',
      labelAnchor: { x: 1680, y: 460 },
      focusCamera: { x: 0.84, y: 0.48, zoom: 1.32 },
      inkKnot: 'hs_cave_boulder',
      associatedCheckIds: ['chk_cave_outis'],
    },
    {
      id: 'hs_cave_shield',
      kind: 'inspect',
      label: '踩扁的青铜盾',
      polygon: '200,600 400,600 400,800 200,800',
      labelAnchor: { x: 300, y: 700 },
      focusCamera: { x: 0.25, y: 0.65, zoom: 1.3 },
      inkKnot: 'hs_cave_shield',
    },
  ],
};

function makeHarness(rngValues: number[], withBom = false) {
  let idx = 0;
  const rng = () => {
    const v = rngValues[idx % rngValues.length];
    idx += 1;
    return v;
  };
  const storage = new MemoryStorage();
  const bus = new EventBus<GameEventMap>();
  const baseBundle = createDefaultContentBundle();
  const content: ContentBundle = {
    ...baseBundle,
    checks: TEST_CHECKS,
    scenes: {
      ...baseBundle.scenes,
      [M1_SCENE_IDS.CYCLOPS_CAVE]: TEST_CAVE_SCENE,
    },
    compiledStory: compileTestStoryJson(withBom),
  };

  const controller = new GameController({
    content,
    bridge: new InkBridge(content.compiledStory),
    persistence: new PersistenceManager(storage),
    checkpoints: new CheckpointManager(storage),
    eventBus: bus,
    rng,
    now: () => 1_700_000_000_000,
  });

  const initialState: GameStoreState = {
    run: createInitialRunState(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN),
    meta: createInitialMetaState(),
    ephemeral: createInitialEphemeralState(),
  };

  return { controller, bus, storage, initialState };
}

describe('tagParser', () => {
  it('parses all whitelisted line tags and choice check tags cleanly', () => {
    const parsed = parseLineTags([
      'id:ch1_01',
      'spk:rhetoric',
      'passive:halflife:8:inverse',
      'scene:scene_01_cyclops_cave',
      'cam:hs_cave_boulder',
      'objective:任务：活着逃出洞穴',
      'clue:clue_boulder_heavy',
      'item:give:item_wineskin',
      'item:equip:item_flat_shield',
      'supply:give:morale:2',
      'thought:unlock:th_outis',
      'vital:health:-1',
      'xp:25',
      'flag:shoutedName:true',
      'flag:circe_stay_stage:3',
      'flag:title:Outis:Nobody',
      'sfx:dice_clatter',
      'amb:amb_cave_fire',
      'feel:shake:medium',
      'checkpoint:cp_1',
      'detour:turned_to_pig',
      'm1_complete',
      'ending:homecomer',
    ]);

    expect(parsed.lineId).toBe('ch1_01');
    expect(parsed.speakerId).toBe('rhetoric');
    expect(parsed.passive).toEqual({ skill: 'halflife', dc: 8, isInverse: true });
    expect(parsed.sceneId).toBe('scene_01_cyclops_cave');
    expect(parsed.cameraTarget).toBe('hs_cave_boulder');
    expect(parsed.objectiveText).toBe('任务：活着逃出洞穴');
    expect(parsed.clues).toEqual(['clue_boulder_heavy']);
    expect(parsed.itemsGive).toEqual(['item_wineskin']);
    expect(parsed.itemsEquip).toEqual(['item_flat_shield']);
    expect(parsed.suppliesGive).toEqual([{ kind: 'morale', amount: 2 }]);
    expect(parsed.thoughtsUnlock).toEqual(['th_outis']);
    expect(parsed.vitalsDelta).toEqual([{ kind: 'health', delta: -1 }]);
    expect(parsed.xpGain).toBe(25);
    expect(parsed.flags).toEqual([
      { key: 'shoutedName', value: true },
      { key: 'circe_stay_stage', value: 3 },
      { key: 'title', value: 'Outis:Nobody' },
    ]);
    expect(parsed.sfxIds).toEqual(['dice_clatter']);
    expect(parsed.ambienceId).toBe('amb_cave_fire');
    expect(parsed.shakes).toEqual(['medium']);
    expect(parsed.checkpointId).toBe('cp_1');
    expect(parsed.detourId).toBe('turned_to_pig');
    expect(parsed.m1Complete).toBe(true);
    expect(parsed.endingId).toBe('homecomer');
    expect(parsed.unknownTags).toEqual([]);

    // 标准 inkjs 2.4.0 方括号内标签
    const stdChoice = parseChoiceTags(['check:white:chk_cave_outis'], '微笑举杯');
    expect(stdChoice).toEqual({
      cleanText: '微笑举杯',
      check: { kind: 'white', checkId: 'chk_cave_outis' },
    });

    // 文本兜底剥离
    const fallbackChoice = parseChoiceTags(
      [],
      '咬牙沉默 #check:red:chk_deck_restrain',
    );
    expect(fallbackChoice).toEqual({
      cleanText: '咬牙沉默',
      check: { kind: 'red', checkId: 'chk_deck_restrain' },
    });
  });
});

describe('InkBridge & GameController end-to-end integration', () => {
  it('loads BOM story, passes/skips passive checks automatically, and awards +5 XP', () => {
    // 诡计船长：logic=4 (6+4=10 >= 10 通过，10 < 14 跳过), halflife=2 (6+2=8 >= 8 通过)
    const { controller, initialState } = makeHarness([0.5], true);

    let state = controller.startNewGame(
      initialState,
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
    );
    expect(state.run.dialogueLog).toHaveLength(1);
    expect(state.run.dialogueLog[0].lineId).toBe('pro_001');
    expect(state.meta.seenLineIds).toContain('pro_001');

    // Step 2: #passive:logic:10 通过 -> 展示洞察技能油画肖像与 +5 XP
    state = controller.continueStory(state);
    const passiveLine = state.run.dialogueLog.at(-1);
    expect(passiveLine?.lineId).toBe('pro_002');
    expect(passiveLine?.speakerKind).toBe('skill');
    expect(passiveLine?.portrait).toBe(SKILLS.logic.portrait);
    expect(passiveLine?.passive?.passed).toBe(true);
    expect(state.run.xp).toBe(5);

    // Step 3: #passive:logic:14 未通过 -> 静默跳过 pro_003，直接落到 pro_004 (#passive:halflife:8:inverse)
    state = controller.continueStory(state);
    const nextLine = state.run.dialogueLog.at(-1);
    expect(nextLine?.lineId).toBe('pro_004');
    expect(nextLine?.passive?.isInverse).toBe(true);
    expect(state.run.dialogueLog.some((e) => e.lineId === 'pro_003')).toBe(false);
    expect(state.run.xp).toBe(10); // 又 +5 XP
  });

  it('handles white check lock -> reject -> hotspot clue unlock -> retry pass -> red check fail forward -> m1_complete', () => {
    // 掷骰序列：
    // 1) 白骰失败 (0.1 -> 1+1 crit_fail)
    // 2) 海峡碎骰即使双 6 (0.99 -> 6+6 shattered)
    // 3) 白骰解锁重掷成功 (0.95 -> 6+6 crit_success)
    // 4) 红骰大失败 Fail Forward (0.0 -> 1+1 crit_fail)
    const { controller, bus, initialState } = makeHarness([
      0.1, 0.1,
      0.99, 0.99,
      0.95, 0.95,
      0.0, 0.0,
    ]);

    const events: string[] = [];
    bus.on('dice:rolled', ({ result }) => events.push(`dice:${result.checkId}:${result.outcome}`));
    bus.on('thought:unlocked', ({ thoughtId }) => events.push(`thought:unlock:${thoughtId}`));
    bus.on('thought:internalized', ({ thoughtId }) => events.push(`thought:done:${thoughtId}`));
    bus.on('feel:shake', ({ intensity }) => events.push(`shake:${intensity}`));
    bus.on('audio:sfx', ({ sfxId }) => events.push(`sfx:${sfxId}`));

    let state = controller.startNewGame(
      initialState,
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
    );
    // 步进至序章选项
    while (state.run.canContinue) {
      state = controller.continueStory(state);
    }

    // 选择进入洞穴
    state = controller.selectChoice(state, 0);
    expect(state.run.sceneId).toBe(M1_SCENE_IDS.CYCLOPS_CAVE);
    expect(events).toContain('sfx:fire_crackle');
    expect(events).toContain('shake:light');

    // 1) 第一次投掷白骰失败并锁定
    state = controller.selectChoice(state, 0);
    expect(state.run.lockedWhiteChecks.chk_cave_outis).toBeDefined();
    expect(events).toContain('dice:chk_cave_outis:crit_fail');
    expect(state.run.morale).toBe(2); // 失败分支扣 1 定神
    // 步进回到 cave_hub 选项
    while (state.run.canContinue) {
      state = controller.continueStory(state);
    }
    expect(state.run.currentChoices[0].check?.isLocked).toBe(true);
    expect(state.run.currentChoices[0].disabled).toBe(true);

    // 锁定状态下强点白骰 -> 被拒绝并发出系统提示
    const logLenBeforeReject = state.run.dialogueLog.length;
    state = controller.selectChoice(state, 0);
    expect(state.run.dialogueLog.length).toBe(logLenBeforeReject);
    expect(state.ephemeral.systemNotice).toBeTruthy();

    // 2) 海峡不可能白骰：即便双 6 也返回 shattered 且写入 last_check_passed=false
    state = controller.selectChoice(state, 1);
    expect(events).toContain('dice:chk_strait_shatter:shattered');
    expect(state.run.storyFlags.last_check_passed).toBe(false);
    expect(state.run.storyFlags.last_check_crit).toBe('shattered');
    while (state.run.canContinue) {
      state = controller.continueStory(state);
    }

    // 3) 点击场景热点 hs_cave_boulder：聚焦镜头、首次访问 +10 XP、获得线索与道具、-> DONE 自动拉回全景
    const xpBeforeHotspot = state.run.xp;
    state = controller.interactHotspot(state, 'hs_cave_boulder');
    expect(state.run.visitedHotspots).toContain('hs_cave_boulder');
    expect(state.run.xp).toBe(xpBeforeHotspot + 10);
    expect(state.run.clues).toContain('clue_boulder_heavy');
    expect(state.run.inventory).toContain(M1_ITEM_IDS.WINESKIN);
    expect(state.run.supplies.health).toBe(2);
    // 单行热点自然结束 -> 自动重置 activeHotspotId 与 camera
    expect(state.run.activeHotspotId).toBeNull();
    expect(state.run.camera).toEqual(DEFAULT_CAMERA);

    // 二次点击同一热点不再重复给 XP；验证多行热点 hs_cave_shield 保持推镜直到读完
    const xpBeforeSecond = state.run.xp;
    state = controller.interactHotspot(state, 'hs_cave_boulder');
    expect(state.run.xp).toBe(xpBeforeSecond);

    state = controller.interactHotspot(state, 'hs_cave_shield');
    expect(state.run.activeHotspotId).toBe('hs_cave_shield');
    expect(state.run.camera.zoom).toBe(1.3);
    expect(state.run.equipped.hand).toBe(M1_ITEM_IDS.FLAT_SHIELD);
    expect(state.run.dialogueLog.at(-1)?.portrait).toBeUndefined();
    state = controller.continueStory(state);
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.odysseus);
    expect(state.run.activeHotspotId).toBeNull(); // 读完 -> DONE 自动拉回全景

    // 切回 cave_hub 检验白骰因 clue_boulder_heavy 自动解锁重掷
    controller.getBridge().choosePath('cave_hub', true);
    state = controller.continueStory(state);
    expect(state.run.currentChoices[0].check?.isLocked).toBe(false);
    expect(state.run.currentChoices[0].check?.isUnlockedRetry).toBe(true);

    // 重掷白骰成功 -> 移除锁定、解锁思维《无名之身 Outis》、同步旗标 outis_used
    state = controller.selectChoice(state, 0);
    expect(events).toContain('dice:chk_cave_outis:crit_success');
    expect(state.run.lockedWhiteChecks.chk_cave_outis).toBeUndefined();
    expect(state.run.thoughts[M1_THOUGHT_IDS.OUTIS]?.status).toBe('discovered');
    expect(events).toContain('thought:unlock:th_outis');
    expect(state.run.storyFlags.outis_used).toBe(true);

    // 置入思维阁开始研究，推进到离岸甲板
    state = controller.startThoughtResearch(state, M1_THOUGHT_IDS.OUTIS).state;
    while (state.run.canContinue) {
      state = controller.continueStory(state);
    }
    expect(state.run.sceneId).toBe(M1_SCENE_IDS.CLIFF_DECK);

    // 4) 离岸甲板红骰大失败（Fail Forward）-> 回写 shoutedName=true、推进思维步数、抵达 #m1_complete
    state = controller.selectChoice(state, 0);
    expect(events).toContain('dice:chk_deck_restrain:crit_fail');
    expect(state.run.lockedWhiteChecks.chk_deck_restrain).toBeUndefined();
    expect(state.run.storyFlags.shoutedName).toBe(true);
    expect(state.run.thoughts[M1_THOUGHT_IDS.UNRULY_TONGUE]?.status).toBe('discovered');
    expect(state.run.thoughts[M1_THOUGHT_IDS.OUTIS].stepsDone).toBe(1);

    while (state.run.canContinue) {
      state = controller.continueStory(state);
    }
    expect(state.meta.completedM1).toBe(true);
    expect(state.ephemeral.screenMode).toBe('m1_summary');
  });

  it('triggers vital danger, supports supply rescue, collapse detour, checkpoint rollback, and ending unlock', () => {
    const { controller, bus, initialState } = makeHarness([0.5]);
    const dangerEvents: string[] = [];
    bus.on('vital:danger', ({ danger }) => dangerEvents.push(danger.kind));

    let state = controller.startNewGame(
      initialState,
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
    );
    while (state.run.canContinue) {
      state = controller.continueStory(state);
    }
    expect(state.run.lastCheckpointId).toBe('cp_prologue');

    // 选择触发体格归零濒危
    state = controller.selectChoice(state, 1);
    expect(state.run.health).toBe(0);
    expect(state.ephemeral.vitalDanger?.kind).toBe('health');
    expect(dangerEvents).toEqual(['health']);

    // 抢救：消耗 1 份补给恢复 1 格并解除濒危
    const rescued = controller.useEmergencySupply(state, 'health');
    expect(rescued.rescued).toBe(true);
    expect(rescued.state.run.health).toBe(1);
    expect(rescued.state.ephemeral.vitalDanger).toBeNull();

    // 若未抢救超时 -> 进入 collapse_detour -> 原地回溯到 cp_prologue 检查点
    state = controller.resolveVitalCollapse(state, 'health');
    expect(state.ephemeral.screenMode).toBe('collapse_detour');
    state = controller.rollbackFromDetour(state);
    expect(state.ephemeral.screenMode).toBe('playing');
    expect(state.run.health).toBeGreaterThanOrEqual(1);
    expect(state.run.sceneId).toBe(M1_SCENE_IDS.TROJAN_HORSE);

    // 结局标签记录 unlockedEndings
    controller.getBridge().choosePath('ending_branch', true);
    state = controller.continueStory(state);
    expect(state.ephemeral.screenMode).toBe('ending');
    expect(state.meta.unlockedEndings).toContain('homecomer');
  });
});

describe('M2 tags, speaker resolution, mother embrace stage, and chapter quick-start', () => {
  const M2_TEST_INK_SOURCE = `
VAR last_check_passed = false
VAR last_check_crit = "none"
VAR circe_stay_stage = 0

-> prologue_entry

=== prologue_entry ===
序章木马腹舱。 #id:m2t_pro #spk:narrator #scene:scene_00_trojan_horse
-> END

=== ch2_courtyard_entry ===
喀耳刻赤足捧着金杯立于阶上。 #id:m2t_ch2_01 #spk:circe #scene:scene_03_circe_courtyard #objective:救出被变成猪的船员
你感到一阵疲惫与剧痛。 #id:m2t_ch2_02 #spk:narrator #vital:health:-2 #vital:morale:-2
+ [选择再留一天（阶段 2 + 篡改目标 + 满状态恢复）]
    -> ch2_stay_two
+ [直接驶入冥界血坑]
    -> ch3_pit_entry

=== ch2_stay_two ===
蜜酒的暖意涌遍四肢。 #id:m2t_stay2 #spk:circe #scene:scene_04_circe_banquet #circe_stage:2 #corrupt_objective:何必急着起锚，再享受此刻安宁吧 #vital:restore:all
+ [试图在温水阶段 2 识破魔药 #check:white:chk_circe_resist]
    -> ch2_stay_five
+ [清醒清除温水阶段与篡改目标]
    -> ch2_clear_warmth

=== ch2_stay_five ===
你在壁炉旁度过了整整三百六十五日。 #id:m2t_stay5 #spk:circe #circe_stage:5
-> ch2_clear_warmth

=== ch2_clear_warmth ===
你咬破舌尖，嚼碎黑根白花草。 #id:m2t_clear #spk:odysseus #circe_stage:0 #corrupt_objective:clear
-> ch3_pit_entry

=== ch3_pit_entry ===
冥河血坑的苍白冷雾漫过脚踝。 #id:m2t_ch3_01 #spk:achilles #scene:scene_05_underworld_pit #objective:听取先知与亡魂的归乡指引
阿伽门农在阴影里发出警告。 #id:m2t_ch3_02 #spk:agamemnon
盲眼先知举起黄金拐杖。 #id:m2t_ch3_03 #spk:tiresias
-> ch3_mother_shore

=== ch3_mother_shore ===
白发母亲的剪影浮在铅灰水面上。 #id:m2t_m0 #spk:antikleia #scene:scene_06_mother_mist #mother_embrace:0
第一次伸手扑空，银雾荡开冰裂。 #id:m2t_m1 #spk:antikleia #mother_embrace:1
第二次伸手扑空，裂纹爬满轮廓。 #id:m2t_m2 #spk:antikleia #mother_embrace:2
第三次扑空，只余微弱残影。 #id:m2t_m3 #spk:antikleia #mother_embrace:3
第四次强行抓取，母亲剪影彻底炸碎成冷灰。 #id:m2t_m4 #spk:antikleia #mother_embrace:4
你转身回到血坑岸边。 #id:m2t_leave #spk:narrator #scene:scene_05_underworld_pit
第三章终。黑帆离开冥河冷雾。 #id:m2t_done #spk:narrator #m2_complete
-> END
`;

  function makeM2Harness(includeM2Story = true) {
    const compiled = new Compiler(
      includeM2Story ? M2_TEST_INK_SOURCE : TEST_INK_SOURCE,
    )
      .Compile()
      .ToJson();
    if (typeof compiled !== 'string') {
      throw new Error('Failed to compile M2 test ink fixture');
    }
    const storage = new MemoryStorage();
    const bus = new EventBus<GameEventMap>();
    const baseBundle = createDefaultContentBundle();
    const content: ContentBundle = {
      ...baseBundle,
      checks: {
        ...TEST_CHECKS,
        chk_circe_resist: {
          id: 'chk_circe_resist',
          kind: 'white',
          skill: 'logic',
          tier: 'challenging',
          dc: 12,
          title: '识破喀耳刻金杯',
          modifiers: [],
        },
      },
      compiledStory: compiled,
    };

    const persistence = new PersistenceManager(storage);
    const controller = new GameController({
      content,
      bridge: new InkBridge(compiled),
      persistence,
      checkpoints: new CheckpointManager(storage),
      eventBus: bus,
      rng: () => 0.5,
      now: () => 1_700_000_000_000,
    });

    const initialState: GameStoreState = {
      run: createInitialRunState(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN),
      meta: createInitialMetaState(),
      ephemeral: createInitialEphemeralState(),
    };

    return { controller, bus, content, persistence, initialState };
  }

  it('parses all 5 new M2 whitelisted tags and rejects out-of-range values', () => {
    const parsed = parseLineTags([
      'circe_stage:4',
      'corrupt_objective:留在暖炉旁享受此刻安宁',
      'vital:restore:all',
      'mother_embrace:3',
      'm2_complete',
    ]);
    expect(parsed.circeStage).toBe(4);
    expect(parsed.corruptObjective).toBe('留在暖炉旁享受此刻安宁');
    expect(parsed.vitalRestoreAll).toBe(true);
    expect(parsed.motherEmbrace).toBe(3);
    expect(parsed.m2Complete).toBe(true);
    expect(parsed.unknownTags).toEqual([]);

    const cleared = parseLineTags(['corrupt_objective:clear']);
    expect(cleared.corruptObjective).toBeNull();

    const invalid = parseLineTags(['circe_stage:6', 'mother_embrace:5']);
    expect(invalid.circeStage).toBeUndefined();
    expect(invalid.motherEmbrace).toBeUndefined();
    expect(invalid.unknownTags).toEqual(['circe_stage:6', 'mother_embrace:5']);
  });

  it('resolves all 5 M2 NPC speakers with exact Chinese names, portraits, and accent colors', () => {
    const content = createDefaultContentBundle();
    expect(resolveSpeakerMeta('circe', content)).toMatchObject({
      speakerKind: 'npc',
      speakerName: '魔女 · 喀耳刻',
      portrait: PORTRAIT_IMAGE_PATHS.circe,
      accentColor: '#D8963A',
    });
    expect(resolveSpeakerMeta('achilles', content)).toMatchObject({
      speakerKind: 'npc',
      speakerName: '阿喀琉斯之影',
      portrait: PORTRAIT_IMAGE_PATHS.achilles,
      accentColor: '#8FA3B0',
    });
    expect(resolveSpeakerMeta('agamemnon', content)).toMatchObject({
      speakerKind: 'npc',
      speakerName: '阿伽门农之影',
      portrait: PORTRAIT_IMAGE_PATHS.agamemnon,
      accentColor: '#A65E5E',
    });
    expect(resolveSpeakerMeta('antikleia', content)).toMatchObject({
      speakerKind: 'npc',
      speakerName: '母亲 · 安提克勒亚',
      portrait: PORTRAIT_IMAGE_PATHS.antikleia,
      accentColor: '#B8B4C7',
    });
    expect(resolveSpeakerMeta('tiresias', content)).toMatchObject({
      speakerKind: 'npc',
      speakerName: '盲眼先知 · 特瑞西阿斯',
      portrait: PORTRAIT_IMAGE_PATHS.tiresias,
      accentColor: '#C9A86A',
    });
  });

  it('handles #circe_stage debuff/clear, #corrupt_objective, #vital:restore:all, #mother_embrace, and #m2_complete end-to-end', () => {
    const { controller, bus, content, persistence, initialState } = makeM2Harness(true);
    const events: string[] = [];
    bus.on('audio:sfx', ({ sfxId }) => events.push(`sfx:${sfxId}`));
    bus.on('feel:shake', ({ intensity, reason }) =>
      events.push(`shake:${intensity}:${reason ?? ''}`),
    );

    // 直达第 2 章试玩开局
    let state = controller.startNewGame(
      initialState,
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
      undefined,
      M2_SCENE_IDS.CIRCE_COURTYARD,
    );
    expect(state.run.sceneId).toBe(M2_SCENE_IDS.CIRCE_COURTYARD);
    expect(state.run.inventory).toContain(M1_ITEM_IDS.OLIVE_RING);
    expect(state.run.inventory).toContain(M1_ITEM_IDS.WINESKIN);
    expect(state.run.supplies.health).toBeGreaterThanOrEqual(2);
    expect(state.run.supplies.morale).toBeGreaterThanOrEqual(2);
    expect(state.run.dialogueLog[0]?.speakerName).toBe('魔女 · 喀耳刻');
    expect(state.run.dialogueLog[0]?.portrait).toBe(PORTRAIT_IMAGE_PATHS.circe);

    // 步进至掉血掉定神（health 3->1, morale 3->1）
    state = controller.continueStory(state);
    expect(state.run.health).toBe(1);
    expect(state.run.morale).toBe(1);

    // 选「再留一天」：触发 #circe_stage:2 + #corrupt_objective + #vital:restore:all
    state = controller.selectChoice(state, 0);
    expect(state.run.sceneId).toBe(M2_SCENE_IDS.CIRCE_BANQUET);
    expect(state.run.presentation.circeStayStage).toBe(2);
    expect(state.run.storyFlags.circe_stay_stage).toBe(2);
    expect(state.run.presentation.corruptedObjectiveText).toBe(
      '何必急着起锚，再享受此刻安宁吧',
    );
    // 非凡躯 logic 4 -> 2, empathy 3 -> 1；凡躯 endurance 仍为 3
    expect(getEffectiveSkillLevel(state.run, 'logic', content)).toBe(2);
    expect(getEffectiveSkillLevel(state.run, 'endurance', content)).toBe(3);
    expect(getMaxVital(state.run, 'health', content)).toBe(3);
    expect(getMaxVital(state.run, 'morale', content)).toBe(1);
    // #vital:restore:all 恢复至当前有效上限且绝不触发濒危
    expect(state.run.health).toBe(3);
    expect(state.run.morale).toBe(1);
    expect(state.ephemeral.vitalDanger).toBeNull();
    // 选项检定预览实时反映 -2 减级（logic=2）
    expect(state.run.currentChoices[0]?.check?.effectiveSkillLevel).toBe(2);

    // 进入阶段 5：empathy 3 - 5 = -2，但 getMaxVital 保底 >= 1，且绝不触发濒危死亡
    state = controller.selectChoice(state, 0);
    expect(state.run.presentation.circeStayStage).toBe(5);
    expect(getMaxVital(state.run, 'morale', content)).toBe(1);
    expect(state.run.morale).toBe(1);
    expect(state.ephemeral.vitalDanger).toBeNull();

    // 步进至清除温水阶段与篡改目标
    state = controller.continueStory(state);
    expect(state.run.presentation.circeStayStage).toBe(0);
    expect(state.run.storyFlags.circe_stay_stage).toBe(0);
    expect(state.run.presentation.corruptedObjectiveText).toBeNull();
    expect(getEffectiveSkillLevel(state.run, 'logic', content)).toBe(4);
    expect(state.run.morale).toBe(getMaxVital(state.run, 'morale', content));

    // 步进进入第 3 章血坑与亡母冷雾岸
    state = controller.continueStory(state); // achilles
    expect(state.run.sceneId).toBe(M2_SCENE_IDS.UNDERWORLD_PIT);
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.achilles);
    state = controller.continueStory(state); // agamemnon
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.agamemnon);
    state = controller.continueStory(state); // tiresias
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.tiresias);

    // 亡母冷雾岸：0 -> 1 -> 2 -> 3 -> 4
    state = controller.continueStory(state); // m0
    expect(state.run.sceneId).toBe(M2_SCENE_IDS.MOTHER_MIST);
    expect(state.run.presentation.motherEmbraceCount).toBe(0);

    state = controller.continueStory(state); // m1
    expect(state.run.presentation.motherEmbraceCount).toBe(1);
    expect(events).toContain('sfx:mist_dissipate');
    expect(events).toContain('shake:light:mother_embrace');

    state = controller.continueStory(state); // m2
    expect(state.run.presentation.motherEmbraceCount).toBe(2);

    state = controller.continueStory(state); // m3
    expect(state.run.presentation.motherEmbraceCount).toBe(3);

    state = controller.continueStory(state); // m4 彻底碎裂
    expect(state.run.presentation.motherEmbraceCount).toBe(4);
    expect(events).toContain('sfx:mist_shatter');
    expect(events).toContain('shake:medium:mother_shatter');

    // 切换离开 scene_06_mother_mist -> 自动重置 motherEmbraceCount = 0
    state = controller.continueStory(state);
    expect(state.run.sceneId).toBe(M2_SCENE_IDS.UNDERWORLD_PIT);
    expect(state.run.presentation.motherEmbraceCount).toBe(0);

    // #m2_complete -> 持久化 completedM2=true 并切至 m2_summary
    state = controller.continueStory(state);
    expect(state.meta.completedM2).toBe(true);
    expect(state.ephemeral.screenMode).toBe('m2_summary');
    expect(persistence.loadMeta().meta.completedM2).toBe(true);
    expect(persistence.loadSlot('autosave').ok).toBe(true);
  });

  it('supports direct Ch3 startNewGame with moly herb and clears stale Ch2 corrupted objective on Ch3 entry', () => {
    const { controller, initialState } = makeM2Harness(true);

    const ch3State = controller.startNewGame(
      initialState,
      M1_ARCHETYPE_IDS.HOMESICK_MORTAL,
      undefined,
      M2_SCENE_IDS.UNDERWORLD_PIT,
    );
    expect(ch3State.run.sceneId).toBe(M2_SCENE_IDS.UNDERWORLD_PIT);
    expect(ch3State.run.inventory).toContain(M1_ITEM_IDS.OLIVE_RING);
    expect(ch3State.run.inventory).toContain(M1_ITEM_IDS.WINESKIN);
    expect(ch3State.run.inventory).toContain(M2_ITEM_IDS.MOLY_HERB);
    expect(ch3State.run.supplies.health).toBeGreaterThanOrEqual(2);
    expect(ch3State.run.supplies.morale).toBeGreaterThanOrEqual(2);
    expect(ch3State.run.dialogueLog[0]?.speakerName).toBe('阿喀琉斯之影');

    // 验证即使未合入 Track D M2 剧本，直达第 2 / 3 章也不会被序章回写覆写 sceneId
    const m1Only = makeM2Harness(false);
    const fallbackCh2 = m1Only.controller.startNewGame(
      m1Only.initialState,
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
      undefined,
      M2_SCENE_IDS.CIRCE_COURTYARD,
    );
    expect(fallbackCh2.run.sceneId).toBe(M2_SCENE_IDS.CIRCE_COURTYARD);
    expect(fallbackCh2.run.inventory).toContain(M1_ITEM_IDS.WINESKIN);
  });
});

describe('M3 tags (#seal_attr, #hud_shatter, #protagonist), Ch4/Ch5 direct start, 4 endings & verifier', () => {
  const M3_TEST_INK_SOURCE = `
VAR last_check_passed = false
VAR last_check_crit = "none"
VAR sealedAttr = ""
VAR gotSuitorsIntel = false

-> ch4_siren_entry

=== ch4_siren_entry ===
黑铜镜般的海面寂静无声，船员们用蜂蜡塞紧双耳。 #id:m3_01 #spk:sirens #scene:scene_07_siren_mast #seal_attr:nostos
你把思念封在喉咙深处，任由麻绳勒进肩骨。 #id:m3_02 #spk:odysseus
塞壬的歌声散去，你解开封口，驶向双海怪海峡。 #id:m3_03 #spk:narrator #seal_attr:clear #scene:scene_08_strait_scylla
+ [算出全员生还的航道 #check:white:chk_strait_shatter]
    -> ch4_drift

=== ch4_drift ===
浪头卷走了甲板上的行囊与器物。 #id:m3_04 #spk:narrator #hud_shatter:1
九日漂流，你连记忆与本能都快握不住。 #id:m3_05 #spk:narrator #hud_shatter:2
盐霜结满眼睫，只剩微弱呼吸。 #id:m3_06 #spk:narrator #hud_shatter:3
你被黑浪冲上伊塔卡砾石滩。 #id:m3_07 #spk:narrator #hud_shatter:4
-> ch5_gate_entry

=== ch5_gate_entry ===
正午暖阳晒在伊塔卡宫门石阶上。 #id:m3_08 #spk:argos #scene:scene_09_ithaca_gate #hud_shatter:0 #protagonist:beggar
你披着发酸的旧毡，假装俯身系鞋带。 #id:m3_09 #spk:odysseus
安提诺俄斯在门廊下冷笑。 #id:m3_10 #spk:antinous
佩涅罗珀捧出沉重的角弓。 #id:m3_11 #spk:penelope #scene:scene_10_ithaca_hall
+ [放下脑海里所有的声音，走向活橄榄树婚床（归人）]
    清晨海风吹开亚麻窗帘。这也是一种回家。 #id:end_home #spk:narrator #scene:scene_11_olive_bed_dawn #ending:homecomer
    -> END
+ [以破城者之刃坐回石座（铁王座）]
    大厅的血迹尚未擦净。这也是一种回家。 #id:end_iron #spk:narrator #ending:iron_throne
    -> END
+ [举起温热金杯拥抱安宁（金杯王）]
    炉火噼啪作响。这也是一种回家。 #id:end_cup #spk:narrator #ending:golden_cup_king
    -> END
+ [转身合上门扉走回海岸（无名过客）]
    海盐抹平了姓氏。这也是一种回家。 #id:end_name #spk:narrator #ending:nameless_stranger
    -> END
`;

  function makeM3Harness(rngVal = 0.99) {
    const compiled = new Compiler(M3_TEST_INK_SOURCE).Compile().ToJson();
    if (typeof compiled !== 'string') {
      throw new Error('Failed to compile M3 test ink fixture');
    }
    const storage = new MemoryStorage();
    const bus = new EventBus<GameEventMap>();
    const baseBundle = createDefaultContentBundle();
    const content: ContentBundle = {
      ...baseBundle,
      checks: {
        ...TEST_CHECKS,
        chk_strait_shatter: {
          id: 'chk_strait_shatter',
          kind: 'white',
          skill: 'logic',
          tier: 'legendary',
          dc: 20,
          title: '算出全员生还的航道',
          modifiers: [],
          shatterOnRoll: true,
        },
      },
      compiledStory: compiled,
    };

    const persistence = new PersistenceManager(storage);
    const controller = new GameController({
      content,
      bridge: new InkBridge(compiled),
      persistence,
      checkpoints: new CheckpointManager(storage),
      eventBus: bus,
      rng: () => rngVal,
      now: () => 1_700_000_000_000,
    });

    const initialState: GameStoreState = {
      run: createInitialRunState(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN),
      meta: createInitialMetaState(),
      ephemeral: createInitialEphemeralState(),
    };

    return { controller, bus, content, persistence, initialState };
  }

  it('parses M3 whitelisted tags (#seal_attr, #hud_shatter, #protagonist) and rejects invalid values', () => {
    const parsed = parseLineTags([
      'seal_attr:ares',
      'hud_shatter:3',
      'protagonist:beggar',
    ]);
    expect(parsed.sealAttr).toBe('ares');
    expect(parsed.hudShatter).toBe(3);
    expect(parsed.protagonistForm).toBe('beggar');
    expect(parsed.unknownTags).toEqual([]);

    expect(parseLineTags(['seal_attr:clear']).sealAttr).toBeNull();
    expect(parseLineTags(['protagonist:war']).protagonistForm).toBe('war');

    const bad = parseLineTags([
      'seal_attr:zeus',
      'hud_shatter:5',
      'protagonist:king',
    ]);
    expect(bad.sealAttr).toBeUndefined();
    expect(bad.hudShatter).toBeUndefined();
    expect(bad.protagonistForm).toBeUndefined();
    expect(bad.unknownTags).toEqual([
      'seal_attr:zeus',
      'hud_shatter:5',
      'protagonist:king',
    ]);
  });

  it('resolves all M3 NPC speakers and switches #spk:odysseus portrait in beggar form', () => {
    const content = createDefaultContentBundle();
    expect(resolveSpeakerMeta('sirens', content)).toMatchObject({
      speakerName: '塞壬之歌',
      portrait: PORTRAIT_IMAGE_PATHS.sirens,
      accentColor: '#9FB8C8',
    });
    expect(resolveSpeakerMeta('antinous', content)).toMatchObject({
      speakerName: '首席求婚者 · 安提诺俄斯',
      portrait: PORTRAIT_IMAGE_PATHS.antinous,
      accentColor: '#C84B31',
    });
    expect(resolveSpeakerMeta('penelope', content)).toMatchObject({
      speakerName: '王后 · 佩涅罗珀',
      portrait: PORTRAIT_IMAGE_PATHS.penelope,
      accentColor: '#D8B46A',
    });
    expect(resolveSpeakerMeta('argos', content)).toMatchObject({
      speakerName: '老猎犬 · 阿尔戈斯',
      portrait: PORTRAIT_IMAGE_PATHS.argos,
      accentColor: '#B59268',
    });
    expect(resolveSpeakerMeta('odysseus', content, 'war').portrait).toBe(
      PORTRAIT_IMAGE_PATHS.odysseus,
    );
    expect(resolveSpeakerMeta('odysseus', content, 'beggar').portrait).toBe(
      PORTRAIT_IMAGE_PATHS.odysseus_beggar,
    );
  });

  it('handles #seal_attr -2 & clear, double-6 shattered roll, lossless #hud_shatter 0..4, #protagonist:beggar, and Ch4/Ch5 direct starts', () => {
    const { controller, bus, content, initialState } = makeM3Harness(0.99);
    const events: string[] = [];
    bus.on('feel:shake', ({ intensity, reason }) =>
      events.push(`shake:${intensity}:${reason ?? ''}`),
    );
    bus.on('audio:sfx', ({ sfxId }) => events.push(`sfx:${sfxId}`));
    bus.on('audio:ambience', ({ ambienceId }) => events.push(`amb:${ambienceId}`));

    // 1) 第四章直达初始化：预置 2 枚已内在化思维（th_outis + th_half_sweater）与基础补给/装备
    let state = controller.startNewGame(
      initialState,
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
      undefined,
      M3_SCENE_IDS.SIREN_MAST,
    );
    expect(state.run.sceneId).toBe(M3_SCENE_IDS.SIREN_MAST);
    expect(state.run.thoughts[M1_THOUGHT_IDS.OUTIS]?.status).toBe('internalized');
    expect(state.run.thoughts[M2_THOUGHT_IDS.HALF_SWEATER]?.status).toBe('internalized');
    expect(state.run.inventory).toContain(M2_ITEM_IDS.MOLY_HERB);
    expect(state.run.supplies.health).toBeGreaterThanOrEqual(2);

    // #seal_attr:nostos -> nostos 属性下 2 项技能（inland / empathy）临时 -2，且同步 sealedAttr
    expect(state.run.presentation.sealedAttribute).toBe('nostos');
    expect(state.run.storyFlags.sealedAttr).toBe('nostos');
    // 诡计船长 nostos=3 + half_sweater(empathy +2, endurance +1) - seal_attr(2)
    expect(getEffectiveSkillLevel(state.run, 'inland', content)).toBe(1); // 3 - 2
    expect(getEffectiveSkillLevel(state.run, 'empathy', content)).toBe(3); // 3 + 2 - 2
    // 非 nostos 技能不受封口影响（rhetoric = 4 + outis(2) = 6）
    expect(getEffectiveSkillLevel(state.run, 'rhetoric', content)).toBe(6);
    expect(state.run.dialogueLog[0]?.portrait).toBe(PORTRAIT_IMAGE_PATHS.sirens);

    // 战士态奥德修斯仍用 war 肖像
    state = controller.continueStory(state);
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.odysseus);

    // #seal_attr:clear 解除封口，技能与定神上限完整恢复
    state = controller.continueStory(state);
    expect(state.run.presentation.sealedAttribute).toBeNull();
    expect(state.run.storyFlags.sealedAttr).toBe('');
    expect(getEffectiveSkillLevel(state.run, 'inland', content)).toBe(3);
    expect(getEffectiveSkillLevel(state.run, 'empathy', content)).toBe(5);

    // 2) 4.3 海峡不可能白骰：即使 RNG=0.99 掷出双 6，依然必返回 shattered
    state = controller.selectChoice(state, 0);
    expect(state.ephemeral.activeDiceRoll?.die1).toBe(6);
    expect(state.ephemeral.activeDiceRoll?.die2).toBe(6);
    expect(state.ephemeral.activeDiceRoll?.outcome).toBe('shattered');
    expect(state.run.storyFlags.last_check_passed).toBe(false);
    expect(state.run.storyFlags.last_check_crit).toBe('shattered');

    // 3) 4.4 九日漂流 #hud_shatter:1..4 —— 震屏 + 碎裂音效，但底层背包/思维/技能 100% 零丢失
    const invBefore = [...state.run.inventory];
    const thoughtsBefore = { ...state.run.thoughts };
    const ranksBefore = { ...state.run.skillRanks };

    expect(state.run.presentation.hudShatterLevel).toBe(1);
    expect(events).toContain('shake:medium:hud_shatter');
    expect(events).toContain('sfx:hud_shatter');

    state = controller.continueStory(state); // shatter 2
    expect(state.run.presentation.hudShatterLevel).toBe(2);
    state = controller.continueStory(state); // shatter 3
    expect(state.run.presentation.hudShatterLevel).toBe(3);
    state = controller.continueStory(state); // shatter 4
    expect(state.run.presentation.hudShatterLevel).toBe(4);
    expect(state.run.inventory).toEqual(invBefore);
    expect(state.run.thoughts).toEqual(thoughtsBefore);
    expect(state.run.skillRanks).toEqual(ranksBefore);

    // 4) 第 5 章登岸伊塔卡：#hud_shatter:0 恢复 + #protagonist:beggar 自动切换乞丐肖像
    state = controller.continueStory(state); // argos
    expect(state.run.sceneId).toBe(M3_SCENE_IDS.ITHACA_GATE);
    expect(state.run.presentation.hudShatterLevel).toBe(0);
    expect(state.run.presentation.protagonistForm).toBe('beggar');
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.argos);

    state = controller.continueStory(state); // odysseus beggar
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(
      PORTRAIT_IMAGE_PATHS.odysseus_beggar,
    );
    state = controller.continueStory(state); // antinous
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.antinous);
    state = controller.continueStory(state); // penelope
    expect(state.run.dialogueLog.at(-1)?.portrait).toBe(PORTRAIT_IMAGE_PATHS.penelope);

    // 5) 触发《归人》终局：记录 unlockedEndings 并切到晨光海风
    state = controller.selectChoice(state, 0);
    expect(state.ephemeral.screenMode).toBe('ending');
    expect(state.run.presentation.activeEndingId).toBe(ENDING_IDS.HOMECOMER);
    expect(state.meta.unlockedEndings).toContain(ENDING_IDS.HOMECOMER);
    expect(events).toContain('amb:amb_ithaca_dawn');
    expect(events).toContain('sfx:homecomer_breeze');

    // 6) 第五章直达初始化：beggar 形态 + 2 枚内在化思维 + gotSuitorsIntel=true
    const ch5Direct = makeM3Harness(0.5);
    const ch5State = ch5Direct.controller.startNewGame(
      ch5Direct.initialState,
      M1_ARCHETYPE_IDS.HOMESICK_MORTAL,
      undefined,
      M3_SCENE_IDS.ITHACA_GATE,
    );
    expect(ch5State.run.sceneId).toBe(M3_SCENE_IDS.ITHACA_GATE);
    expect(ch5State.run.presentation.protagonistForm).toBe('beggar');
    expect(ch5State.run.storyFlags.gotSuitorsIntel).toBe(true);
    expect(ch5State.run.inventory).toContain(M3_ITEM_IDS.PHILON_CHART);
    expect(ch5State.run.thoughts[M1_THOUGHT_IDS.OUTIS]?.status).toBe('internalized');
    expect(ch5State.run.thoughts[M2_THOUGHT_IDS.HALF_SWEATER]?.status).toBe('internalized');
  });

  it('verifies all 4 official endings are reachable via headless explorer', () => {
    const { content } = makeM3Harness(0.95);
    const errors: string[] = [];
    const reachable = exploreReachableEndings(content, errors);
    expect(errors).toEqual([]);
    for (const endingId of OFFICIAL_ENDING_IDS) {
      expect(reachable.has(endingId)).toBe(true);
    }
  });

  it('binds EXTERNAL thought_internalized in real compiled odyssey.ink.json for Ch4 sirens, Ch5 bow resonance, double-6 shatter & detours', () => {
    const rootDir = path.resolve(__dirname, '../../..');
    const contentDir = path.join(rootDir, 'src/content');
    const scenesDir = path.join(contentDir, 'scenes');
    const compiledStoryPath = path.join(
      rootDir,
      'src/story/compiled/odyssey.ink.json',
    );
    const contentModules: Record<string, unknown> = {};
    for (const f of fs.readdirSync(contentDir)) {
      if (!f.endsWith('.json')) continue;
      contentModules[`/src/content/${f}`] = JSON.parse(
        fs.readFileSync(path.join(contentDir, f), 'utf8').replace(/^\uFEFF/, ''),
      );
    }
    const sceneModules: Record<string, unknown> = {};
    for (const f of fs.readdirSync(scenesDir)) {
      if (!f.endsWith('.json')) continue;
      sceneModules[`/src/content/scenes/${f}`] = JSON.parse(
        fs.readFileSync(path.join(scenesDir, f), 'utf8').replace(/^\uFEFF/, ''),
      );
    }
    const storyRaw = fs
      .readFileSync(compiledStoryPath, 'utf8')
      .replace(/^\uFEFF/, '');
    const realContent = buildContentBundleFromSources({
      contentModules,
      sceneModules,
      storyModules: { '/src/story/compiled/odyssey.ink.json': storyRaw },
    });

    const makeRealController = (rngVal: number) => {
      const storage = new MemoryStorage();
      return new GameController({
        content: realContent,
        bridge: new InkBridge(realContent.compiledStory),
        persistence: new PersistenceManager(storage),
        checkpoints: new CheckpointManager(storage),
        eventBus: new EventBus<GameEventMap>(),
        rng: () => rngVal,
        now: () => 1_700_000_000_000,
      });
    };

    const drainToIdle = (ctrl: GameController, s: GameStoreState): GameStoreState => {
      let cur = s;
      let guard = 0;
      while (cur.run.canContinue && guard < 60) {
        guard += 1;
        cur = ctrl.continueStory(cur);
      }
      return cur;
    };

    // --- A. 第四章：塞壬记忆攻心真正读取已内在化思维（th_outis + th_half_sweater）& 封口同步 & 岔路回溯 ---
    const ch4Ctrl = makeRealController(0.99);
    let ch4State = ch4Ctrl.startNewGame(
      {
        run: createInitialRunState(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN),
        meta: createInitialMetaState(),
        ephemeral: createInitialEphemeralState(),
      },
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
      undefined,
      M3_SCENE_IDS.SIREN_MAST,
    );
    ch4State = drainToIdle(ch4Ctrl, ch4State);
    expect(ch4State.run.lastCheckpointId).toBe('ch4_siren_start');

    // 先去主桅立誓封口【战神】
    ch4State = ch4Ctrl.interactHotspot(ch4State, 'hs_siren_mast');
    ch4State = drainToIdle(ch4Ctrl, ch4State);
    ch4State = ch4Ctrl.selectChoice(ch4State, 0); // 立誓封口【战神】
    ch4State = drainToIdle(ch4Ctrl, ch4State);
    expect(ch4State.run.presentation.sealedAttribute).toBe('ares');
    expect(ch4Ctrl.getBridge().getVariable('sealed_attr')).toBe('ares');

    // 直面塞壬幻影：断言 EXTERNAL thought_internalized("th_outis") 与 ("th_half_sweater") 触发专属台词
    ch4State = ch4Ctrl.interactHotspot(ch4State, 'hs_siren_phantoms');
    ch4State = drainToIdle(ch4Ctrl, ch4State);
    const sirenLineIds = ch4State.run.dialogueLog.map((e) => e.lineId);
    expect(sirenLineIds).toContain('c4_sir_v1_outis');
    expect(sirenLineIds).toContain('c4_sir_v3_sweater');
    expect(sirenLineIds).not.toContain('c4_sir_v1_default');

    // 验证第 4 章岔路 white_bone_reef 可正确回溯至 ch4_siren_start
    const reefState = drainToIdle(ch4Ctrl, ch4Ctrl.selectChoice(ch4State, 1));
    expect(reefState.ephemeral.screenMode).toBe('collapse_detour');
    expect(reefState.run.presentation.activeDetourId).toBe('white_bone_reef');
    const rolledBackSiren = ch4Ctrl.rollbackFromDetour(reefState);
    expect(rolledBackSiren.ephemeral.screenMode).toBe('playing');
    expect(rolledBackSiren.run.sceneId).toBe(M3_SCENE_IDS.SIREN_MAST);

    // 切入双海怪海峡并验证 4.3 双 6 碎骰不锁白骰、解锁 th_mortal_boundary、且 all_knowing_hubris 可回溯
    ch4Ctrl.getBridge().choosePath('ch4_strait_entry', true);
    ch4State = drainToIdle(ch4Ctrl, ch4Ctrl.continueStory(ch4State));
    expect(ch4State.run.sceneId).toBe(M3_SCENE_IDS.STRAIT_SCYLLA);
    expect(ch4State.run.lastCheckpointId).toBe('ch4_strait_start');

    ch4State = ch4Ctrl.interactHotspot(ch4State, 'hs_strait_helm');
    ch4State = drainToIdle(ch4Ctrl, ch4State);
    ch4State = ch4Ctrl.selectChoice(ch4State, 0); // chk_strait_impossible_chart with RNG 0.99 (6+6)
    expect(ch4State.ephemeral.activeDiceRoll?.die1).toBe(6);
    expect(ch4State.ephemeral.activeDiceRoll?.die2).toBe(6);
    expect(ch4State.ephemeral.activeDiceRoll?.outcome).toBe('shattered');
    expect(ch4State.run.lockedWhiteChecks.chk_strait_impossible_chart).toBeUndefined();
    ch4State = drainToIdle(ch4Ctrl, ch4State);
    expect(ch4State.run.thoughts[M3_THOUGHT_IDS.MORTAL_BOUNDARY]?.status).toBe('discovered');
    expect(ch4State.run.dialogueLog.some((e) => e.lineId === 'c4_shat_01')).toBe(true);

    // 验证海峡岔路 all_knowing_hubris 可正确回溯至 ch4_strait_start
    const hubrisState = drainToIdle(ch4Ctrl, ch4Ctrl.selectChoice(ch4State, 2));
    expect(hubrisState.ephemeral.screenMode).toBe('collapse_detour');
    expect(hubrisState.run.presentation.activeDetourId).toBe('all_knowing_hubris');
    const rolledBackStrait = ch4Ctrl.rollbackFromDetour(hubrisState);
    expect(rolledBackStrait.ephemeral.screenMode).toBe('playing');
    expect(rolledBackStrait.run.sceneId).toBe(M3_SCENE_IDS.STRAIT_SCYLLA);

    // --- B. 第五章直达：预置 3 枚思维 + 乞丐肖像 + 古角弓拉弓触发全部 3 枚思维专属共鸣台词 ---
    const ch5Ctrl = makeRealController(0.95);
    let ch5State = ch5Ctrl.startNewGame(
      {
        run: createInitialRunState(M1_ARCHETYPE_IDS.HOMESICK_MORTAL),
        meta: createInitialMetaState(),
        ephemeral: createInitialEphemeralState(),
      },
      M1_ARCHETYPE_IDS.HOMESICK_MORTAL,
      undefined,
      M3_SCENE_IDS.ITHACA_GATE,
    );
    ch5State = drainToIdle(ch5Ctrl, ch5State);
    expect(ch5State.run.presentation.protagonistForm).toBe('beggar');
    expect(ch5State.run.thoughts[M1_THOUGHT_IDS.OUTIS]?.status).toBe('internalized');
    expect(ch5State.run.thoughts[M2_THOUGHT_IDS.HALF_SWEATER]?.status).toBe('internalized');
    expect(ch5State.run.thoughts[M3_THOUGHT_IDS.MORTAL_BOUNDARY]?.status).toBe('internalized');
    expect(ch5Ctrl.getBridge().getVariable('toldCrewTruth')).toBe(true);
    expect(ch5Ctrl.getBridge().getVariable('gotSuitorsIntel')).toBe(true);
    expect(ch5Ctrl.getBridge().getVariable('sealed_attr')).toBe('');

    // 进入烟火大厅并调查古角弓
    ch5State = ch5Ctrl.interactHotspot(ch5State, 'hs_gate_hall_door');
    ch5State = drainToIdle(ch5Ctrl, ch5State);
    ch5State = ch5Ctrl.selectChoice(ch5State, 0);
    ch5State = drainToIdle(ch5Ctrl, ch5State);
    expect(ch5State.run.sceneId).toBe(M3_SCENE_IDS.ITHACA_HALL);

    ch5State = ch5Ctrl.interactHotspot(ch5State, 'hs_hall_great_bow');
    ch5State = drainToIdle(ch5Ctrl, ch5State);
    const bowChoice = ch5State.run.currentChoices[0];
    expect(bowChoice?.check?.checkId).toBe('chk_hall_string_bow');
    const thoughtMods = bowChoice?.check?.modifiers.filter((m) => m.source === 'thought') ?? [];
    expect(thoughtMods).toHaveLength(3);
    expect(thoughtMods.every((m) => m.delta === 2)).toBe(true);

    // 掷骰拉弓 -> 断言 3 枚已内在化思维与菲隆染血海图均触发专属共鸣台词！
    ch5State = ch5Ctrl.selectChoice(ch5State, 0);
    ch5State = drainToIdle(ch5Ctrl, ch5State);
    const bowLineIds = ch5State.run.dialogueLog.map((e) => e.lineId);
    expect(bowLineIds).toContain('c5_res_outis');
    expect(bowLineIds).toContain('c5_res_sweater');
    expect(bowLineIds).toContain('c5_res_bound');
    expect(bowLineIds).toContain('c5_res_philon');
  });
});
