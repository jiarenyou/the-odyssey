import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Compiler } from 'inkjs/full';
import { describe, expect, it } from 'vitest';
import { compileInkFile } from '../../../scripts/compile-ink';
import { lintContentDirectory } from '../../../scripts/lint-content';
import { verifyCompiledStory } from '../../../scripts/verify-story';
import {
  M1_ARCHETYPE_IDS,
  M1_SCENE_IDS,
  M2_SCENE_IDS,
  SCHEMA_VERSION,
} from '../../config/constants';
import { createDefaultContentBundle } from '../../kernel/contentRegistry';
import { EventBus } from '../../kernel/eventBus';
import type { GameEventMap } from '../../kernel/types';
import { InkBridge } from '../../narrative/InkBridge';
import { CheckpointManager } from '../checkpoints';
import {
  createDefaultMetaState,
  getSlotBackupKey,
  getSlotPrimaryKey,
  MemoryStorage,
  PersistenceManager,
} from '../persistence';
import { createGameStore, createInitialRunState } from '../store';

describe('persistence, checkpoints & Zustand GameStore', () => {
  it('supports round-trip saves, automatic .bak recovery on truncated primary, and rejects future schemaVersion', () => {
    const storage = new MemoryStorage();
    const pm = new PersistenceManager(storage);

    const runV1 = createInitialRunState(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN);
    runV1.xp = 45;
    runV1.clues = ['clue_boulder_heavy'];

    const runV2 = createInitialRunState(M1_ARCHETYPE_IDS.CITY_BREAKER);
    runV2.xp = 80;
    runV2.sceneId = M1_SCENE_IDS.CYCLOPS_CAVE;

    // 第一次保存写入主键
    expect(pm.saveSlot('slot1', runV1, { sceneTitle: '木马腹舱', chapter: 0 }).ok).toBe(true);
    // 第二次保存先将 runV1 复制到 .bak，再将 runV2 写入主键
    expect(pm.saveSlot('slot1', runV2, { sceneTitle: '独眼巨人洞穴', chapter: 1 }).ok).toBe(true);

    const loadedNormal = pm.loadSlot('slot1');
    expect(loadedNormal.ok).toBe(true);
    if (loadedNormal.ok) {
      expect(loadedNormal.recoveredFromBackup).toBe(false);
      expect(loadedNormal.envelope.run.xp).toBe(80);
      expect(loadedNormal.envelope.run.sceneId).toBe(M1_SCENE_IDS.CYCLOPS_CAVE);
    }

    // 模拟崩溃导致主键截断损坏 -> 无感回退到 .bak（runV1）
    storage.setItem(getSlotPrimaryKey('slot1'), '{"schemaVersion":4,"run":{"xp":80');
    const recovered = pm.loadSlot('slot1');
    expect(recovered.ok).toBe(true);
    if (recovered.ok) {
      expect(recovered.recoveredFromBackup).toBe(true);
      expect(recovered.envelope.run.xp).toBe(45);
      expect(recovered.envelope.run.clues).toEqual(['clue_boulder_heavy']);
    }

    // 模拟更高版本未来存档（schemaVersion = 5 > 4）-> 明确拒绝读取，绝不覆盖
    storage.setItem(
      getSlotPrimaryKey('slot2'),
      JSON.stringify({ schemaVersion: SCHEMA_VERSION + 1, savedAt: 123, run: runV2 }),
    );
    const futureRes = pm.loadSlot('slot2');
    expect(futureRes.ok).toBe(false);
    if (!futureRes.ok) {
      expect(futureRes.reason).toBe('future_version');
      expect(futureRes.foundVersion).toBe(SCHEMA_VERSION + 1);
    }

    // listSlots 准确返回全部 4 个槽位状态
    const slots = pm.listSlots();
    expect(slots).toHaveLength(4);
    expect(slots.find((s) => s.slotId === 'slot1')?.recoveredFromBackup).toBe(true);
    expect(slots.find((s) => s.slotId === 'slot2')?.isCorrupted).toBe(true);
    expect(slots.find((s) => s.slotId === 'slot3')?.exists).toBe(false);

    // deleteSlot 同时清空主键与 .bak
    expect(pm.deleteSlot('slot1')).toBe(true);
    expect(storage.getItem(getSlotPrimaryKey('slot1'))).toBeNull();
    expect(storage.getItem(getSlotBackupKey('slot1'))).toBeNull();
  });

  it('recovers MetaState from .bak and persists checkpoints cleanly', () => {
    const storage = new MemoryStorage();
    const pm = new PersistenceManager(storage);

    const meta1 = createDefaultMetaState();
    meta1.completedM1 = true;
    meta1.settings.calmMode = true;
    expect(pm.saveMeta(meta1).ok).toBe(true);

    const meta2 = { ...meta1, unlockedEndings: ['homecomer'] };
    expect(pm.saveMeta(meta2).ok).toBe(true);

    // 破坏主 Meta 键 -> 自动回退到 meta1
    storage.setItem('odyssey_v4_meta', '{broken');
    const loadedMeta = pm.loadMeta();
    expect(loadedMeta.recoveredFromBackup).toBe(true);
    expect(loadedMeta.meta.completedM1).toBe(true);
    expect(loadedMeta.meta.settings.calmMode).toBe(true);

    // 检查点管理与持久化还原
    const cm1 = new CheckpointManager(storage);
    const run = createInitialRunState(M1_ARCHETYPE_IDS.HOMESICK_MORTAL);
    run.clues = ['clue_a'];
    cm1.saveCheckpoint('cp_alpha', run, 1000);

    const cm2 = new CheckpointManager(storage);
    const restored = cm2.getCheckpoint('cp_alpha');
    expect(restored?.id).toBe('cp_alpha');
    expect(restored?.run.clues).toEqual(['clue_a']);
    expect(cm2.getLatestCheckpoint()?.id).toBe('cp_alpha');
  });

  it('wires full Zustand GameStore actions including save/load Ink restoration and settings persistence', () => {
    const miniInk = `
VAR flag_seen = false
-> start
=== start ===
甲板浸满海雾。 #id:st_01 #spk:narrator
+ [点燃火把]
    ~ flag_seen = true
    火光照亮了船舷。 #id:st_02 #spk:odysseus #xp:100
    -> END
`;
    const compiled = new Compiler(miniInk).Compile().ToJson();
    if (typeof compiled !== 'string') throw new Error('compile failed');

    const storage = new MemoryStorage();
    const content = createDefaultContentBundle({ compiledStory: compiled });

    const store = createGameStore({
      content,
      bridge: new InkBridge(compiled),
      persistence: new PersistenceManager(storage),
      checkpoints: new CheckpointManager(storage),
      eventBus: new EventBus<GameEventMap>(),
      rng: () => 0.5,
    });

    store.getState().startNewGame(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN);
    expect(store.getState().ephemeral.screenMode).toBe('playing');
    expect(store.getState().run.currentChoices).toHaveLength(1);

    // 存档至 slot1（此时还未点燃火把）
    expect(store.getState().saveGame('slot1')).toBe(true);

    // 推进分支获得 100 XP -> +1 skillPoints 并升级 logic
    store.getState().selectChoice(0);
    expect(store.getState().run.storyFlags.flag_seen).toBe(true);
    expect(store.getState().run.skillPoints).toBe(1);
    expect(store.getState().upgradeSkill('logic')).toBe(true);
    expect(store.getState().run.skillRanks.logic).toBe(5);

    // 读档回 slot1 -> Ink 选项、旗标与技能等级完整回滚
    expect(store.getState().loadGame('slot1')).toBe(true);
    expect(store.getState().run.storyFlags.flag_seen).toBe(false);
    expect(store.getState().run.skillRanks.logic).toBe(4);
    expect(store.getState().run.currentChoices).toHaveLength(1);

    // 设置项持久化跨新 Store 实例生效
    store.getState().updateSettings({ calmMode: true, fontScale: 'lg' });
    const storeReloaded = createGameStore({
      content,
      bridge: new InkBridge(compiled),
      persistence: new PersistenceManager(storage),
      checkpoints: new CheckpointManager(storage),
      eventBus: new EventBus<GameEventMap>(),
    });
    expect(storeReloaded.getState().meta.settings.calmMode).toBe(true);
    expect(storeReloaded.getState().meta.settings.fontScale).toBe('lg');

    // 支持 startNewGame 第 3 参数直达 M2 场景，并正确持久化 motherEmbraceCount
    storeReloaded
      .getState()
      .startNewGame(
        M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
        undefined,
        M2_SCENE_IDS.CIRCE_COURTYARD,
      );
    expect(storeReloaded.getState().run.sceneId).toBe(
      M2_SCENE_IDS.CIRCE_COURTYARD,
    );
    expect(storeReloaded.getState().saveGame('slot3')).toBe(true);
    expect(storeReloaded.getState().loadGame('slot3')).toBe(true);
    expect(storeReloaded.getState().run.sceneId).toBe(
      M2_SCENE_IDS.CIRCE_COURTYARD,
    );
  });

  it('validates compile-ink, lint-content, and verify-story scripts against realistic fixture workspaces', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'odyssey-track-b-'));
    try {
      const storyDir = path.join(tmpDir, 'src/story');
      const contentDir = path.join(tmpDir, 'src/content');
      const scenesDir = path.join(contentDir, 'scenes');
      fs.mkdirSync(storyDir, { recursive: true });
      fs.mkdirSync(scenesDir, { recursive: true });

      fs.writeFileSync(
        path.join(storyDir, 'sub.ink'),
        `=== hs_boulder ===\n巨石纹丝不动。 #id:b1 #spk:narrator #clue:clue_boulder\n-> DONE\n`,
      );
      fs.writeFileSync(
        path.join(storyDir, 'main.ink'),
        `INCLUDE sub.ink
VAR last_check_passed = false
VAR last_check_crit = "none"
-> start
=== start ===
木马内火光微弱。 #id:s1 #spk:narrator #scene:scene_01_cyclops_cave
+ [试探开口 #check:white:chk_demo]
    { last_check_passed:
        成功过关。 #id:s2 #spk:rhetoric #m1_complete
        -> END
    - else:
        暂时失手。 #id:s3 #spk:narrator
        -> END
    }
`,
      );

      fs.writeFileSync(
        path.join(contentDir, 'checks.json'),
        JSON.stringify([
          {
            id: 'chk_demo',
            kind: 'white',
            skill: 'rhetoric',
            tier: 'easy',
            dc: 8,
            title: '试探开口',
            modifiers: [],
          },
        ]),
      );

      fs.writeFileSync(
        path.join(scenesDir, 'scene_01_cyclops_cave.json'),
        JSON.stringify({
          id: 'scene_01_cyclops_cave',
          chapter: 1,
          title: '独眼巨人洞穴',
          image: 'images/scenes/scene_01_cyclops_cave.webp',
          ambience: 'amb_cave_fire',
          particlePreset: 'torch_sparks',
          defaultCamera: { x: 0.5, y: 0.5, zoom: 1.0 },
          hotspots: [
            {
              id: 'hs_boulder',
              kind: 'inspect',
              label: '封洞巨石',
              polygon: '100,100 300,100 300,300 100,300',
              labelAnchor: { x: 200, y: 200 },
              focusCamera: { x: 0.5, y: 0.5, zoom: 1.25 },
              inkKnot: 'hs_boulder',
              associatedCheckIds: ['chk_demo'],
            },
          ],
        }),
      );

      const compiledPath = path.join(storyDir, 'compiled/odyssey.ink.json');
      const compileRes = compileInkFile(path.join(storyDir, 'main.ink'), compiledPath);
      expect(compileRes.ok).toBe(true);
      expect(fs.existsSync(compiledPath)).toBe(true);

      const lintOk = lintContentDirectory(tmpDir);
      expect(lintOk.ok).toBe(true);
      expect(lintOk.errors).toEqual([]);

      const verifyOk = verifyCompiledStory(tmpDir, compiledPath);
      expect(verifyOk.ok).toBe(true);
      expect(verifyOk.visitedKnots).toContain('hs_boulder');

      // 注入东方禁词与方括号外 #check: 违规 -> lintContentDirectory 必须精准拦截报错
      fs.appendFileSync(
        path.join(storyDir, 'sub.ink'),
        `\n=== bad_knot ===\n放下我执即可顿悟。\n+ [错误写法] #check:white:chk_missing\n-> END\n`,
      );
      const lintFail = lintContentDirectory(tmpDir);
      expect(lintFail.ok).toBe(false);
      expect(lintFail.errors.some((e) => e.includes('[BannedWords]'))).toBe(true);
      expect(lintFail.errors.some((e) => e.includes('[InkChoiceTag]'))).toBe(true);
      expect(lintFail.errors.some((e) => e.includes('[CheckRef]'))).toBe(true);

      // 注入 Ink 语法错误 -> compileInkFile 返回 ok=false 并附带行号错误信息
      const brokenInkPath = path.join(storyDir, 'broken.ink');
      fs.writeFileSync(brokenInkPath, '-> nonexistent_knot_target\n');
      const compileFail = compileInkFile(
        brokenInkPath,
        path.join(storyDir, 'compiled/broken.ink.json'),
      );
      expect(compileFail.ok).toBe(false);
      expect(compileFail.errors.length).toBeGreaterThan(0);
      expect(compileFail.errors.some((e) => /line\s*1/i.test(e))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
