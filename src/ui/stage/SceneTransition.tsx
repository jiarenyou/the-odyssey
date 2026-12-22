import { useCallback, useEffect, useState } from 'react';
import type { PresentationState, SceneDef } from '../../kernel/types';

interface SceneTransitionProps {
  scene: SceneDef;
  isTransitioning: boolean;
  banner: PresentationState['transitionBanner'];
  calmMode: boolean;
}

/**
 * 电影级暗场油墨叠化与章节标题铭文卡。
 * - 使用 dismissedKey 状态而非 useRef 提前返回，100% 免疫 React 18 <StrictMode> 双重挂载清理陷阱；
 * - 支持用户点击遮罩或按 Space/Enter/Escape 立即跳过，隐藏态严格保持 opacity: 0 与 pointer-events: none。
 */
export function SceneTransition({
  scene,
  isTransitioning,
  banner,
  calmMode,
}: SceneTransitionProps) {
  const bannerKey = banner
    ? `${scene.id}:${banner.chapterLabel}:${banner.sceneTitle}`
    : scene.id;

  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const shouldShowLocal = !calmMode && dismissedKey !== bannerKey;
  const visible = isTransitioning || shouldShowLocal;

  const dismissNow = useCallback(() => {
    setDismissedKey(bannerKey);
  }, [bannerKey]);

  useEffect(() => {
    if (!shouldShowLocal) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setDismissedKey(bannerKey);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [bannerKey, shouldShowLocal]);

  // 遮罩可见期间允许任意推进键立即跳过，绝不阻塞交互
  useEffect(() => {
    if (!shouldShowLocal || isTransitioning) {
      return undefined;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' ||
        e.key === 'Enter' ||
        e.key === 'Escape' ||
        e.key === 'Tab'
      ) {
        e.preventDefault();
        e.stopPropagation();
        setDismissedKey(bannerKey);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [bannerKey, shouldShowLocal, isTransitioning]);

  const chapterText =
    banner?.chapterLabel ?? scene.chapterLabel ?? `第 ${scene.chapter} 章`;
  const titleText = banner?.sceneTitle ?? scene.title;
  const canClickSkip = visible && !isTransitioning;

  return (
    <div
      className={`scene-transition-overlay${visible ? ' scene-transition-overlay--visible' : ''}`}
      style={{
        pointerEvents: canClickSkip ? 'auto' : 'none',
        cursor: canClickSkip ? 'pointer' : 'default',
      }}
      aria-hidden={!visible}
      onClick={canClickSkip ? dismissNow : undefined}
    >
      <div className="scene-transition-chapter">{chapterText}</div>
      <div className="scene-transition-title">{titleText}</div>
      <div className="scene-transition-rule" />
    </div>
  );
}
