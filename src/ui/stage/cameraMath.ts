import { STAGE_DESIGN_HEIGHT, STAGE_DESIGN_WIDTH } from '../../config/constants';
import type { CameraFocus } from '../../kernel/types';

export interface StageCanvasMetrics {
  canvasWidth: number;
  canvasHeight: number;
  translateX: number;
  translateY: number;
  zoom: number;
}

export interface ViewportSafeInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface VisibleDesignBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface HotspotLabelInput {
  id: string;
  anchorX: number;
  anchorY: number;
  width: number;
  height: number;
}

export interface HotspotLabelLayout {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const TARGET_ASPECT = STAGE_DESIGN_WIDTH / STAGE_DESIGN_HEIGHT; // 16 / 9

/**
 * 计算严格 16:9 覆盖视口的画布尺寸与边界安全钳制的 GPU 推镜偏移：
 * - 油画底图与 1920x1080 SVG 共用同一个 canvasWidth × canvasHeight 矩形 -> 0px 漂移；
 * - 平移偏移严格钳制在 ±(canvasDim * zoom - viewportDim) / 2 内 -> 永不露出画布外黑边。
 */
export function computeStageCameraMetrics(
  camera: CameraFocus,
  viewportWidth: number,
  viewportHeight: number,
): StageCanvasMetrics {
  const safeVw = Math.max(1, viewportWidth);
  const safeVh = Math.max(1, viewportHeight);
  const safeZoom = Math.max(1, Math.min(1.6, camera.zoom || 1));
  const safeX = Math.max(0, Math.min(1, Number.isFinite(camera.x) ? camera.x : 0.5));
  const safeY = Math.max(0, Math.min(1, Number.isFinite(camera.y) ? camera.y : 0.5));

  const viewportAspect = safeVw / safeVh;
  let canvasWidth: number;
  let canvasHeight: number;

  if (viewportAspect >= TARGET_ASPECT) {
    canvasWidth = safeVw;
    canvasHeight = safeVw / TARGET_ASPECT;
  } else {
    canvasHeight = safeVh;
    canvasWidth = safeVh * TARGET_ASPECT;
  }

  const maxOffsetX = Math.max(0, (canvasWidth * safeZoom - safeVw) / 2);
  const maxOffsetY = Math.max(0, (canvasHeight * safeZoom - safeVh) / 2);

  const desiredTx = -(safeX - 0.5) * canvasWidth * safeZoom;
  const desiredTy = -(safeY - 0.5) * canvasHeight * safeZoom;

  const translateX = Math.max(-maxOffsetX, Math.min(maxOffsetX, desiredTx));
  const translateY = Math.max(-maxOffsetY, Math.min(maxOffsetY, desiredTy));

  return {
    canvasWidth,
    canvasHeight,
    translateX,
    translateY,
    zoom: safeZoom,
  };
}

/**
 * 百分比形式的安全钳制计算（±(zoom - 1) * 50%），供纯 CSS 回退或测试验证。
 */
export function computeClampedCameraPercent(camera: CameraFocus): {
  txPercent: number;
  tyPercent: number;
  zoom: number;
} {
  const zoom = Math.max(1, Math.min(1.6, camera.zoom || 1));
  const x = Math.max(0, Math.min(1, Number.isFinite(camera.x) ? camera.x : 0.5));
  const y = Math.max(0, Math.min(1, Number.isFinite(camera.y) ? camera.y : 0.5));
  const limit = (zoom - 1) * 50;
  const rawTx = (0.5 - x) * zoom * 100;
  const rawTy = (0.5 - y) * zoom * 100;
  return {
    txPercent: Math.max(-limit, Math.min(limit, rawTx)),
    tyPercent: Math.max(-limit, Math.min(limit, rawTy)),
    zoom,
  };
}

/**
 * 精确计算当前视口在 1920×1080 SVG 设计坐标系中的真实可见安全矩形：
 * - 1280×720 / 1920×1080 下舞台宽高比 < 16:9，自动收束左右安全边界，杜绝边缘标签被左右裁切；
 * - 2560×1080 超宽屏下舞台宽高比 > 16:9，自动收束上下安全边界并避开左上任务志与左下 HUD/动作栏。
 */
export function computeVisibleDesignBounds(
  metrics: StageCanvasMetrics,
  viewportWidth: number,
  viewportHeight: number,
  insets?: ViewportSafeInsets,
): VisibleDesignBounds {
  const safeVw = Math.max(1, viewportWidth);
  const safeVh = Math.max(1, viewportHeight);
  const safeZoom = Math.max(1, metrics.zoom || 1);
  const scaledW = Math.max(1, metrics.canvasWidth * safeZoom);
  const scaledH = Math.max(1, metrics.canvasHeight * safeZoom);

  const leftPx = insets?.left ?? 14;
  const rightPx = insets?.right ?? 14;
  const topPx = insets?.top ?? Math.min(92, Math.max(64, safeVh * 0.11));
  const bottomPx = insets?.bottom ?? Math.min(134, Math.max(88, safeVh * 0.14));

  const safeLeftPx = Math.min(leftPx, safeVw * 0.35);
  const safeRightPx = Math.max(safeLeftPx + 1, safeVw - Math.min(rightPx, safeVw * 0.35));
  const safeTopPx = Math.min(topPx, safeVh * 0.35);
  const safeBottomPx = Math.max(safeTopPx + 1, safeVh - Math.min(bottomPx, safeVh * 0.35));

  const pxToDesignX = (px: number) =>
    (0.5 + (px - safeVw / 2 - metrics.translateX) / scaledW) * STAGE_DESIGN_WIDTH;
  const pyToDesignY = (py: number) =>
    (0.5 + (py - safeVh / 2 - metrics.translateY) / scaledH) * STAGE_DESIGN_HEIGHT;

  let minX = Math.max(0, Math.min(STAGE_DESIGN_WIDTH, pxToDesignX(safeLeftPx)));
  let maxX = Math.max(0, Math.min(STAGE_DESIGN_WIDTH, pxToDesignX(safeRightPx)));
  let minY = Math.max(0, Math.min(STAGE_DESIGN_HEIGHT, pyToDesignY(safeTopPx)));
  let maxY = Math.max(0, Math.min(STAGE_DESIGN_HEIGHT, pyToDesignY(safeBottomPx)));

  if (minX > maxX) {
    const mid = (minX + maxX) / 2;
    minX = mid;
    maxX = mid;
  }
  if (minY > maxY) {
    const mid = (minY + maxY) / 2;
    minY = mid;
    maxY = mid;
  }

  return { minX, maxX, minY, maxY };
}

function clampLabelCenter(
  value: number,
  size: number,
  minBound: number,
  maxBound: number,
): number {
  const half = size / 2;
  const lo = minBound + half;
  const hi = maxBound - half;
  if (lo > hi) {
    return (minBound + maxBound) / 2;
  }
  return Math.max(lo, Math.min(hi, value));
}

/**
 * 将可见热点浮动标签的中心坐标安全钳制到可见设计边界内，
 * 并对同屏相交的标签包围盒执行轻量级垂直防重叠避让。
 */
export function computeSafeHotspotLabelLayouts(
  items: readonly HotspotLabelInput[],
  bounds: VisibleDesignBounds,
  gap: { padX?: number; padY?: number } = {},
): Record<string, HotspotLabelLayout> {
  const padX = gap.padX ?? 8;
  const padY = gap.padY ?? 8;

  const placed: HotspotLabelLayout[] = items.map((item) => ({
    id: item.id,
    width: item.width,
    height: item.height,
    x: clampLabelCenter(item.anchorX, item.width, bounds.minX, bounds.maxX),
    y: clampLabelCenter(item.anchorY, item.height, bounds.minY, bounds.maxY),
  }));

  // 确定性排序，避免同帧抖动
  placed.sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));

  for (let pass = 0; pass < 14; pass++) {
    let moved = false;
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        const minSepX = (a.width + b.width) / 2 + padX;
        const minSepY = (a.height + b.height) / 2 + padY;

        if (Math.abs(a.x - b.x) < minSepX && Math.abs(a.y - b.y) < minSepY) {
          const overlapY = minSepY - Math.abs(b.y - a.y);
          const dir = b.y >= a.y ? 1 : -1;
          const halfPush = overlapY / 2 + 0.5;

          const prevAy = a.y;
          const prevBy = b.y;

          // 先尝试向两端均衡推开
          let nextAy = clampLabelCenter(
            a.y - dir * halfPush,
            a.height,
            bounds.minY,
            bounds.maxY,
          );
          let nextBy = clampLabelCenter(
            b.y + dir * halfPush,
            b.height,
            bounds.minY,
            bounds.maxY,
          );

          // 若一侧触底/触顶导致未彻底分开，将剩余位移转移给另一侧
          const remaining = minSepY - Math.abs(nextBy - nextAy);
          if (remaining > 0.01) {
            const pushedB = clampLabelCenter(
              nextBy + dir * (remaining + 0.5),
              b.height,
              bounds.minY,
              bounds.maxY,
            );
            const stillLeft = minSepY - Math.abs(pushedB - nextAy);
            if (stillLeft > 0.01) {
              nextAy = clampLabelCenter(
                nextAy - dir * (stillLeft + 0.5),
                a.height,
                bounds.minY,
                bounds.maxY,
              );
            }
            nextBy = pushedB;
          }

          a.y = nextAy;
          b.y = nextBy;
          if (Math.abs(a.y - prevAy) > 0.01 || Math.abs(b.y - prevBy) > 0.01) {
            moved = true;
          }
        }
      }
    }
    if (!moved) {
      break;
    }
  }

  const map: Record<string, HotspotLabelLayout> = {};
  for (const item of placed) {
    map[item.id] = item;
  }
  return map;
}
