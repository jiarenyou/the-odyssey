import {
  M1_PORTRAIT_IDS,
  M1_SCENE_IDS,
  M2_PORTRAIT_IDS,
  M2_SCENE_IDS,
  M3_PORTRAIT_IDS,
  M3_SCENE_IDS,
  PORTRAIT_IMAGE_PATHS,
  SCENE_IMAGE_PATHS,
  type KnownPortraitId,
  type KnownSceneId,
} from '../../config/constants';
import { resolveAssetUrl } from './uiContentCatalog';

export interface ScenePrefetchSpec {
  nextScenes: readonly KnownSceneId[];
  portraits: readonly KnownPortraitId[];
}

/**
 * 按章增量预热映射：
 * - 进入任意场景后，仅在浏览器空闲时静默预取下一张相邻子场景图与本场景发言 NPC 肖像；
 * - 绝不跨章一次性拉取全书 12 张油画与全部 47 项资产，保障首屏网络传输严格 < 4MB。
 */
export const SCENE_PREFETCH_MAP: Readonly<
  Record<KnownSceneId, ScenePrefetchSpec>
> = {
  [M1_SCENE_IDS.TROJAN_HORSE]: {
    nextScenes: [M1_SCENE_IDS.CYCLOPS_CAVE],
    portraits: [
      M1_PORTRAIT_IDS.PHILON,
      M1_PORTRAIT_IDS.CASTOR,
      M1_PORTRAIT_IDS.ELPENOR,
    ],
  },
  [M1_SCENE_IDS.CYCLOPS_CAVE]: {
    nextScenes: [M1_SCENE_IDS.CLIFF_DECK],
    portraits: [
      M1_PORTRAIT_IDS.POLYPHEMUS,
      M1_PORTRAIT_IDS.PHILON,
      M1_PORTRAIT_IDS.CASTOR,
    ],
  },
  [M1_SCENE_IDS.CLIFF_DECK]: {
    nextScenes: [M2_SCENE_IDS.CIRCE_COURTYARD],
    portraits: [
      M1_PORTRAIT_IDS.PHILON,
      M1_PORTRAIT_IDS.CASTOR,
      M1_PORTRAIT_IDS.ELPENOR,
    ],
  },
  [M2_SCENE_IDS.CIRCE_COURTYARD]: {
    nextScenes: [M2_SCENE_IDS.CIRCE_BANQUET],
    portraits: [
      M2_PORTRAIT_IDS.CIRCE,
      M1_PORTRAIT_IDS.PHILON,
      M1_PORTRAIT_IDS.ELPENOR,
    ],
  },
  [M2_SCENE_IDS.CIRCE_BANQUET]: {
    nextScenes: [M2_SCENE_IDS.UNDERWORLD_PIT],
    portraits: [M2_PORTRAIT_IDS.CIRCE, M1_PORTRAIT_IDS.PHILON],
  },
  [M2_SCENE_IDS.UNDERWORLD_PIT]: {
    nextScenes: [M2_SCENE_IDS.MOTHER_MIST],
    portraits: [
      M2_PORTRAIT_IDS.TIRESIAS,
      M2_PORTRAIT_IDS.ACHILLES,
      M2_PORTRAIT_IDS.AGAMEMNON,
      M1_PORTRAIT_IDS.ELPENOR,
    ],
  },
  [M2_SCENE_IDS.MOTHER_MIST]: {
    nextScenes: [M3_SCENE_IDS.SIREN_MAST],
    portraits: [M2_PORTRAIT_IDS.ANTIKLEIA],
  },
  [M3_SCENE_IDS.SIREN_MAST]: {
    nextScenes: [M3_SCENE_IDS.STRAIT_SCYLLA],
    portraits: [
      M3_PORTRAIT_IDS.SIRENS,
      M1_PORTRAIT_IDS.PHILON,
      M1_PORTRAIT_IDS.CASTOR,
    ],
  },
  [M3_SCENE_IDS.STRAIT_SCYLLA]: {
    nextScenes: [M3_SCENE_IDS.ITHACA_GATE],
    portraits: [
      M1_PORTRAIT_IDS.PHILON,
      M1_PORTRAIT_IDS.CASTOR,
      M3_PORTRAIT_IDS.ODYSSEUS_BEGGAR,
    ],
  },
  [M3_SCENE_IDS.ITHACA_GATE]: {
    nextScenes: [M3_SCENE_IDS.ITHACA_HALL],
    portraits: [M3_PORTRAIT_IDS.ARGOS, M3_PORTRAIT_IDS.ODYSSEUS_BEGGAR],
  },
  [M3_SCENE_IDS.ITHACA_HALL]: {
    nextScenes: [M3_SCENE_IDS.OLIVE_BED_DAWN],
    portraits: [
      M3_PORTRAIT_IDS.ANTINOUS,
      M3_PORTRAIT_IDS.PENELOPE,
      M3_PORTRAIT_IDS.ODYSSEUS_BEGGAR,
    ],
  },
  [M3_SCENE_IDS.OLIVE_BED_DAWN]: {
    nextScenes: [],
    portraits: [M3_PORTRAIT_IDS.PENELOPE],
  },
};

const prefetchedUrls = new Set<string>();

function normalizeUniqueUrls(paths: readonly string[]): string[] {
  const unique = new Set<string>();
  for (const raw of paths) {
    const normalized = resolveAssetUrl(raw);
    if (normalized) {
      unique.add(normalized);
    }
  }
  return Array.from(unique);
}

/**
 * 标题屏空闲预取列表：仅预取当前所选起始章节的首张油画与对应形态主角肖像。
 */
export function getTitlePrefetchUrls(selectedStartSceneId: string): string[] {
  const scenePath =
    selectedStartSceneId in SCENE_IMAGE_PATHS
      ? SCENE_IMAGE_PATHS[selectedStartSceneId as KnownSceneId]
      : SCENE_IMAGE_PATHS[M1_SCENE_IDS.TROJAN_HORSE];

  const isBeggarStart =
    selectedStartSceneId === M3_SCENE_IDS.ITHACA_GATE ||
    selectedStartSceneId === M3_SCENE_IDS.ITHACA_HALL;
  const protagonistPath = isBeggarStart
    ? PORTRAIT_IMAGE_PATHS[M3_PORTRAIT_IDS.ODYSSEUS_BEGGAR]
    : PORTRAIT_IMAGE_PATHS[M1_PORTRAIT_IDS.ODYSSEUS];

  return normalizeUniqueUrls([scenePath, protagonistPath]);
}

/**
 * 实机舞台空闲预取列表：仅预取相邻下一子场景油画与本场景发言 NPC 肖像。
 */
export function getScenePrefetchUrls(sceneId: string): string[] {
  if (!(sceneId in SCENE_PREFETCH_MAP)) {
    return [];
  }
  const spec = SCENE_PREFETCH_MAP[sceneId as KnownSceneId];
  const rawPaths: string[] = [];

  for (const nextId of spec.nextScenes) {
    const path = SCENE_IMAGE_PATHS[nextId];
    if (path) {
      rawPaths.push(path);
    }
  }

  for (const portraitId of spec.portraits) {
    const path = PORTRAIT_IMAGE_PATHS[portraitId];
    if (path) {
      rawPaths.push(path);
    }
  }

  return normalizeUniqueUrls(rawPaths);
}

function defaultImageLoader(url: string): void {
  if (typeof Image === 'undefined') {
    return;
  }
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
}

/**
 * 去重预加载图片 URL（同一 URL 在会话内仅创建一次 Image()，避免重复请求与内存浪费）。
 */
export function preloadImageUrls(
  urls: readonly string[],
  loader: (url: string) => void = defaultImageLoader,
): string[] {
  const queued: string[] = [];
  for (const raw of urls) {
    const url = resolveAssetUrl(raw);
    if (!url || prefetchedUrls.has(url)) {
      continue;
    }
    prefetchedUrls.add(url);
    loader(url);
    queued.push(url);
  }
  return queued;
}

export interface IdlePreloadOptions {
  timeoutMs?: number;
  delayMs?: number;
  loader?: (url: string) => void;
}

/**
 * 在浏览器空闲时段静默执行图片预热，返回清理函数（100% 兼容 React 18 StrictMode）。
 */
export function scheduleIdlePreload(
  urls: readonly string[],
  options?: IdlePreloadOptions,
): () => void {
  if (urls.length === 0 || typeof window === 'undefined') {
    return () => {};
  }

  let cancelled = false;
  const run = () => {
    if (cancelled) return;
    preloadImageUrls(urls, options?.loader);
  };

  type IdleCallbackWindow = Window & {
    requestIdleCallback?: (
      cb: () => void,
      opts?: { timeout?: number },
    ) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  const win = window as IdleCallbackWindow;

  if (typeof win.requestIdleCallback === 'function') {
    const idleId = win.requestIdleCallback(run, {
      timeout: options?.timeoutMs ?? 1800,
    });
    return () => {
      cancelled = true;
      if (typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }

  const timerId = window.setTimeout(run, options?.delayMs ?? 320);
  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
  };
}

export function hasPrefetchedUrl(url: string): boolean {
  const normalized = resolveAssetUrl(url);
  return normalized ? prefetchedUrls.has(normalized) : false;
}

export function getPrefetchedUrlCount(): number {
  return prefetchedUrls.size;
}

export function resetPreloaderCache(): void {
  prefetchedUrls.clear();
}
