import { useEffect, useRef, useState } from 'react';
import type { PresentationState, SceneDef } from '../../kernel/types';

interface SceneTransitionProps {
  scene: SceneDef;
  isTransitioning: boolean;
  banner: PresentationState['transitionBanner'];
  calmMode: boolean;
}

/**
 * 电影级暗场油墨叠化与章节标题铭文卡。
 * 在 sceneId 变化、ephemeral.isSceneTransitioning 或 presentation.transitionBanner 激活时触发。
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
  const prevKeyRef = useRef<string | null>(null);
  const [localVisible, setLocalVisible] = useState(false);

  useEffect(() => {
    if (prevKeyRef.current === bannerKey) {
      return undefined;
    }
    const isInitial = prevKeyRef.current === null;
    prevKeyRef.current = bannerKey;
    if (calmMode) {
      setLocalVisible(false);
      return undefined;
    }
    setLocalVisible(true);
    const timer = window.setTimeout(() => {
      setLocalVisible(false);
    }, isInitial ? 750 : 950);
    return () => window.clearTimeout(timer);
  }, [bannerKey, calmMode]);

  const visible = isTransitioning || localVisible;
  const chapterText =
    banner?.chapterLabel ?? scene.chapterLabel ?? `第 ${scene.chapter} 章`;
  const titleText = banner?.sceneTitle ?? scene.title;

  return (
    <div
      className={`scene-transition-overlay${visible ? ' scene-transition-overlay--visible' : ''}`}
      aria-hidden={!visible}
    >
      <div className="scene-transition-chapter">{chapterText}</div>
      <div className="scene-transition-title">{titleText}</div>
      <div className="scene-transition-rule" />
    </div>
  );
}
