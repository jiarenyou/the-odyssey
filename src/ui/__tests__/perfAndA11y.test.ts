import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_CAMERA,
  M1_SCENE_IDS,
  M2_SCENE_IDS,
  M3_SCENE_IDS,
  PORTRAIT_IMAGE_PATHS,
  SCENE_IMAGE_PATHS,
} from '../../config/constants';
import {
  runDiceRollAnimation,
  type DiceAnimationFrame,
} from '../../feel/diceAnimator';
import { traumaShake, type ShakeOffset } from '../../feel/traumaShake';
import type { DiceRollResult, ParticlePreset } from '../../kernel/types';
import {
  getPrefetchedUrlCount,
  getScenePrefetchUrls,
  getTitlePrefetchUrls,
  hasPrefetchedUrl,
  preloadImageUrls,
  resetPreloaderCache,
  SCENE_PREFETCH_MAP,
} from '../data/assetPreloader';
import { getNextCircularIndex } from '../data/keyboardA11y';
import { resolveAssetUrl, uiContentCatalog } from '../data/uiContentCatalog';
import {
  computeSafeHotspotLabelLayouts,
  computeStageCameraMetrics,
  computeVisibleDesignBounds,
  type HotspotLabelInput,
} from '../stage/cameraMath';
import { shouldAnimateParticles } from '../stage/ParticleLayer';

const TARGET_STAGE_VIEWPORTS = [
  { name: '1280x720 (stage 920x720)', width: 920, height: 720 },
  { name: '1920x1080 (stage 1440x1080)', width: 1440, height: 1080 },
  { name: '2560x1080 ultrawide (stage 2080x1080)', width: 2080, height: 1080 },
] as const;

describe('computeVisibleDesignBounds & computeSafeHotspotLabelLayouts (3 resolutions)', () => {
  it('keeps 100% of clamped hotspot label boxes inside visible viewport and non-overlapping across all 3 resolutions and all scenes', () => {
    const allScenes = Object.values(uiContentCatalog.scenes).filter(
      (scene) => scene.hotspots.length > 0,
    );
    expect(allScenes.length).toBeGreaterThanOrEqual(10);

    for (const vp of TARGET_STAGE_VIEWPORTS) {
      const metrics = computeStageCameraMetrics(
        DEFAULT_CAMERA,
        vp.width,
        vp.height,
      );
      const bounds = computeVisibleDesignBounds(metrics, vp.width, vp.height);

      // Verify aspect-specific cropping behavior:
      // 1280x720 & 1920x1080 crop left/right (< 16:9); 2560x1080 crops top/bottom (> 16:9)
      if (vp.width / vp.height < 16 / 9) {
        expect(bounds.minX).toBeGreaterThan(200);
        expect(bounds.maxX).toBeLessThan(1720);
      } else {
        expect(bounds.minX).toBeLessThan(40);
        expect(bounds.maxX).toBeGreaterThan(1880);
        expect(bounds.minY).toBeGreaterThan(100);
        expect(bounds.maxY).toBeLessThan(950);
      }

      for (const scene of allScenes) {
        const inputs: HotspotLabelInput[] = scene.hotspots.map((hs) => {
          const estWidth = Math.max(184, Math.min(468, 76 + hs.label.length * 24));
          return {
            id: hs.id,
            anchorX: hs.labelAnchor.x,
            anchorY: hs.labelAnchor.y,
            width: estWidth,
            height: 44,
          };
        });

        const layouts = computeSafeHotspotLabelLayouts(inputs, bounds);
        const placedList = Object.values(layouts);
        expect(placedList).toHaveLength(inputs.length);

        for (const box of placedList) {
          expect(box.x - box.width / 2).toBeGreaterThanOrEqual(bounds.minX - 0.5);
          expect(box.x + box.width / 2).toBeLessThanOrEqual(bounds.maxX + 0.5);
          expect(box.y - box.height / 2).toBeGreaterThanOrEqual(bounds.minY - 0.5);
          expect(box.y + box.height / 2).toBeLessThanOrEqual(bounds.maxY + 0.5);
        }

        // Verify zero pairwise overlap
        for (let i = 0; i < placedList.length; i++) {
          for (let j = i + 1; j < placedList.length; j++) {
            const a = placedList[i];
            const b = placedList[j];
            const overlapX = Math.abs(a.x - b.x) < (a.width + b.width) / 2;
            const overlapY = Math.abs(a.y - b.y) < (a.height + b.height) / 2;
            expect(
              overlapX && overlapY,
              `Overlap between ${a.id} and ${b.id} in ${scene.id} at ${vp.name}`,
            ).toBe(false);
          }
        }
      }
    }
  });

  it('separates coincident corner labels while staying strictly inside bounds under 1280x720, 1920x1080, and 2560x1080', () => {
    const stacked: HotspotLabelInput[] = [
      { id: 'a', anchorX: 1920, anchorY: 1080, width: 320, height: 44 },
      { id: 'b', anchorX: 1900, anchorY: 1070, width: 320, height: 44 },
      { id: 'c', anchorX: 1880, anchorY: 1060, width: 320, height: 44 },
      { id: 'd', anchorX: 0, anchorY: 0, width: 300, height: 44 },
      { id: 'e', anchorX: 10, anchorY: 10, width: 300, height: 44 },
    ];

    for (const vp of TARGET_STAGE_VIEWPORTS) {
      const metrics = computeStageCameraMetrics(
        { x: 0.85, y: 0.5, zoom: 1.32 },
        vp.width,
        vp.height,
      );
      const bounds = computeVisibleDesignBounds(metrics, vp.width, vp.height);
      const layouts = computeSafeHotspotLabelLayouts(stacked, bounds);
      const list = Object.values(layouts);

      for (const box of list) {
        expect(box.x - box.width / 2).toBeGreaterThanOrEqual(bounds.minX - 0.5);
        expect(box.x + box.width / 2).toBeLessThanOrEqual(bounds.maxX + 0.5);
        expect(box.y - box.height / 2).toBeGreaterThanOrEqual(bounds.minY - 0.5);
        expect(box.y + box.height / 2).toBeLessThanOrEqual(bounds.maxY + 0.5);
      }

      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          const overlapX = Math.abs(a.x - b.x) < (a.width + b.width) / 2;
          const overlapY = Math.abs(a.y - b.y) < (a.height + b.height) / 2;
          expect(overlapX && overlapY).toBe(false);
        }
      }
    }
  });

  it('covers 2560x1080 fullscreen (Homecomer ending) with zero black bars', () => {
    const m = computeStageCameraMetrics(DEFAULT_CAMERA, 2560, 1080);
    expect(m.canvasWidth).toBe(2560);
    expect(m.canvasHeight).toBeCloseTo(1440, 2);
    expect(m.canvasWidth / m.canvasHeight).toBeCloseTo(16 / 9, 5);
  });
});

describe('assetPreloader (chapter-scoped lazy prefetch & Set deduplication)', () => {
  beforeEach(() => {
    resetPreloaderCache();
  });

  it('prefetches only the selected starting scene + matching protagonist portrait on TitleScreen', () => {
    const prologueUrls = getTitlePrefetchUrls(M1_SCENE_IDS.TROJAN_HORSE);
    expect(prologueUrls).toEqual([
      resolveAssetUrl(SCENE_IMAGE_PATHS.scene_00_trojan_horse),
      resolveAssetUrl(PORTRAIT_IMAGE_PATHS.odysseus),
    ]);

    const ithacaUrls = getTitlePrefetchUrls(M3_SCENE_IDS.ITHACA_GATE);
    expect(ithacaUrls).toEqual([
      resolveAssetUrl(SCENE_IMAGE_PATHS.scene_09_ithaca_gate),
      resolveAssetUrl(PORTRAIT_IMAGE_PATHS.odysseus_beggar),
    ]);
  });

  it('only prefetches at most 1 adjacent next scene and current scene portraits (never all 12 scenes)', () => {
    for (const [sceneId, spec] of Object.entries(SCENE_PREFETCH_MAP)) {
      expect(spec.nextScenes.length).toBeLessThanOrEqual(1);
      const urls = getScenePrefetchUrls(sceneId);
      const sceneImageCount = urls.filter((u) => u.includes('/scenes/')).length;
      expect(sceneImageCount).toBeLessThanOrEqual(1);
    }

    const ch0Urls = getScenePrefetchUrls(M1_SCENE_IDS.TROJAN_HORSE);
    expect(ch0Urls).toContain(
      resolveAssetUrl(SCENE_IMAGE_PATHS.scene_01_cyclops_cave),
    );
    expect(ch0Urls).not.toContain(
      resolveAssetUrl(SCENE_IMAGE_PATHS.scene_03_circe_courtyard),
    );

    const ch2Urls = getScenePrefetchUrls(M2_SCENE_IDS.CIRCE_COURTYARD);
    expect(ch2Urls).toContain(
      resolveAssetUrl(SCENE_IMAGE_PATHS.scene_04_circe_banquet),
    );
  });

  it('deduplicates repeated URLs across calls and normalizes leading slashes', () => {
    const loader = vi.fn();
    const first = preloadImageUrls(
      [
        'images/scenes/scene_00_trojan_horse.webp',
        '/images/scenes/scene_00_trojan_horse.webp',
        './images/portraits/npc_philon.webp',
        '',
      ],
      loader,
    );
    expect(first).toHaveLength(2);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(getPrefetchedUrlCount()).toBe(2);
    expect(hasPrefetchedUrl('images/scenes/scene_00_trojan_horse.webp')).toBe(
      true,
    );

    const second = preloadImageUrls(
      [
        './images/scenes/scene_00_trojan_horse.webp',
        'images/portraits/npc_castor.webp',
      ],
      loader,
    );
    expect(second).toEqual(['./images/portraits/npc_castor.webp']);
    expect(loader).toHaveBeenCalledTimes(3);
    expect(getPrefetchedUrlCount()).toBe(3);
  });
});

describe('Calm Mode & Keyboard A11y helpers', () => {
  it('zeroes trauma immediately and ignores shake triggers when Calm Mode is active', () => {
    const received: ShakeOffset[] = [];
    traumaShake.setCalmMode(true);
    const unsub = traumaShake.subscribe((offset) => received.push(offset));

    traumaShake.addIntensity('heavy');
    traumaShake.addIntensity('medium');

    expect(received.length).toBeGreaterThanOrEqual(2);
    for (const offset of received) {
      expect(offset).toEqual({ x: 0, y: 0, rotationDeg: 0, trauma: 0 });
    }

    unsub();
    traumaShake.setCalmMode(false);
  });

  it('disables particle animation loops for all presets under Calm Mode', () => {
    const presets: ParticlePreset[] = [
      'none',
      'embers_smoke',
      'torch_sparks',
      'sea_spray',
      'cold_mist',
      'dust_motes',
    ];
    for (const preset of presets) {
      expect(shouldAnimateParticles(preset, true)).toBe(false);
      expect(shouldAnimateParticles(preset, false)).toBe(preset !== 'none');
    }
  });

  it('reveals dice results immediately without flicker in Calm Mode (including Ch.4 shattered)', () => {
    const shatteredRoll: DiceRollResult = {
      checkId: 'chk_ch4_strait_legendary',
      kind: 'white',
      skill: 'logic',
      die1: 6,
      die2: 6,
      skillLevel: 5,
      modifiers: [],
      total: 17,
      dc: 16,
      outcome: 'shattered',
    };

    const frames: DiceAnimationFrame[] = [];
    const sounds: string[] = [];
    const cancel = runDiceRollAnimation(
      shatteredRoll,
      true,
      (frame) => frames.push(frame),
      (sfx) => sounds.push(sfx),
    );
    cancel();

    expect(frames).toHaveLength(1);
    expect(frames[0]).toEqual({
      phase: 'shattered',
      die1: 6,
      die2: 6,
      revealMath: false,
      revealVerdict: true,
    });
    expect(sounds).toEqual(['dice_shatter']);
  });

  it('cycles keyboard indices cleanly in both directions and handles empty lists', () => {
    expect(getNextCircularIndex(-1, 0, 1)).toBe(-1);
    expect(getNextCircularIndex(-1, 4, 1)).toBe(0);
    expect(getNextCircularIndex(-1, 4, -1)).toBe(3);
    expect(getNextCircularIndex(0, 4, -1)).toBe(3);
    expect(getNextCircularIndex(3, 4, 1)).toBe(0);
    expect(getNextCircularIndex(1, 4, 1)).toBe(2);
  });
});
