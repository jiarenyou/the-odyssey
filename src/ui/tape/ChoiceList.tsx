import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import { DIFFICULTY_TIERS } from '../../config/constants';
import type { ChoiceCheckPreview, ChoiceOptionView } from '../../kernel/types';
import { useGameStore } from '../../state/store';
import { uiContentCatalog } from '../data/uiContentCatalog';

interface ChoiceListProps {
  choices: ChoiceOptionView[];
  disabled?: boolean;
  keyboardSelectedIndex?: number;
  onSelectChoice: (choiceIndex: number) => void;
}

function DiceGlyph({ cracked }: { cracked: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="1.5"
        y="1.5"
        width="15"
        height="15"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="5.5" cy="5.5" r="1.2" fill="currentColor" />
      <circle cx="9" cy="9" r="1.2" fill="currentColor" />
      <circle cx="12.5" cy="12.5" r="1.2" fill="currentColor" />
      {cracked && (
        <path
          d="M12.5 2L9.5 7L11.5 10L6 16"
          stroke="#ff967d"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function ChoiceList({
  choices,
  disabled = false,
  keyboardSelectedIndex = -1,
  onSelectChoice,
}: ChoiceListProps) {
  const [hoveredCheck, setHoveredCheck] = useState<ChoiceCheckPreview | null>(
    null,
  );
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // 键盘 ↑/↓ 切换选项时，清理鼠标悬停覆盖态并滚动当前高亮选项入视口
  useEffect(() => {
    setHoveredCheck(null);
    if (keyboardSelectedIndex >= 0) {
      const btn = buttonRefs.current[keyboardSelectedIndex];
      if (btn && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [keyboardSelectedIndex, choices]);

  if (choices.length === 0) {
    return null;
  }

  const keyboardCheck =
    keyboardSelectedIndex >= 0
      ? choices[keyboardSelectedIndex]?.check ?? null
      : null;
  const activeTooltipCheck = hoveredCheck ?? keyboardCheck;

  return (
    <>
      <div className="choice-list" role="listbox" aria-label="可选行动与对话分支">
        {choices.map((choice, idx) => {
          const check = choice.check;
          const isLocked = Boolean(choice.disabled || check?.isLocked);
          const isKeyboardSelected = idx === keyboardSelectedIndex;
          const hotkey = idx < 9 ? idx + 1 : null;

          let btnClass = 'choice-btn';
          if (choice.wasChosen) btnClass += ' choice-btn--chosen';
          if (isKeyboardSelected) btnClass += ' choice-btn--keyboard-focus';
          if (check) {
            if (check.kind === 'red') {
              btnClass += ' choice-btn--red';
            } else {
              btnClass += ' choice-btn--white';
              if (check.isLocked) {
                btnClass += ' choice-btn--white-locked';
              } else if (check.isUnlockedRetry) {
                btnClass += ' choice-btn--white-retry';
              }
            }
          }

          const tierLabel = check
            ? DIFFICULTY_TIERS[check.tier]?.label ?? check.tier
            : '';

          return (
            <button
              key={`${choice.index}-${idx}`}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="option"
              aria-selected={isKeyboardSelected}
              className={btnClass}
              disabled={disabled || isLocked}
              onMouseEnter={() => setHoveredCheck(check ?? null)}
              onMouseLeave={() => setHoveredCheck(null)}
              onFocus={() => setHoveredCheck(check ?? null)}
              onBlur={() => setHoveredCheck(null)}
              onClick={() => {
                setHoveredCheck(null);
                audioEngine.playSfx(check ? 'dice_roll' : 'page_turn', 0.85);
                onSelectChoice(choice.index);
              }}
            >
              <span className="choice-num">{hotkey ?? '·'}</span>
              <span className="choice-content">
                {check && (
                  <span className="choice-check-meta">
                    <DiceGlyph cracked={check.kind === 'red'} />
                    <span>
                      [{check.skillName} - {tierLabel}]
                    </span>
                    <span
                      className={`choice-chance-pill choice-chance-pill--${check.kind}`}
                    >
                      {check.chancePercent}%
                    </span>
                    {check.kind === 'red' && <span>· 不可重骰</span>}
                    {check.kind === 'white' && check.isUnlockedRetry && !check.isLocked && (
                      <span className="choice-retry-pill">已解锁重掷</span>
                    )}
                    {check.isLocked && <span>🔒 已锁定</span>}
                  </span>
                )}

                <span>{choice.text}</span>

                {(choice.disabledReason || check?.lockReason) && isLocked && (
                  <span className="choice-lock-note">
                    {check?.lockReason ??
                      choice.disabledReason ??
                      '需调查新线索、更换器物或升级该技能以解锁重骰'}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {activeTooltipCheck && <CheckModifierTooltip check={activeTooltipCheck} />}
    </>
  );
}

function CheckModifierTooltip({ check }: { check: ChoiceCheckPreview }) {
  const circeStayStage = useGameStore(
    (s) => s.run.presentation.circeStayStage ?? 0,
  );
  const sealedAttribute = useGameStore(
    (s) => s.run.presentation.sealedAttribute ?? null,
  );
  const skillDef = uiContentCatalog.skills[check.skill];
  const tierMeta = DIFFICULTY_TIERS[check.tier];
  const modSum = check.modifiers.reduce((s, m) => s + m.delta, 0);
  const attr = skillDef?.attribute ?? check.attribute;
  const hasCirceDebuff = circeStayStage > 0 && attr !== 'soma';
  const hasSealedDebuff = sealedAttribute !== null && attr === sealedAttribute;
  const statusDebuffSum =
    (hasCirceDebuff ? circeStayStage : 0) + (hasSealedDebuff ? 2 : 0);
  const preDebuffSkillLevel = check.effectiveSkillLevel + statusDebuffSum;
  const skillFormulaTerm =
    check.effectiveSkillLevel >= 0
      ? ` + ${check.effectiveSkillLevel}`
      : ` - ${Math.abs(check.effectiveSkillLevel)}`;

  return (
    <aside
      className="check-modifier-tooltip"
      role="tooltip"
      aria-label="2d6 检定修正明细"
    >
      <div className="check-tooltip-header">
        <div>
          <div
            className="check-tooltip-skill"
            style={{ color: skillDef?.color ?? 'var(--bronze-bright)' }}
          >
            {check.kind === 'red' ? '红色检定 · 不可重骰' : '白色检定 · 可探索解锁'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
            {check.skillName} · {tierMeta?.label ?? check.tier}（DC {check.dc}）
          </div>
        </div>
        <div className="check-tooltip-chance">{check.chancePercent}%</div>
      </div>

      <div className="check-tooltip-rows">
        <div className="check-tooltip-row">
          <span>
            {statusDebuffSum > 0
              ? `技能等级（${check.skillName} · 含器物与思维）`
              : `技能有效等级（${check.skillName}）`}
          </span>
          <span
            className={
              preDebuffSkillLevel >= 0
                ? 'check-tooltip-delta--pos'
                : 'check-tooltip-delta--neg'
            }
          >
            {preDebuffSkillLevel >= 0
              ? `+${preDebuffSkillLevel}`
              : preDebuffSkillLevel}
          </span>
        </div>

        {hasCirceDebuff && (
          <div className="check-tooltip-row">
            <span>喀耳刻温水留宿（阶段 {circeStayStage} · 非凡躯减级）</span>
            <span className="check-tooltip-delta--neg">-{circeStayStage}</span>
          </div>
        )}

        {hasSealedDebuff && (
          <div className="check-tooltip-row">
            <span>桅杆立誓封口（当前属性受限）</span>
            <span className="check-tooltip-delta--neg">-2</span>
          </div>
        )}

        {check.modifiers.length === 0 ? (
          statusDebuffSum === 0 && (
            <div className="check-tooltip-row" style={{ color: 'var(--ink-muted)' }}>
              <span>暂无现场线索或状态修正</span>
              <span>+0</span>
            </div>
          )
        ) : (
          check.modifiers.map((mod) => (
            <div key={mod.id} className="check-tooltip-row">
              <span>{mod.label}</span>
              <span
                className={
                  mod.delta >= 0
                    ? 'check-tooltip-delta--pos'
                    : 'check-tooltip-delta--neg'
                }
              >
                {mod.delta >= 0 ? `+${mod.delta}` : mod.delta}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="check-tooltip-footer">
        <span>
          公式：2d6{skillFormulaTerm}
          {modSum === 0 ? '' : modSum > 0 ? ` + ${modSum}` : ` - ${Math.abs(modSum)}`} ≥{' '}
          {check.dc}
        </span>
        <span>双6必胜 / 双1必败</span>
      </div>
    </aside>
  );
}
