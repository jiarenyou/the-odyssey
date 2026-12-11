import { STAGE_DESIGN_HEIGHT, STAGE_DESIGN_WIDTH } from '../../config/constants';

export interface MotherMistVisualState {
  stage: 0 | 1 | 2 | 3 | 4;
  silhouetteOpacity: number;
  crackTier: 0 | 1 | 2 | 3;
  isShattered: boolean;
  rippleVisible: boolean;
  ashCount: number;
}

/**
 * 将亡母拥抱扑空次数（0..4）映射为确定的舞台雾影与裂纹参数（纯函数，便于单测验证）。
 */
export function getMotherMistVisualState(
  embraceCount: number,
): MotherMistVisualState {
  const clamped = Math.max(0, Math.min(4, Math.trunc(embraceCount || 0))) as
    | 0
    | 1
    | 2
    | 3
    | 4;

  switch (clamped) {
    case 0:
      return {
        stage: 0,
        silhouetteOpacity: 0.85,
        crackTier: 0,
        isShattered: false,
        rippleVisible: false,
        ashCount: 0,
      };
    case 1:
      return {
        stage: 1,
        silhouetteOpacity: 0.55,
        crackTier: 1,
        isShattered: false,
        rippleVisible: true,
        ashCount: 6,
      };
    case 2:
      return {
        stage: 2,
        silhouetteOpacity: 0.25,
        crackTier: 2,
        isShattered: false,
        rippleVisible: true,
        ashCount: 14,
      };
    case 3:
      return {
        stage: 3,
        silhouetteOpacity: 0.12,
        crackTier: 3,
        isShattered: false,
        rippleVisible: true,
        ashCount: 20,
      };
    case 4:
    default:
      return {
        stage: 4,
        silhouetteOpacity: 0,
        crackTier: 3,
        isShattered: true,
        rippleVisible: false,
        ashCount: 28,
      };
  }
}

interface AshSpec {
  cx: number;
  cy: number;
  r: number;
  dx: number;
  dy: number;
  delayMs: number;
}

// 确定性冷灰微粒坐标（环绕画面中央偏左母亲剪影区，无随机闪烁）
const ASH_MOTES: readonly AshSpec[] = [
  { cx: 740, cy: 360, r: 3.2, dx: -52, dy: -38, delayMs: 0 },
  { cx: 790, cy: 410, r: 2.4, dx: 44, dy: -26, delayMs: 120 },
  { cx: 710, cy: 465, r: 3.6, dx: -68, dy: 14, delayMs: 60 },
  { cx: 830, cy: 495, r: 2.8, dx: 64, dy: 20, delayMs: 180 },
  { cx: 765, cy: 540, r: 3.0, dx: -34, dy: 42, delayMs: 240 },
  { cx: 810, cy: 330, r: 2.2, dx: 38, dy: -56, delayMs: 90 },
  { cx: 685, cy: 520, r: 2.6, dx: -76, dy: 28, delayMs: 160 },
  { cx: 850, cy: 430, r: 3.1, dx: 74, dy: -16, delayMs: 220 },
  { cx: 735, cy: 610, r: 2.5, dx: -48, dy: 52, delayMs: 300 },
  { cx: 795, cy: 645, r: 3.3, dx: 54, dy: 44, delayMs: 80 },
  { cx: 695, cy: 390, r: 2.1, dx: -62, dy: -46, delayMs: 140 },
  { cx: 865, cy: 560, r: 2.7, dx: 82, dy: 34, delayMs: 260 },
  { cx: 755, cy: 450, r: 2.9, dx: -22, dy: -62, delayMs: 40 },
  { cx: 775, cy: 580, r: 2.3, dx: 26, dy: 58, delayMs: 200 },
  { cx: 660, cy: 475, r: 3.4, dx: -92, dy: 8, delayMs: 110 },
  { cx: 890, cy: 485, r: 2.6, dx: 96, dy: -12, delayMs: 170 },
  { cx: 720, cy: 315, r: 2.2, dx: -42, dy: -74, delayMs: 230 },
  { cx: 825, cy: 375, r: 2.8, dx: 58, dy: -44, delayMs: 50 },
  { cx: 705, cy: 665, r: 3.1, dx: -56, dy: 68, delayMs: 290 },
  { cx: 845, cy: 635, r: 2.4, dx: 68, dy: 56, delayMs: 150 },
  { cx: 750, cy: 495, r: 3.8, dx: -84, dy: -24, delayMs: 30 },
  { cx: 785, cy: 470, r: 3.5, dx: 88, dy: -32, delayMs: 70 },
  { cx: 730, cy: 555, r: 2.9, dx: -72, dy: 64, delayMs: 130 },
  { cx: 815, cy: 525, r: 3.2, dx: 76, dy: 48, delayMs: 190 },
  { cx: 675, cy: 430, r: 2.5, dx: -106, dy: -18, delayMs: 210 },
  { cx: 875, cy: 410, r: 2.7, dx: 108, dy: -28, delayMs: 250 },
  { cx: 760, cy: 385, r: 2.4, dx: -18, dy: -88, delayMs: 100 },
  { cx: 770, cy: 690, r: 3.0, dx: 24, dy: 82, delayMs: 280 },
];

interface MotherMistOverlayProps {
  embraceCount: number;
  calmMode: boolean;
}

/**
 * 第 3 章《亡母冷雾岸》专属舞台层：
 * 随 0 -> 1 -> 2 -> 3 -> 4 次扑空拥抱呈现幽冥银雾、冰裂纹与最终碎裂成苍白冷灰的演出。
 * 位于油画/微粒与热点层之间，全程 pointer-events: none，绝不遮挡点击。
 */
export function MotherMistOverlay({
  embraceCount,
  calmMode,
}: MotherMistOverlayProps) {
  const visual = getMotherMistVisualState(embraceCount);
  const visibleAsh = ASH_MOTES.slice(0, visual.ashCount);

  return (
    <svg
      className={`mother-mist-overlay mother-mist-overlay--stage-${visual.stage}${
        calmMode ? ' mother-mist-overlay--calm' : ''
      }`}
      viewBox={`0 0 ${STAGE_DESIGN_WIDTH} ${STAGE_DESIGN_HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      data-mother-embrace={visual.stage}
    >
      <defs>
        <radialGradient id="motherMistAuraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(218, 226, 238, 0.34)" />
          <stop offset="46%" stopColor="rgba(182, 194, 214, 0.16)" />
          <stop offset="100%" stopColor="rgba(140, 156, 176, 0)" />
        </radialGradient>

        <radialGradient id="motherEmptyVoidGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(196, 208, 224, 0.18)" />
          <stop offset="55%" stopColor="rgba(116, 132, 150, 0.08)" />
          <stop offset="100%" stopColor="rgba(18, 24, 32, 0)" />
        </radialGradient>

        <filter id="motherMistBlur" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      {/* 1. 柔和银白冥雾微光环绕（随扑空次数淡化至 0.85 -> 0.55 -> 0.25 -> 0.12 -> 0） */}
      <g
        className="mother-mist-aura-group"
        style={{ opacity: visual.silhouetteOpacity }}
      >
        <ellipse
          cx="770"
          cy="505"
          rx="235"
          ry="315"
          fill="url(#motherMistAuraGrad)"
          filter="url(#motherMistBlur)"
        />
        <ellipse
          cx="770"
          cy="485"
          rx="145"
          ry="245"
          fill="none"
          stroke="rgba(214, 222, 236, 0.26)"
          strokeWidth="2.5"
          strokeDasharray="16 14"
        />
        <path
          d="M 770 250 C 718 258, 696 312, 704 374 C 670 434, 662 558, 682 710 L 856 710 C 878 560, 868 432, 834 374 C 844 312, 822 258, 770 250 Z"
          fill="rgba(210, 220, 234, 0.09)"
          stroke="rgba(226, 234, 246, 0.3)"
          strokeWidth="2"
        />
      </g>

      {/* 2. 扑空涟漪（第 1~3 次拥抱触发银雾扩散涟漪） */}
      {visual.rippleVisible && (
        <g
          key={`ripple-${visual.stage}`}
          className="mother-mist-ripple-group"
        >
          <circle
            cx="770"
            cy="490"
            r={120 + visual.stage * 35}
            fill="none"
            stroke="rgba(214, 226, 240, 0.34)"
            strokeWidth="2"
          />
          <circle
            cx="770"
            cy="490"
            r={190 + visual.stage * 45}
            fill="none"
            stroke="rgba(182, 198, 218, 0.2)"
            strokeWidth="1.5"
            strokeDasharray="12 10"
          />
        </g>
      )}

      {/* 3. 冰裂纹网络（第 1 次出现主裂纹，第 2 次蛛网化，第 3 次濒临瓦解） */}
      {!visual.isShattered && visual.crackTier >= 1 && (
        <g className="mother-mist-cracks" fill="none" strokeLinecap="round">
          {/* 第 1 道冰裂纹 */}
          <path
            d="M 760 288 L 742 362 L 778 436 L 748 525 L 782 615 L 764 692"
            stroke="rgba(232, 242, 255, 0.72)"
            strokeWidth="2.6"
          />
          <path
            d="M 742 362 L 696 408 M 778 436 L 832 470"
            stroke="rgba(214, 228, 246, 0.55)"
            strokeWidth="1.8"
          />

          {/* 第 2 层蛛网细裂纹 */}
          {visual.crackTier >= 2 && (
            <>
              <path
                d="M 702 330 L 748 395 L 712 482 L 748 525 L 692 590"
                stroke="rgba(224, 236, 250, 0.62)"
                strokeWidth="2"
              />
              <path
                d="M 838 352 L 792 418 L 844 512 L 782 615 L 836 668"
                stroke="rgba(216, 230, 246, 0.58)"
                strokeWidth="1.9"
              />
              <path
                d="M 712 482 L 778 436 M 748 525 L 844 512 M 696 408 L 748 395"
                stroke="rgba(202, 218, 236, 0.44)"
                strokeWidth="1.4"
              />
            </>
          )}

          {/* 第 3 层濒碎宽裂纹 */}
          {visual.crackTier >= 3 && (
            <>
              <path
                d="M 672 456 L 732 456 L 792 418 L 872 426"
                stroke="rgba(240, 247, 255, 0.74)"
                strokeWidth="2.2"
              />
              <path
                d="M 684 562 L 758 552 L 856 588"
                stroke="rgba(232, 242, 255, 0.68)"
                strokeWidth="2.1"
              />
              <path
                d="M 730 274 L 770 336 L 818 294"
                stroke="rgba(224, 236, 250, 0.55)"
                strokeWidth="1.7"
              />
            </>
          )}
        </g>
      )}

      {/* 4. 第 4 次抓取彻底碎裂：中央偏左留下空荡冷雾 */}
      {visual.isShattered && (
        <g className="mother-mist-empty-void">
          <ellipse
            cx="770"
            cy="500"
            rx="275"
            ry="240"
            fill="url(#motherEmptyVoidGrad)"
            filter="url(#motherMistBlur)"
          />
          <ellipse
            cx="770"
            cy="505"
            rx="165"
            ry="120"
            fill="none"
            stroke="rgba(186, 200, 218, 0.16)"
            strokeWidth="1.5"
            strokeDasharray="6 14"
          />
        </g>
      )}

      {/* 5. 飘散苍白冷灰微粒（第 1~3 次逐渐增多，第 4 次四散崩解） */}
      {visibleAsh.length > 0 && (
        <g className={visual.isShattered ? 'mother-mist-ash-burst' : 'mother-mist-ash-drift'}>
          {visibleAsh.map((mote, index) => (
            <circle
              key={`${visual.stage}-${index}`}
              cx={mote.cx}
              cy={mote.cy}
              r={visual.isShattered ? mote.r * 1.25 : mote.r}
              fill={
                visual.isShattered
                  ? 'rgba(226, 234, 244, 0.78)'
                  : 'rgba(206, 216, 230, 0.52)'
              }
              style={{
                ['--ash-dx' as string]: `${mote.dx}px`,
                ['--ash-dy' as string]: `${mote.dy}px`,
                animationDelay: `${mote.delayMs}ms`,
              }}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
