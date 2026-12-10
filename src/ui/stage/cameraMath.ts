import { STAGE_DESIGN_HEIGHT, STAGE_DESIGN_WIDTH } from '../../config/constants';
import type { CameraFocus } from '../../kernel/types';

export interface StageCanvasMetrics {
  canvasWidth: number;
  canvasHeight: number;
  translateX: number;
  translateY: number;
  zoom: number;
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
