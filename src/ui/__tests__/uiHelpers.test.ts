import { describe, expect, it } from 'vitest';
import { sliderToBusGain } from '../../audio/AudioEngine';
import { findBannedWords } from '../../config/banned-words';
import {
  ENDING_IDS,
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
} from '../../config/constants';
import {
  DIE_PIP_POSITIONS,
  getDiceOutcomePresentation,
} from '../../feel/diceAnimator';
import { stepTraumaShake } from '../../feel/traumaShake';
import type { HotspotDef } from '../../kernel/types';
import { createInitialRunState } from '../../state/store';
import {
  buildUIContentCatalog,
  computeSkillBreakdown,
  resolveAssetUrl,
  resolveProtagonistPortraitUrl,
} from '../data/uiContentCatalog';
import {
  buildVoyageRecap,
  ENDING_META_MAP,
  getEndingMeta,
} from '../screens/EndingScreen';
import { START_CHAPTER_OPTIONS } from '../screens/TitleScreen';
import {
  computeClampedCameraPercent,
  computeStageCameraMetrics,
} from '../stage/cameraMath';
import {
  filterVisibleHotspots,
  resolveHotspotStatus,
} from '../stage/HotspotOverlay';
import { getMotherMistVisualState } from '../stage/MotherMistOverlay';

describe('resolveAssetUrl (itch.io relative path hygiene)', () => {
  it('normalizes relative and leading-slash asset paths to ./ prefix', () => {
    expect(resolveAssetUrl('images/scenes/scene_01_cyclops_cave.webp')).toBe(
      './images/scenes/scene_01_cyclops_cave.webp',
    );
    expect(resolveAssetUrl('/images/skills/skill_authority.webp')).toBe(
      './images/skills/skill_authority.webp',
    );
    expect(resolveAssetUrl('./images/items/item_flat_shield.png')).toBe(
      './images/items/item_flat_shield.png',
    );
  });

  it('preserves external/data URLs and handles empty values safely', () => {
    expect(resolveAssetUrl('')).toBe('');
    expect(resolveAssetUrl(null)).toBe('');
    expect(resolveAssetUrl('https://example.com/art.webp')).toBe(
      'https://example.com/art.webp',
    );
  });
});

describe('buildUIContentCatalog & computeSkillBreakdown', () => {
  it('provides complete M1 fallbacks when Track D JSONs are not yet merged', () => {
    const catalog = buildUIContentCatalog({ contentFiles: {}, sceneFiles: {} });
    expect(catalog.archetypes).toHaveLength(3);
    expect(Object.keys(catalog.skills)).toHaveLength(8);
    expect(catalog.scenes[M1_SCENE_IDS.TROJAN_HORSE]?.hotspots.length).toBe(5);
    expect(catalog.scenes[M1_SCENE_IDS.CYCLOPS_CAVE]?.hotspots.length).toBe(6);
    expect(catalog.scenes[M1_SCENE_IDS.CLIFF_DECK]?.hotspots.length).toBe(5);
  });

  it('merges Track D JSON overrides seamlessly (both array and wrapped formats)', () => {
    const catalog = buildUIContentCatalog({
      contentFiles: {
        'items.json': {
          items: [
            {
              id: 'item_custom_spear',
              name: '断矛',
              slot: 'hand',
              icon: 'images/items/custom.png',
              description: '测试器物',
              skillModifiers: { halflife: 2 },
            },
          ],
        },
      },
      sceneFiles: {},
    });
    expect(catalog.items.item_custom_spear?.name).toBe('断矛');
    expect(catalog.items[M1_ITEM_IDS.FLAT_SHIELD]).toBeDefined();
  });

  it('aggregates base skill, equipped items, thoughts, and Circe stay penalties', () => {
    const catalog = buildUIContentCatalog({ contentFiles: {}, sceneFiles: {} });
    const run = createInitialRunState();
    run.skillRanks.authority = 3;
    run.skillRanks.logic = 3;
    run.equipped.hand = M1_ITEM_IDS.FLAT_SHIELD; // authority +1, logic -1
    run.thoughtSlots = [M1_THOUGHT_IDS.OUTIS]; // researching: authority -1
    run.thoughts[M1_THOUGHT_IDS.OUTIS] = {
      thoughtId: M1_THOUGHT_IDS.OUTIS,
      status: 'researching',
      stepsDone: 2,
      stepsRequired: 4,
    };

    const auth = computeSkillBreakdown(run, 'authority', catalog);
    expect(auth.base).toBe(3);
    expect(auth.effective).toBe(3); // 3 + 1 - 1
    expect(auth.modifiers).toHaveLength(2);

    // Internalizing Outis removes -1 authority and grants +1 rhetoric, +1 logic
    run.thoughts[M1_THOUGHT_IDS.OUTIS].status = 'internalized';
    run.presentation.circeStayStage = 2; // -2 to non-soma skills
    const logic = computeSkillBreakdown(run, 'logic', catalog);
    // base 3 + shield (-1) + internalized Outis (+1) + Circe (-2) = 1
    expect(logic.effective).toBe(1);
  });
});

describe('computeStageCameraMetrics (zero-drift 16:9 & boundary clamp)', () => {
  it('maintains exact 16:9 cover canvas and never exposes black bars on corner focus', () => {
    // 1280x720 shell -> left 72% stage is ~920x720
    const m = computeStageCameraMetrics({ x: 0.0, y: 1.0, zoom: 1.35 }, 920, 720);
    expect(m.canvasWidth / m.canvasHeight).toBeCloseTo(16 / 9, 5);
    expect(m.canvasWidth).toBeGreaterThanOrEqual(920);
    expect(m.canvasHeight).toBeGreaterThanOrEqual(720);

    const maxOffsetX = (m.canvasWidth * m.zoom - 920) / 2;
    const maxOffsetY = (m.canvasHeight * m.zoom - 720) / 2;
    expect(Math.abs(m.translateX)).toBeLessThanOrEqual(maxOffsetX + 0.001);
    expect(Math.abs(m.translateY)).toBeLessThanOrEqual(maxOffsetY + 0.001);
  });

  it('clamps percentage camera transform within ±(zoom - 1) * 50%', () => {
    const clamped = computeClampedCameraPercent({ x: 1, y: 0, zoom: 1.3 });
    expect(clamped.txPercent).toBeCloseTo(-15, 5);
    expect(clamped.tyPercent).toBeCloseTo(15, 5);
  });
});

describe('Trauma shake, dice animator, audio gain & hotspot state helpers', () => {
  it('decays trauma cleanly to exact zero and disables motion in Calm Mode', () => {
    const calm = stepTraumaShake(0.9, 0, 0.016, true);
    expect(calm.nextTrauma).toBe(0);
    expect(calm.offset.x).toBe(0);

    let trauma = 0.88;
    let t = 0;
    for (let i = 0; i < 80; i++) {
      const s = stepTraumaShake(trauma, t, 0.016, false);
      trauma = s.nextTrauma;
      t = s.nextTime;
    }
    expect(trauma).toBe(0);
  });

  it('maps audio sliders with squared curve and true silence at 0', () => {
    expect(sliderToBusGain(0)).toBe(0);
    expect(sliderToBusGain(0.5)).toBeCloseTo(0.25, 5);
    expect(sliderToBusGain(1)).toBe(1);
    expect(sliderToBusGain(-0.2)).toBe(0);
  });

  it('defines exact pip counts for all 6 faces and Ch.4 shattered copy', () => {
    for (const face of [1, 2, 3, 4, 5, 6] as const) {
      expect(DIE_PIP_POSITIONS[face]).toHaveLength(face);
    }
    const shattered = getDiceOutcomePresentation('shattered');
    expect(shattered.subtitle).toContain('此处无解');
  });

  it('resolves hotspot visibility and white-check retry highlight status', () => {
    const run = createInitialRunState();
    const hs: HotspotDef = {
      id: 'hs_test',
      kind: 'talk',
      label: '测试热点',
      polygon: '0,0 100,0 100,100 0,100',
      labelAnchor: { x: 50, y: 50 },
      focusCamera: { x: 0.5, y: 0.5, zoom: 1.25 },
      inkKnot: 'test_knot',
      conditionVar: 'unlocked_secret',
      associatedCheckIds: ['chk_cave_outis'],
    };

    expect(filterVisibleHotspots([hs], run.storyFlags)).toHaveLength(0);
    run.storyFlags.unlocked_secret = true;
    expect(filterVisibleHotspots([hs], run.storyFlags)).toHaveLength(1);

    // 支持 !conditionVar 取反过滤（如第 3 章 "!stayedLong" 对应阿伽门农 vs 埃尔佩诺尔）
    const negatedHs: HotspotDef = {
      ...hs,
      id: 'hs_agamemnon',
      conditionVar: '!stayedLong',
    };
    const positiveHs: HotspotDef = {
      ...hs,
      id: 'hs_elpenor_ghost',
      conditionVar: 'stayedLong',
    };
    expect(
      filterVisibleHotspots([negatedHs, positiveHs], {}).map((h) => h.id),
    ).toEqual(['hs_agamemnon']);
    expect(
      filterVisibleHotspots([negatedHs, positiveHs], { stayedLong: false }).map(
        (h) => h.id,
      ),
    ).toEqual(['hs_agamemnon']);
    expect(
      filterVisibleHotspots([negatedHs, positiveHs], { stayedLong: true }).map(
        (h) => h.id,
      ),
    ).toEqual(['hs_elpenor_ghost']);

    expect(resolveHotspotStatus(hs, run)).toBe('unvisited');
    run.visitedHotspots.push('hs_test');
    expect(resolveHotspotStatus(hs, run)).toBe('visited');

    run.storyFlags.white_unlocked_chk_cave_outis = true;
    expect(resolveHotspotStatus(hs, run)).toBe('white_check_open');
  });

  it('maps M2 mother embrace stages (0..4) and registers M2 fallback scenes/items/thoughts cleanly', () => {
    expect(getMotherMistVisualState(0)).toMatchObject({
      stage: 0,
      silhouetteOpacity: 0.85,
      crackTier: 0,
      isShattered: false,
    });
    expect(getMotherMistVisualState(1)).toMatchObject({
      stage: 1,
      silhouetteOpacity: 0.55,
      crackTier: 1,
      isShattered: false,
    });
    expect(getMotherMistVisualState(2)).toMatchObject({
      stage: 2,
      silhouetteOpacity: 0.25,
      crackTier: 2,
      isShattered: false,
    });
    expect(getMotherMistVisualState(3)).toMatchObject({
      stage: 3,
      silhouetteOpacity: 0.12,
      crackTier: 3,
      isShattered: false,
    });
    expect(getMotherMistVisualState(4)).toMatchObject({
      stage: 4,
      silhouetteOpacity: 0,
      isShattered: true,
    });

    const catalog = buildUIContentCatalog({ contentFiles: {}, sceneFiles: {} });
    expect(catalog.scenes[M2_SCENE_IDS.CIRCE_COURTYARD]).toBeDefined();
    expect(catalog.scenes[M2_SCENE_IDS.CIRCE_BANQUET]).toBeDefined();
    expect(catalog.scenes[M2_SCENE_IDS.UNDERWORLD_PIT]).toBeDefined();
    expect(catalog.scenes[M2_SCENE_IDS.MOTHER_MIST]).toBeDefined();
    expect(catalog.items[M2_ITEM_IDS.MOLY_HERB]).toBeDefined();
    expect(catalog.items[M2_ITEM_IDS.GOLDEN_CUP]).toBeDefined();
    expect(catalog.items[M2_ITEM_IDS.HALF_SWEATER]).toBeDefined();
    expect(catalog.items[M2_ITEM_IDS.GOLDEN_STAFF]).toBeDefined();
    expect(catalog.thoughts[M2_THOUGHT_IDS.WARM_NEST]).toBeDefined();
    expect(catalog.thoughts[M2_THOUGHT_IDS.HALF_SWEATER]).toBeDefined();
    expect(catalog.thoughts[M2_THOUGHT_IDS.UNGRASPABLE_ASH]).toBeDefined();
  });

  it('registers M3 scenes/items/thoughts, sealed attribute breakdown, beggar portrait, 5-chapter selector, and 4 ending metas cleanly', () => {
    const catalog = buildUIContentCatalog({ contentFiles: {}, sceneFiles: {} });
    expect(catalog.scenes[M3_SCENE_IDS.SIREN_MAST]).toBeDefined();
    expect(catalog.scenes[M3_SCENE_IDS.STRAIT_SCYLLA]).toBeDefined();
    expect(catalog.scenes[M3_SCENE_IDS.ITHACA_GATE]).toBeDefined();
    expect(catalog.scenes[M3_SCENE_IDS.ITHACA_HALL]).toBeDefined();
    expect(catalog.scenes[M3_SCENE_IDS.OLIVE_BED_DAWN]).toBeDefined();
    expect(catalog.items[M3_ITEM_IDS.MAST_ROPE]).toBeDefined();
    expect(catalog.items[M3_ITEM_IDS.PHILON_CHART]).toBeDefined();
    expect(catalog.items[M3_ITEM_IDS.HORN_BOW]).toBeDefined();
    expect(catalog.items[M3_ITEM_IDS.OLIVE_KEY]).toBeDefined();
    expect(catalog.thoughts[M3_THOUGHT_IDS.WAX_OATH]).toBeDefined();
    expect(catalog.thoughts[M3_THOUGHT_IDS.MORTAL_BOUNDARY]).toBeDefined();
    expect(catalog.thoughts[M3_THOUGHT_IDS.OLD_DOG_TAIL]).toBeDefined();

    // 桅杆立誓封口 -2 修正与解除
    const run = createInitialRunState();
    run.skillRanks.authority = 4;
    run.skillRanks.logic = 4;
    run.presentation.sealedAttribute = 'ares';
    const sealedAuth = computeSkillBreakdown(run, 'authority', catalog);
    const unsealedLogic = computeSkillBreakdown(run, 'logic', catalog);
    expect(sealedAuth.effective).toBe(2);
    expect(sealedAuth.modifiers.some((m) => m.sourceLabel === '桅杆立誓封口' && m.delta === -2)).toBe(true);
    expect(unsealedLogic.effective).toBe(4);

    // 主角乞丐形态肖像切换（显式 beggar 或伊塔卡宫门/大厅）
    expect(resolveProtagonistPortraitUrl(run)).toBe(
      resolveAssetUrl(PORTRAIT_IMAGE_PATHS.odysseus),
    );
    run.presentation.protagonistForm = 'beggar';
    expect(resolveProtagonistPortraitUrl(run)).toBe(
      resolveAssetUrl(PORTRAIT_IMAGE_PATHS.odysseus_beggar),
    );
    run.presentation.protagonistForm = 'war';
    run.sceneId = M3_SCENE_IDS.ITHACA_HALL;
    expect(resolveProtagonistPortraitUrl(run)).toBe(
      resolveAssetUrl(PORTRAIT_IMAGE_PATHS.odysseus_beggar),
    );

    // 标题屏全 5 章直达选项
    expect(START_CHAPTER_OPTIONS.map((o) => o.sceneId)).toEqual([
      M1_SCENE_IDS.TROJAN_HORSE,
      M2_SCENE_IDS.CIRCE_COURTYARD,
      M2_SCENE_IDS.UNDERWORLD_PIT,
      M3_SCENE_IDS.SIREN_MAST,
      M3_SCENE_IDS.ITHACA_GATE,
    ]);

    // 4 大并列终局元数据：仅《归人》触发 UI 卸载，其余 3 终局保留极乐 UI
    for (const id of OFFICIAL_ENDING_IDS) {
      const meta = getEndingMeta(id);
      expect(meta.id).toBe(id);
      expect(meta.aftertaste).toBe('这也是一种回家。');
      expect(meta.unloadsUi).toBe(id === ENDING_IDS.HOMECOMER);
    }

    const recap = buildVoyageRecap(run);
    expect(recap.length).toBeGreaterThanOrEqual(1);
    expect(findBannedWords(JSON.stringify({ ENDING_META_MAP, recap, START_CHAPTER_OPTIONS }))).toEqual([]);
  });

  it('contains zero forbidden words across fallback UI content catalog', () => {
    const catalog = buildUIContentCatalog({ contentFiles: {}, sceneFiles: {} });
    const serialized = JSON.stringify({
      archetypes: catalog.archetypes,
      items: catalog.items,
      thoughts: catalog.thoughts,
      scenes: catalog.scenes,
    });
    expect(findBannedWords(serialized)).toEqual([]);
  });
});
