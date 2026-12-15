import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import {
  DIE_PIP_POSITIONS,
  getDiceOutcomePresentation,
  runDiceRollAnimation,
  type DiceAnimationFrame,
} from '../../feel/diceAnimator';
import { traumaShake } from '../../feel/traumaShake';
import { eventBus } from '../../kernel/eventBus';
import type { DiceRollResult, DieFace } from '../../kernel/types';
import { uiContentCatalog } from '../data/uiContentCatalog';

interface DiceRollBannerProps {
  activeDiceRoll: DiceRollResult | null;
  calmMode: boolean;
  onDismiss: () => void;
}

function DieCube({
  face,
  isRed,
  rolling,
  shatterSide,
}: {
  face: DieFace;
  isRed: boolean;
  rolling: boolean;
  shatterSide: 'left' | 'right' | null;
}) {
  const pips = DIE_PIP_POSITIONS[face];
  let cls = 'die-cube';
  if (isRed) cls += ' die-cube--red';
  if (rolling) cls += ' die-cube--rolling';
  if (shatterSide === 'left') cls += ' die-cube--shattered-left';
  if (shatterSide === 'right') cls += ' die-cube--shattered-right';

  return (
    <div className={cls} aria-label={`骰面 ${face}`}>
      {Array.from({ length: 9 }, (_, cell) => (
        <span
          key={cell}
          className={pips.includes(cell) ? 'die-pip' : undefined}
        />
      ))}
    </div>
  );
}

export function DiceRollBanner({
  activeDiceRoll,
  calmMode,
  onDismiss,
}: DiceRollBannerProps) {
  const [busRoll, setBusRoll] = useState<{
    result: DiceRollResult;
    checkTitle: string;
  } | null>(null);
  const hadActiveRollRef = useRef(false);

  useEffect(() => {
    return eventBus.on('dice:rolled', (payload) => {
      setBusRoll(payload);
    });
  }, []);

  // 如果外部 Store 主动关闭了 activeDiceRoll（如按 Esc / 点击收起），立即同步清理本地事件缓存
  useEffect(() => {
    if (activeDiceRoll) {
      hadActiveRollRef.current = true;
      return undefined;
    }
    if (hadActiveRollRef.current) {
      hadActiveRollRef.current = false;
      setBusRoll(null);
      return undefined;
    }
    if (busRoll) {
      const timer = window.setTimeout(() => setBusRoll(null), 4500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [activeDiceRoll, busRoll]);

  const result = activeDiceRoll ?? busRoll?.result ?? null;
  const checkTitle =
    busRoll?.result.checkId === result?.checkId
      ? busRoll?.checkTitle
      : result
        ? uiContentCatalog.checks[result.checkId]?.title ?? '命运检定'
        : '';

  const [frame, setFrame] = useState<DiceAnimationFrame | null>(null);

  useEffect(() => {
    if (!result) {
      setFrame(null);
      return;
    }

    const cancel = runDiceRollAnimation(
      result,
      calmMode,
      (nextFrame) => {
        setFrame(nextFrame);
        if (nextFrame.revealVerdict) {
          if (result.outcome === 'crit_fail' || result.outcome === 'shattered') {
            traumaShake.addIntensity('heavy');
          } else if (result.outcome === 'crit_success') {
            traumaShake.addIntensity('light');
          }
        }
      },
      (sfxId) => {
        audioEngine.playSfx(sfxId, 0.95);
      },
    );

    return cancel;
  }, [result, calmMode]);

  if (!result || !frame) {
    return null;
  }

  const skillDef = uiContentCatalog.skills[result.skill];
  const presentation = getDiceOutcomePresentation(result.outcome);
  const modSum = result.modifiers.reduce((s, m) => s + m.delta, 0);
  const isShattered = frame.phase === 'shattered';
  const cardOutcomeClass = frame.revealVerdict
    ? ` dice-banner-card--${result.outcome}`
    : '';

  const handleDismiss = () => {
    setBusRoll(null);
    onDismiss();
  };

  return (
    <div
      className="dice-banner-backdrop"
      role="status"
      aria-live="assertive"
      aria-label="2d6 双骰检定演出"
      onClick={() => {
        if (frame.revealVerdict) {
          handleDismiss();
        }
      }}
    >
      <div
        className={`dice-banner-card${cardOutcomeClass}`}
        onClick={(e) => {
          if (frame.revealVerdict) {
            handleDismiss();
          } else {
            e.stopPropagation();
          }
        }}
      >
        <div className="dice-banner-top">
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: skillDef?.color ?? 'var(--bronze-bright)',
              }}
            >
              {result.kind === 'red' ? '红色命运检定' : '白色技能检定'} ·{' '}
              {skillDef?.name ?? result.skill}
            </div>
            <div className="dice-banner-title">{checkTitle}</div>
          </div>
          <button
            type="button"
            className="dice-banner-close"
            onClick={(e) => {
              e.stopPropagation();
              handleDismiss();
            }}
          >
            {frame.revealVerdict ? '继续 (Esc)' : '收起'}
          </button>
        </div>

        <div className="dice-cubes-stage">
          <DieCube
            face={frame.die1}
            isRed={result.kind === 'red'}
            rolling={frame.phase === 'rolling'}
            shatterSide={isShattered ? 'left' : null}
          />
          <DieCube
            face={frame.die2}
            isRed={result.kind === 'red'}
            rolling={frame.phase === 'rolling'}
            shatterSide={isShattered ? 'right' : null}
          />
        </div>

        {frame.revealMath && (
          <div className="dice-math-line">
            <span>
              ({result.die1} + {result.die2})
            </span>
            <span>
              {result.skillLevel >= 0
                ? `+ 技能 ${result.skillLevel}`
                : `- 技能 ${Math.abs(result.skillLevel)}`}
            </span>
            {modSum !== 0 && (
              <span>
                {modSum > 0 ? `+ 修正 ${modSum}` : `- 修正 ${Math.abs(modSum)}`}
              </span>
            )}
            <span>=</span>
            <span className="dice-math-total">{result.total}</span>
            <span style={{ color: 'var(--ink-read)' }}>vs DC {result.dc}</span>
          </div>
        )}

        {frame.revealVerdict && (
          <div className="dice-verdict-box">
            <div
              className="dice-verdict-label"
              style={{ color: presentation.color }}
            >
              {presentation.label}
            </div>
            <div className="dice-verdict-sub">{presentation.subtitle}</div>
          </div>
        )}
      </div>
    </div>
  );
}
