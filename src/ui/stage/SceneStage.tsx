import { useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import { traumaShake, type ShakeOffset } from '../../feel/traumaShake';
import { eventBus } from '../../kernel/eventBus';
import type { CameraFocus, HotspotDef, RunState, SceneDef } from '../../kernel/types';
import {
  getSceneFallbackGradient,
  resolveAssetUrl,
} from '../data/uiContentCatalog';
import { computeStageCameraMetrics } from './cameraMath';
import { HotspotOverlay } from './HotspotOverlay';
import { ParticleLayer } from './ParticleLayer';

interface SceneStageProps {
  scene: SceneDef;
  run: RunState;
  tabHighlight: boolean;
  hoveredHotspotId: string | null;
  keyboardFocusId: string | null;
  calmMode: boolean;
  onSelectHotspot: (hotspot: HotspotDef) => void;
  onHoverHotspot: (hotspotId: string | null) => void;
  onBackgroundClick: () => void;
}

export function SceneStage({
  scene,
  run,
  tabHighlight,
  hoveredHotspotId,
  keyboardFocusId,
  calmMode,
  onSelectHotspot,
  onHoverHotspot,
  onBackgroundClick,
}: SceneStageProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 720 });
  const [imgFailed, setImgFailed] = useState(false);
  const [shake, setShake] = useState<ShakeOffset>({
    x: 0,
    y: 0,
    rotationDeg: 0,
    trauma: 0,
  });
  const [eventCamera, setEventCamera] = useState<CameraFocus | null>(null);

  const imageUrl = useMemo(() => resolveAssetUrl(scene.image), [scene.image]);

  useEffect(() => {
    setImgFailed(false);
    setEventCamera(null);
  }, [imageUrl, scene.id]);

  useEffect(() => {
    if (run.activeHotspotId === null) {
      setEventCamera(null);
    }
  }, [run.activeHotspotId, run.camera.x, run.camera.y, run.camera.zoom]);

  // 监测舞台容器真实尺寸，保障 16:9 画布与 1920x1080 SVG 0px 漂移
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ width: rect.width, height: rect.height });
      }
    };
    update();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 订阅创伤震屏（受 Calm Mode 开关控制）
  useEffect(() => {
    traumaShake.setCalmMode(calmMode);
    return traumaShake.subscribe(setShake);
  }, [calmMode]);

  // 监听内核广播的 camera:focus 事件
  useEffect(() => {
    return eventBus.on('camera:focus', (payload) => {
      if (payload.sceneId === scene.id) {
        setEventCamera(payload.camera);
      }
    });
  }, [scene.id]);

  // 决定当前有效镜头：优先使用内核更新的 run.camera；若处于 T1.0 占位 Store 且存在 activeHotspotId 则自动推镜至热点
  const effectiveCamera = useMemo<CameraFocus>(() => {
    const isDefaultStoreCam =
      Math.abs(run.camera.zoom - 1) < 0.001 &&
      Math.abs(run.camera.x - 0.5) < 0.001 &&
      Math.abs(run.camera.y - 0.5) < 0.001;

    if (!isDefaultStoreCam) {
      return run.camera;
    }
    if (eventCamera) {
      return eventCamera;
    }
    if (run.activeHotspotId) {
      const hs = scene.hotspots.find((h) => h.id === run.activeHotspotId);
      if (hs) {
        return hs.focusCamera;
      }
    }
    return scene.defaultCamera;
  }, [run.camera, run.activeHotspotId, eventCamera, scene]);

  const metrics = useMemo(
    () =>
      computeStageCameraMetrics(
        effectiveCamera,
        viewportSize.width,
        viewportSize.height,
      ),
    [effectiveCamera, viewportSize.width, viewportSize.height],
  );

  const shakeScale = shake.trauma > 0 ? 1.02 : 1;
  const shakeTransform =
    shake.trauma > 0
      ? `translate3d(${shake.x.toFixed(2)}px, ${shake.y.toFixed(2)}px, 0) rotate(${shake.rotationDeg.toFixed(3)}deg) scale(${shakeScale})`
      : 'translate3d(0, 0, 0)';

  const cameraTransform = `translate3d(${metrics.translateX.toFixed(2)}px, ${metrics.translateY.toFixed(2)}px, 0) scale(${metrics.zoom.toFixed(4)})`;

  const handleHotspotClick = (hs: HotspotDef) => {
    audioEngine.playSfx('hotspot_click', 0.9);
    onSelectHotspot(hs);
  };

  return (
    <div
      ref={viewportRef}
      className="scene-stage-viewport"
      onClick={onBackgroundClick}
    >
      <div
        className="scene-stage-shake-layer"
        style={{ transform: shakeTransform }}
      >
        <div
          className="scene-stage-camera-layer"
          style={{
            width: `${metrics.canvasWidth}px`,
            height: `${metrics.canvasHeight}px`,
            transform: cameraTransform,
          }}
        >
          {!imgFailed && imageUrl ? (
            <img
              src={imageUrl}
              alt={`${scene.title} — 厚涂表现主义油画场景`}
              className="scene-stage-painting"
              draggable={false}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className="scene-stage-fallback-art"
              style={{ background: getSceneFallbackGradient(scene.id) }}
            >
              <div className="scene-stage-fallback-badge">
                {scene.chapterLabel ?? `CHAPTER ${scene.chapter}`}
              </div>
              <div className="scene-stage-fallback-title">{scene.title}</div>
              {scene.subtitle && (
                <div className="scene-stage-fallback-sub">{scene.subtitle}</div>
              )}
            </div>
          )}

          <ParticleLayer preset={scene.particlePreset} calmMode={calmMode} />

          <HotspotOverlay
            hotspots={scene.hotspots}
            run={run}
            tabHighlight={tabHighlight}
            hoveredHotspotId={hoveredHotspotId}
            keyboardFocusId={keyboardFocusId}
            onSelectHotspot={handleHotspotClick}
            onHoverHotspot={onHoverHotspot}
          />
        </div>
      </div>

      <div
        className={`disco-stage-vignette${run.activeHotspotId ? ' disco-stage-vignette--focused' : ''}`}
      />
    </div>
  );
}
