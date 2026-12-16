import { useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import {
  ATTRIBUTES,
  VITAL_DANGER_DURATION_MS,
  XP_PER_SKILL_POINT,
} from '../../config/constants';
import type {
  RunState,
  VitalDangerState,
  VitalKind,
} from '../../kernel/types';
import {
  computeSkillBreakdown,
  isBeggarProtagonistRun,
  resolveProtagonistPortraitUrl,
  uiContentCatalog,
} from '../data/uiContentCatalog';

interface ProtagonistHudProps {
  run: RunState;
  vitalDanger: VitalDangerState | null;
  onOpenCharacter: () => void;
  onUseEmergencySupply: (kind: VitalKind) => boolean;
  onResolveVitalCollapse: (kind: VitalKind) => void;
}

export function ProtagonistHud({
  run,
  vitalDanger,
  onOpenCharacter,
  onUseEmergencySupply,
  onResolveVitalCollapse,
}: ProtagonistHudProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [remainingMs, setRemainingMs] = useState(VITAL_DANGER_DURATION_MS);
  const resolvedKeyRef = useRef<string | null>(null);

  const isBeggar = isBeggarProtagonistRun(run);
  const portraitUrl = useMemo(
    () => resolveProtagonistPortraitUrl(run),
    [run.sceneId, run.presentation.protagonistForm],
  );

  useEffect(() => {
    setPortraitFailed(false);
  }, [portraitUrl]);

  const endurance = computeSkillBreakdown(run, 'endurance');
  const empathy = computeSkillBreakdown(run, 'empathy');
  const maxHealth = Math.max(1, endurance.effective, run.health);
  const maxMorale = Math.max(1, empathy.effective, run.morale);

  const archetypeName = useMemo(() => {
    const found = uiContentCatalog.archetypes.find(
      (a) => a.id === run.archetypeId,
    );
    return found?.name ?? '无名船长';
  }, [run.archetypeId]);

  const xpIntoLevel = run.xp % XP_PER_SKILL_POINT;
  const xpPct = Math.round((xpIntoLevel / XP_PER_SKILL_POINT) * 100);

  // 3.5 秒濒危抢救倒计时驱动
  useEffect(() => {
    if (!vitalDanger) {
      resolvedKeyRef.current = null;
      setRemainingMs(VITAL_DANGER_DURATION_MS);
      return;
    }

    const dangerKey = `${vitalDanger.kind}-${vitalDanger.startedAt}`;
    const duration = vitalDanger.durationMs || VITAL_DANGER_DURATION_MS;
    const deadline = vitalDanger.startedAt + duration;

    let rafId = 0;
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      setRemainingMs(left);
      if (left <= 0) {
        if (resolvedKeyRef.current !== dangerKey) {
          resolvedKeyRef.current = dangerKey;
          onResolveVitalCollapse(vitalDanger.kind);
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [vitalDanger, onResolveVitalCollapse]);

  const shatterLevel = Math.max(0, Math.min(4, run.presentation.hudShatterLevel));
  const shatterClass =
    shatterLevel > 0 ? ` protagonist-hud--shatter-${shatterLevel}` : '';
  const sealedAttrDef = run.presentation.sealedAttribute
    ? ATTRIBUTES[run.presentation.sealedAttribute]
    : null;

  const dangerPct = vitalDanger
    ? Math.max(
        0,
        Math.min(
          100,
          (remainingMs / (vitalDanger.durationMs || VITAL_DANGER_DURATION_MS)) *
            100,
        ),
      )
    : 0;

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
      <section
        className={`protagonist-hud${shatterClass}${
          isBeggar ? ' protagonist-hud--beggar' : ''
        }`}
        data-hud-shatter={shatterLevel}
        data-protagonist-form={isBeggar ? 'beggar' : 'war'}
        aria-label="主角奥德修斯状态栏"
      >
        {shatterLevel >= 3 && (
          <svg
            className="hud-salt-cracks"
            viewBox="0 0 300 130"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 18 L48 34 L36 68 L74 96 M142 0 L132 36 L168 58 M298 22 L252 46 L272 88 L226 128"
              fill="none"
              stroke="rgba(182, 206, 224, 0.42)"
              strokeWidth="1.2"
            />
          </svg>
        )}
        <button
          type="button"
          className="protagonist-portrait-frame"
          style={{ padding: 0, textAlign: 'left' }}
          disabled={shatterLevel >= 2}
          onClick={() => {
            audioEngine.playSfx('ui_click', 0.8);
            onOpenCharacter();
          }}
          title={isBeggar ? '无名乞丐装束 · 打开角色技能面板 (C)' : '打开角色技能面板 (C)'}
        >
          {!portraitFailed && portraitUrl ? (
            <img
              src={portraitUrl}
              alt={isBeggar ? '奥德修斯（老乞丐变装）肖像' : '奥德修斯肖像'}
              decoding="async"
              className="protagonist-portrait-img"
              onError={() => setPortraitFailed(true)}
            />
          ) : (
            <div className="protagonist-portrait-fallback">
              <span>{isBeggar ? '丐' : '奥'}</span>
              <span>{isBeggar ? 'OUTIS' : 'ODYSSEUS'}</span>
            </div>
          )}
          {run.skillPoints > 0 && shatterLevel < 2 && (
            <span
              className="protagonist-sp-badge"
              title={`可用技能点：${run.skillPoints}`}
            >
              +{run.skillPoints}
            </span>
          )}
        </button>

        <div className="protagonist-stats-col">
          <div className="protagonist-name-row">
            <span className="protagonist-name">
              {isBeggar ? '无名乞丐' : '奥德修斯'}
            </span>
            <span className="protagonist-archetype-tag">
              {sealedAttrDef
                ? `封口：${sealedAttrDef.name} -2`
                : isBeggar
                  ? '伊塔卡归客'
                  : archetypeName}
            </span>
          </div>

          {/* 体格 Health */}
          <div className="vital-row">
            <div className="vital-header">
              <span className="vital-label" style={{ color: '#eb8f79' }}>
                体格 {run.health}/{maxHealth}
              </span>
              <span className="vital-supply-tag">
                药膏 ×{run.supplies.health}
              </span>
            </div>
            <div className="vital-pips" aria-label={`体格 ${run.health}/${maxHealth}`}>
              {Array.from({ length: maxHealth }, (_, i) => (
                <span
                  key={i}
                  className={`vital-pip${i < run.health ? ' vital-pip--health' : ''}`}
                />
              ))}
            </div>
          </div>

          {/* 定神 Morale */}
          <div className="vital-row">
            <div className="vital-header">
              <span className="vital-label" style={{ color: '#9ab7ea' }}>
                定神 {run.morale}/{maxMorale}
              </span>
              <span className="vital-supply-tag">
                苦草 ×{run.supplies.morale}
              </span>
            </div>
            <div className="vital-pips" aria-label={`定神 ${run.morale}/${maxMorale}`}>
              {Array.from({ length: maxMorale }, (_, i) => (
                <span
                  key={i}
                  className={`vital-pip${i < run.morale ? ' vital-pip--morale' : ''}`}
                />
              ))}
            </div>
          </div>

          {/* XP 细条 */}
          <div className="xp-bar-wrap">
            <div className="xp-bar-meta">
              <span>经验 {xpIntoLevel}/{XP_PER_SKILL_POINT}</span>
              {run.skillPoints > 0 ? (
                <span style={{ color: 'var(--bronze-bright)', fontWeight: 700 }}>
                  可升级 ({run.skillPoints})
                </span>
              ) : (
                <span>总计 {run.xp} XP</span>
              )}
            </div>
            <div className="xp-bar-track">
              <div className="xp-bar-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* 3.5 秒濒危抢救窗口 */}
      {vitalDanger && (
        <div
          className={`vital-rescue-panel${
            vitalDanger.kind === 'morale' ? ' vital-rescue-panel--morale' : ''
          }`}
          role="alertdialog"
          aria-live="assertive"
          aria-label={vitalDanger.kind === 'health' ? '体格濒危抢救' : '定神濒危抢救'}
        >
          <div className="vital-rescue-title">
            <span>
              {vitalDanger.kind === 'health'
                ? '⚠ 体格告急！即将昏厥'
                : '⚠ 心神濒溃！即将失守'}
            </span>
            <span className="vital-rescue-timer">
              {(remainingMs / 1000).toFixed(1)}s
            </span>
          </div>

          <div className="vital-rescue-progress">
            <div
              className="vital-rescue-progress-fill"
              style={{ width: `${dangerPct}%` }}
            />
          </div>

          <button
            type="button"
            className="vital-rescue-btn"
            disabled={!vitalDanger.canRescue || vitalDanger.availableSupplies <= 0}
            onClick={() => {
              const ok = onUseEmergencySupply(vitalDanger.kind);
              if (ok) {
                audioEngine.playSfx('vital_rescue', 1);
              }
            }}
          >
            {vitalDanger.canRescue && vitalDanger.availableSupplies > 0 ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <span>
                  {vitalDanger.kind === 'health'
                    ? `紧急涂抹橄榄油膏 (+1 体格 · 余 ${vitalDanger.availableSupplies})`
                    : `嚼碎黑根白花草 (+1 定神 · 余 ${vitalDanger.availableSupplies})`}
                </span>
                <span className="action-bar-kbd">H</span>
              </span>
            ) : (
              '已无应急补给，撑不住了……'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
