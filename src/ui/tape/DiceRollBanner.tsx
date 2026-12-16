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
  isDrawerOpen?: boolean;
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

  if (shatterSide) {
    return (
      <div
        className={`die-shatter-assembly die-shatter-assembly--${shatterSide}`}
        aria-label={`骰面 ${face}（半空碎裂）`}
      >
        <div className={`${cls} die-cube--half-upper`}>
          {Array.from({ length: 9 }, (_, cell) => (
            <span
              key={cell}
              className={pips.includes(cell) ? 'die-pip' : undefined}
            />
          ))}
        </div>
        <div className={`${cls} die-cube--half-lower`} aria-hidden="true">
          {Array.from({ length: 9 }, (_, cell) => (
            <span
              key={cell}
              className={pips.includes(cell) ? 'die-pip' : undefined}
            />
          ))}
        </div>
        <svg
          className="die-shatter-crack-svg"
          viewBox="0 0 64 64"
          aria-hidden="true"
        >
          <path
            d="M4 30 L22 24 L31 36 L44 26 L60 34"
            fill="none"
            stroke="#d8e6f2"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M31 36 L26 52 M36 31 L46 14"
            fill="none"
            stroke="rgba(182, 206, 224, 0.78)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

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
  isDrawerOpen = false,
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
        if (nextFrame.revealVerdict && !calmMode) {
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

  // 骰果揭晓后支持 Space / Enter 快速收起，避免阻塞纯键盘推进流程
  useEffect(() => {
    if (!result || !frame?.revealVerdict || isDrawerOpen) {
      return undefined;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        setBusRoll(null);
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [result, frame?.revealVerdict, isDrawerOpen, onDismiss]);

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
  const calmCardClass = calmMode ? ' dice-banner-card--calm' : '';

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
        className={`dice-banner-card${cardOutcomeClass}${calmCardClass}`}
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
            {frame.revealVerdict ? '继续 (Space / Esc)' : '收起'}
          </button>
        </div>

        <div className={`dice-cubes-stage${isShattered ? ' dice-cubes-stage--shattered' : ''}`}>
          <DieCube
            face={frame.die1}
            isRed={result.kind === 'red'}
            rolling={!calmMode && frame.phase === 'rolling'}
            shatterSide={isShattered ? 'left' : null}
          />
          <DieCube
            face={frame.die2}
            isRed={result.kind === 'red'}
            rolling={!calmMode && frame.phase === 'rolling'}
            shatterSide={isShattered ? 'right' : null}
          />
          {isShattered && !calmMode && (
            <svg
              className="dice-shatter-shards"
              viewBox="0 0 240 100"
              aria-hidden="true"
            >
              <line x1="88" y1="48" x2="26" y2="16" />
              <line x1="94" y1="54" x2="36" y2="86" />
              <line x1="120" y1="46" x2="112" y2="8" />
              <line x1="124" y1="56" x2="132" y2="94" />
              <line x1="152" y1="48" x2="214" y2="18" />
              <line x1="146" y1="56" x2="206" y2="84" />
            </svg>
          )}
        </div>

        {frame.revealMath && (
          <>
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

            {result.modifiers.length > 0 && (
              <div className="dice-modifiers-breakdown" aria-label="本次检定修正明细">
                {result.modifiers.map((mod) => (
                  <span
                    key={mod.id}
                    className={`dice-mod-chip${
                      mod.source === 'thought' ? ' dice-mod-chip--thought' : ''
                    }${mod.delta < 0 ? ' dice-mod-chip--neg' : ''}`}
                  >
                    <span>{mod.label}</span>
                    <strong>{mod.delta >= 0 ? `+${mod.delta}` : mod.delta}</strong>
                  </span>
                ))}
              </div>
            )}
          </>
        )}

        {frame.revealVerdict && (
          <div className="dice-verdict-box">
            {result.outcome === 'shattered' ? (
              <>
                <div className="dice-verdict-shattered-headline">
                  「此处无解。你不是神。」
                </div>
                <div className="dice-verdict-sub">
                  {result.die1 === 6 && result.die2 === 6
                    ? '纵使掷出神佑双六（6 + 6），骰骨仍在半空迸裂成碎石。'
                    : `双骰落定于 ${result.die1} + ${result.die2}，却在半空同时裂成碎石。`}
                </div>
              </>
            ) : (
              <>
                <div
                  className="dice-verdict-label"
                  style={{ color: presentation.color }}
                >
                  {presentation.label}
                </div>
                <div className="dice-verdict-sub">{presentation.subtitle}</div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
