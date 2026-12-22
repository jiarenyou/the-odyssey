import { useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import {
  ATTRIBUTE_IDS,
  MAX_SKILL_RANK,
  XP_PER_SKILL_POINT,
} from '../../config/constants';
import type { RunState, SkillId } from '../../kernel/types';
import { useDialogFocusTrap } from '../data/keyboardA11y';
import {
  computeAllEffectiveSkills,
  resolveAssetUrl,
  uiContentCatalog,
} from '../data/uiContentCatalog';

interface CharacterDrawerProps {
  run: RunState;
  onUpgradeSkill: (skillId: SkillId) => boolean;
  onClose: () => void;
}

export function CharacterDrawer({
  run,
  onUpgradeSkill,
  onClose,
}: CharacterDrawerProps) {
  const [selectedSkill, setSelectedSkill] = useState<SkillId>('authority');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(panelRef, true);

  const allBreakdowns = computeAllEffectiveSkills(run);
  const currentDef = uiContentCatalog.skills[selectedSkill];
  const currentAttr = uiContentCatalog.attributes[currentDef.attribute];
  const currentBreakdown = allBreakdowns[selectedSkill];
  const canUpgrade =
    run.skillPoints > 0 && currentBreakdown.base < MAX_SKILL_RANK;

  const handleUpgrade = () => {
    const ok = onUpgradeSkill(selectedSkill);
    if (ok) {
      audioEngine.playSfx('dice_success', 0.9);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="角色与八大内心技能"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="drawer-header">
          <div className="drawer-title-group">
            <h2 className="drawer-title">内心声部矩阵</h2>
            <span className="drawer-subtitle">CHARACTER &amp; EIGHT VOICES</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 13, color: 'var(--bronze-bright)' }}>
              可用技能点：<strong>{run.skillPoints}</strong>
              <span style={{ color: 'var(--ink-read)', marginLeft: 10 }}>
                XP {run.xp % XP_PER_SKILL_POINT}/{XP_PER_SKILL_POINT}
              </span>
            </span>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={onClose}
            >
              关闭 (Esc)
            </button>
          </div>
        </header>

        <div className="drawer-body">
          <div className="character-drawer-layout">
            {/* 左侧：4 属性 × 8 技能油画肖像矩阵墙 */}
            <div className="skill-matrix-groups">
              {ATTRIBUTE_IDS.map((attrId) => {
                const attr = uiContentCatalog.attributes[attrId];
                const attrVal = run.attributes[attrId];
                return (
                  <section
                    key={attrId}
                    className="attr-group-card"
                    style={{ ['--attr-color' as string]: attr.color }}
                  >
                    <div className="attr-group-header">
                      <span className="attr-group-name">
                        {attr.name}{' '}
                        <span
                          style={{
                            fontSize: 10.5,
                            fontFamily: 'var(--font-display)',
                            opacity: 0.75,
                          }}
                        >
                          {attr.englishName}
                        </span>
                      </span>
                      <span className="attr-group-val">
                        {run.presentation.sealedAttribute === attrId && (
                          <span
                            style={{
                              marginRight: 6,
                              padding: '1px 5px',
                              fontSize: 10.5,
                              color: '#f29b88',
                              border: '1px solid rgba(200, 75, 49, 0.65)',
                              background: 'rgba(200, 75, 49, 0.16)',
                            }}
                          >
                            已封口 -2
                          </span>
                        )}
                        基底 {attrVal}
                      </span>
                    </div>

                    <div className="attr-skills-pair">
                      {attr.skills.map((skillId) => {
                        const skill = uiContentCatalog.skills[skillId];
                        const bd = allBreakdowns[skillId];
                        const isSelected = selectedSkill === skillId;
                        const imgUrl = resolveAssetUrl(skill.portrait);
                        const modSum = bd.modifiers.reduce(
                          (acc, mod) => acc + mod.delta,
                          0,
                        );
                        const hasMod = modSum !== 0;

                        return (
                          <button
                            key={skillId}
                            type="button"
                            aria-pressed={isSelected}
                            className={`skill-portrait-card${
                              isSelected ? ' skill-portrait-card--selected' : ''
                            }`}
                            onClick={() => {
                              audioEngine.playSfx('ui_click', 0.7);
                              setSelectedSkill(skillId);
                            }}
                          >
                            <div className="skill-portrait-thumb">
                              {!failedImages[skillId] && imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={skill.name}
                                  decoding="async"
                                  loading="lazy"
                                  onError={() =>
                                    setFailedImages((prev) => ({
                                      ...prev,
                                      [skillId]: true,
                                    }))
                                  }
                                />
                              ) : (
                                <div
                                  className="dialogue-portrait-mini-fallback"
                                  style={{
                                    background: `radial-gradient(circle at 35% 30%, ${skill.color}55, #101014 82%)`,
                                    color: skill.color,
                                    fontSize: 18,
                                  }}
                                >
                                  {skill.name}
                                </div>
                              )}
                            </div>

                            <div className="skill-card-footer">
                              <span className="skill-card-name">{skill.name}</span>
                              <span className="skill-card-rank">
                                {bd.effective}
                                {hasMod && (
                                  <span
                                    style={{
                                      fontSize: 10.5,
                                      color:
                                        modSum > 0 ? '#6cc29b' : '#e36a54',
                                    }}
                                  >
                                    ({modSum > 0 ? '+' : ''}
                                    {modSum})
                                  </span>
                                )}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* 右侧：选中技能详述、修正明细与 +1 升级 */}
            <aside
              className="skill-detail-pane"
              style={{ ['--attr-color' as string]: currentDef.color }}
            >
              <div className="skill-detail-hero">
                <div
                  className="skill-detail-portrait"
                  style={{ borderColor: currentDef.color }}
                >
                  {!failedImages[selectedSkill] ? (
                    <img
                      src={resolveAssetUrl(currentDef.portrait)}
                      alt={currentDef.name}
                      decoding="async"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [selectedSkill]: true,
                        }))
                      }
                    />
                  ) : (
                    <div
                      className="dialogue-portrait-mini-fallback"
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${currentDef.color}55, #101014 82%)`,
                        color: currentDef.color,
                        fontSize: 22,
                      }}
                    >
                      {currentDef.name}
                    </div>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      color: currentAttr.color,
                    }}
                  >
                    {currentAttr.name} · {currentDef.englishName.toUpperCase()}
                  </div>
                  <h3
                    style={{
                      margin: '4px 0 6px',
                      fontFamily: 'var(--font-serif)',
                      fontSize: 22,
                      color: 'var(--ink-bright)',
                    }}
                  >
                    {currentDef.name}
                  </h3>
                  <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                    当前有效等级：
                    <strong style={{ color: currentDef.color, fontSize: 18 }}>
                      {currentBreakdown.effective}
                    </strong>{' '}
                    <span style={{ color: 'var(--ink-read)', fontSize: 12 }}>
                      （基础 {currentBreakdown.base} / 上限 {MAX_SKILL_RANK}）
                    </span>
                  </div>

                  <div className="skill-rank-pips" aria-hidden="true">
                    {Array.from({ length: MAX_SKILL_RANK }, (_, idx) => (
                      <span
                        key={idx}
                        className={`skill-rank-pip${
                          idx < currentBreakdown.base
                            ? ' skill-rank-pip--filled'
                            : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 14,
                  lineHeight: 1.7,
                  color: 'var(--ink-primary)',
                }}
              >
                {currentDef.tagline}
              </p>

              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  lineHeight: 1.65,
                  color: 'var(--ink-secondary)',
                }}
              >
                {currentDef.description}
              </p>

              {currentDef.governsVital && (
                <div
                  style={{
                    padding: '8px 10px',
                    background: 'rgba(255,255,255,0.03)',
                    borderLeft: `3px solid ${
                      currentDef.governsVital === 'health'
                        ? 'var(--vital-health)'
                        : 'var(--vital-morale)'
                    }`,
                    fontSize: 12.5,
                    color: 'var(--ink-secondary)',
                  }}
                >
                  生存上限关联：直接决定{' '}
                  <strong>
                    {currentDef.governsVital === 'health'
                      ? '体格（Health）格槽上限'
                      : '定神（Morale）格槽上限'}
                  </strong>
                </div>
              )}

              {/* 修正来源分解 */}
              <div
                style={{
                  paddingTop: 10,
                  borderTop: '1px solid var(--border-ink)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--ink-read)', fontWeight: 600 }}>
                  数值来源明细
                </div>
                <div className="check-tooltip-row">
                  <span>基础技能等级</span>
                  <span>{currentBreakdown.base}</span>
                </div>
                {currentBreakdown.modifiers.length === 0 ? (
                  <div
                    className="check-tooltip-row"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <span>暂无器物或思维修正</span>
                    <span>+0</span>
                  </div>
                ) : (
                  currentBreakdown.modifiers.map((mod, idx) => (
                    <div key={idx} className="check-tooltip-row">
                      <span>{mod.sourceLabel}</span>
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

              <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                <button
                  type="button"
                  className="odyssey-btn odyssey-btn--primary"
                  style={{ width: '100%', padding: '10px 14px' }}
                  disabled={!canUpgrade}
                  onClick={handleUpgrade}
                >
                  {currentBreakdown.base >= MAX_SKILL_RANK
                    ? '已达本技能最高等级'
                    : run.skillPoints > 0
                      ? `消耗 1 技能点升级「${currentDef.name}」(+1 · 解锁相关白骰)`
                      : '技能点不足（探索热点与通过检定获得 XP）'}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
