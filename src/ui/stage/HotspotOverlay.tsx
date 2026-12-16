import { useMemo } from 'react';
import { STAGE_DESIGN_HEIGHT, STAGE_DESIGN_WIDTH } from '../../config/constants';
import { getHotspotStatus } from '../../kernel/checkEngine';
import { getContentBundle } from '../../kernel/contentRegistry';
import type {
  HotspotDef,
  HotspotKind,
  HotspotStatus,
  RunState,
} from '../../kernel/types';
import {
  computeSafeHotspotLabelLayouts,
  type HotspotLabelInput,
  type VisibleDesignBounds,
} from './cameraMath';

interface HotspotOverlayProps {
  hotspots: HotspotDef[];
  run: RunState;
  tabHighlight: boolean;
  hoveredHotspotId: string | null;
  keyboardFocusId: string | null;
  visibleBounds?: VisibleDesignBounds;
  onSelectHotspot: (hotspot: HotspotDef) => void;
  onHoverHotspot: (hotspotId: string | null) => void;
}

const DEFAULT_VISIBLE_BOUNDS: VisibleDesignBounds = {
  minX: 24,
  maxX: STAGE_DESIGN_WIDTH - 24,
  minY: 24,
  maxY: STAGE_DESIGN_HEIGHT - 24,
};

const KIND_LABELS: Record<HotspotKind, string> = {
  talk: '对话',
  inspect: '调查',
  travel: '前往',
};

/**
 * 判断热点在当前周目中的视觉状态：
 * - white_check_open: 关联白色检定已重新解锁可重掷
 * - visited: 曾交互且无待重掷白骰
 * - unvisited: 未探索
 */
export function resolveHotspotStatus(
  hotspot: HotspotDef,
  run: RunState,
): HotspotStatus {
  const associated = hotspot.associatedCheckIds ?? [];
  if (associated.length > 0) {
    const hasUnlockedChoice = run.currentChoices.some(
      (c) =>
        c.check &&
        associated.includes(c.check.checkId) &&
        c.check.isUnlockedRetry,
    );
    const hasUnlockedFlag = associated.some((id) =>
      Boolean(run.storyFlags[`white_unlocked_${id}`]),
    );
    if (hasUnlockedChoice || hasUnlockedFlag) {
      return 'white_check_open';
    }
    if (getHotspotStatus(hotspot, run, getContentBundle()) === 'white_check_open') {
      return 'white_check_open';
    }
  }

  if (run.visitedHotspots.includes(hotspot.id)) {
    return 'visited';
  }
  return 'unvisited';
}

export function filterVisibleHotspots(
  hotspots: HotspotDef[],
  storyFlags: RunState['storyFlags'],
): HotspotDef[] {
  return hotspots.filter((hs) => {
    if (!hs.conditionVar) return true;
    const expr = hs.conditionVar.trim();
    if (!expr) return true;
    if (expr.startsWith('!')) {
      const flagName = expr.slice(1).trim();
      if (!flagName) return true;
      return !Boolean(storyFlags[flagName]);
    }
    return Boolean(storyFlags[expr]);
  });
}

export function HotspotOverlay({
  hotspots,
  run,
  tabHighlight,
  hoveredHotspotId,
  keyboardFocusId,
  visibleBounds = DEFAULT_VISIBLE_BOUNDS,
  onSelectHotspot,
  onHoverHotspot,
}: HotspotOverlayProps) {
  const visibleHotspots = filterVisibleHotspots(hotspots, run.storyFlags);

  const hotspotRenderMeta = useMemo(() => {
    const entries = visibleHotspots.map((hs) => {
      const status = resolveHotspotStatus(hs, run);
      const isHovered = hoveredHotspotId === hs.id;
      const isActive = run.activeHotspotId === hs.id;
      const isKeyboardFocused = keyboardFocusId === hs.id;
      const showLabel =
        tabHighlight || isHovered || isKeyboardFocused || isActive;

      const kindTag =
        status === 'white_check_open'
          ? '白骰可重掷'
          : status === 'visited'
            ? `${KIND_LABELS[hs.kind]}·已查`
            : KIND_LABELS[hs.kind];

      const kindBoxWidth = kindTag.length * 18 + 16;
      const labelOffsetX = 14 + kindBoxWidth + 8;
      const estWidth = Math.max(
        184,
        Math.min(468, labelOffsetX + hs.label.length * 24 + 22),
      );
      const boxHeight = 44;

      return {
        hs,
        status,
        isHovered,
        isActive,
        isKeyboardFocused,
        showLabel,
        kindTag,
        labelOffsetX,
        estWidth,
        boxHeight,
      };
    });

    const labelInputs: HotspotLabelInput[] = entries
      .filter((entry) => entry.showLabel)
      .map((entry) => ({
        id: entry.hs.id,
        anchorX: entry.hs.labelAnchor.x,
        anchorY: entry.hs.labelAnchor.y,
        width: entry.estWidth,
        height: entry.boxHeight,
      }));

    const labelLayouts = computeSafeHotspotLabelLayouts(
      labelInputs,
      visibleBounds,
    );

    return { entries, labelLayouts };
  }, [
    visibleHotspots,
    run,
    hoveredHotspotId,
    keyboardFocusId,
    tabHighlight,
    visibleBounds,
  ]);

  return (
    <svg
      className="hotspot-overlay-svg"
      viewBox={`0 0 ${STAGE_DESIGN_WIDTH} ${STAGE_DESIGN_HEIGHT}`}
      preserveAspectRatio="none"
      role="group"
      aria-label="场景交互热点"
    >
      {hotspotRenderMeta.entries.map((entry) => {
        const {
          hs,
          status,
          isHovered,
          isActive,
          isKeyboardFocused,
          showLabel,
          kindTag,
          labelOffsetX,
          estWidth,
          boxHeight,
        } = entry;

        let polyClass = 'hotspot-polygon';
        if (isActive) {
          polyClass += ' hotspot-polygon--active';
        } else if (isKeyboardFocused) {
          polyClass += ' hotspot-polygon--keyboard-focus';
        } else if (isHovered) {
          polyClass += ' hotspot-polygon--hovered';
        } else if (tabHighlight) {
          if (status === 'white_check_open') {
            polyClass += ' hotspot-polygon--tab-white-open';
          } else if (status === 'visited') {
            polyClass += ' hotspot-polygon--tab-visited';
          } else {
            polyClass += ' hotspot-polygon--tab-unvisited';
          }
        }

        const safeLayout = hotspotRenderMeta.labelLayouts[hs.id];
        const anchorX = safeLayout?.x ?? hs.labelAnchor.x;
        const anchorY = safeLayout?.y ?? hs.labelAnchor.y;

        let boxClass =
          status === 'white_check_open'
            ? 'hotspot-label-box hotspot-label-box--white-open'
            : status === 'visited' && !isHovered && !isActive && !isKeyboardFocused
              ? 'hotspot-label-box hotspot-label-box--visited'
              : 'hotspot-label-box';
        if (isKeyboardFocused) {
          boxClass += ' hotspot-label-box--keyboard';
        }

        const kindClass =
          status === 'white_check_open'
            ? 'hotspot-label-kind hotspot-label-kind--white-open'
            : status === 'visited' && !isHovered && !isActive && !isKeyboardFocused
              ? 'hotspot-label-kind hotspot-label-kind--visited'
              : 'hotspot-label-kind';

        const textClass =
          status === 'visited' && !isHovered && !isActive && !isKeyboardFocused
            ? 'hotspot-label-text hotspot-label-text--visited'
            : 'hotspot-label-text';

        return (
          <g key={hs.id}>
            <polygon
              points={hs.polygon}
              className={polyClass}
              role="button"
              tabIndex={-1}
              aria-label={`${KIND_LABELS[hs.kind]}：${hs.label}`}
              onMouseEnter={() => onHoverHotspot(hs.id)}
              onMouseLeave={() => onHoverHotspot(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(hs);
              }}
            />

            {showLabel && (
              <g
                className="hotspot-label-group"
                transform={`translate(${anchorX - estWidth / 2}, ${anchorY - boxHeight / 2})`}
                onMouseEnter={() => onHoverHotspot(hs.id)}
                onMouseLeave={() => onHoverHotspot(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(hs);
                }}
              >
                <rect
                  x={0}
                  y={0}
                  width={estWidth}
                  height={boxHeight}
                  className={boxClass}
                />
                <text x={14} y={28} className={kindClass}>
                  [{kindTag}]
                </text>
                <text
                  x={labelOffsetX}
                  y={29}
                  className={textClass}
                >
                  {hs.label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
