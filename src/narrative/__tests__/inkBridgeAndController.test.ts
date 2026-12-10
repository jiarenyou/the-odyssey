import { Compiler } from 'inkjs/full';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CAMERA,
  M1_ARCHETYPE_IDS,
  M1_ITEM_IDS,
  M1_SCENE_IDS,
  M1_THOUGHT_IDS,
  PORTRAIT_IMAGE_PATHS,
  SKILLS,
} from '../../config/constants';
import { createDefaultContentBundle, type ContentBundle } from '../../kernel/contentRegistry';
import { EventBus } from '../../kernel/eventBus';
import { GameController } from '../../kernel/gameController';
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
