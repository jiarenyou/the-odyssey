import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import {
  ATTRIBUTE_IDS,
  M1_SCENE_IDS,
  M2_SCENE_IDS,
  M3_SCENE_IDS,
  MAX_SKILL_RANK,
  SCENE_IMAGE_PATHS,
  SKILL_IDS,
} from '../../config/constants';
import type { AttributeId, SaveSlotMeta } from '../../kernel/types';
import { useGameStore } from '../../state/store';
import {
  getTitlePrefetchUrls,
  scheduleIdlePreload,
} from '../data/assetPreloader';
import {
  getNextCircularIndex,
  isEditableKeyboardTarget,
} from '../data/keyboardA11y';
import { resolveAssetUrl, uiContentCatalog } from '../data/uiContentCatalog';

const TOTAL_ATTRIBUTE_BUDGET = 12;
const MIN_ATTR = 1;
const MAX_ATTR = 5;

export interface StartChapterOption {
  sceneId: string;
  label: string;
  shortNote: string;
}

export const START_CHAPTER_OPTIONS: readonly StartChapterOption[] = [
  {
    sceneId: M1_SCENE_IDS.TROJAN_HORSE,
    label: '序章·木马腹舱',
    shortNote: '从特洛伊破城之夜起航（完整史诗）',
  },
  {
    sceneId: M2_SCENE_IDS.CIRCE_COURTYARD,
    label: '第二章·喀耳刻之岛',
    shortNote: '直达温水庭院与黄金晚宴',
  },
  {
    sceneId: M2_SCENE_IDS.UNDERWORLD_PIT,
    label: '第三章·冥界血坑',
    shortNote: '直达冥河血坑与亡母冷雾岸',
  },
  {
    sceneId: M3_SCENE_IDS.SIREN_MAST,
    label: '第四章·塞壬与海峡',
    shortNote: '直达主桅立誓、双海怪碎骰与九日漂流（预置 2 枚内在化思维）',
  },
  {
    sceneId: M3_SCENE_IDS.ITHACA_GATE,
    label: '第五章·伊塔卡终章',
    shortNote: '乞丐归乡直达老狗、木凳红骰、思维拉弓与四大终局（预置 3 枚内在化思维）',
  },
];

function formatPlayTime(sec?: number): string {
  if (!sec || sec < 1) return '刚刚';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  if (m < 1) return `${s} 秒`;
  return `${m} 分 ${s.toString().padStart(2, '0')} 秒`;
}

export function TitleScreen() {
  const startNewGame = useGameStore((s) => s.startNewGame);
  const loadGame = useGameStore((s) => s.loadGame);
  const listSaves = useGameStore((s) => s.listSaves);

  const archetypes = uiContentCatalog.archetypes;
  const [selectedId, setSelectedId] = useState<string>(
    archetypes[1]?.id ?? archetypes[0]?.id ?? 'arch_cunning_captain',
  );

  const selectedArchetype = useMemo(
    () => archetypes.find((a) => a.id === selectedId) ?? archetypes[0],
    [archetypes, selectedId],
  );

  const [customAttrs, setCustomAttrs] = useState<Record<AttributeId, number>>(() => ({
    ...selectedArchetype.attributes,
  }));

  const [bgIndex, setBgIndex] = useState(0);
  const [failedPortraits, setFailedPortraits] = useState<Record<string, boolean>>({});
  const [showLoadList, setShowLoadList] = useState(false);
  const [selectedStartSceneId, setSelectedStartSceneId] = useState<string>(
    M1_SCENE_IDS.TROJAN_HORSE,
  );
  const chapterBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const bgCandidates = [
    resolveAssetUrl(SCENE_IMAGE_PATHS.scene_02_cliff_deck),
    resolveAssetUrl(SCENE_IMAGE_PATHS.scene_00_trojan_horse),
  ];

  // 空闲时仅预取当前所选起始章节的首张场景图与主角肖像，严控首屏流量 < 4MB
  useEffect(() => {
    return scheduleIdlePreload(getTitlePrefetchUrls(selectedStartSceneId));
  }, [selectedStartSceneId]);

  const existingSaves = useMemo<SaveSlotMeta[]>(() => {
    return listSaves()
      .filter((s) => s.exists)
      .sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0));
  }, [listSaves]);

  const latestSave = existingSaves[0];

  const handleSelectArchetype = (id: string) => {
    audioEngine.unlock();
    audioEngine.playSfx('ui_click', 0.8);
    setSelectedId(id);
    const next = archetypes.find((a) => a.id === id);
    if (next) {
      setCustomAttrs({ ...next.attributes });
    }
  };

  const spentPoints = ATTRIBUTE_IDS.reduce((sum, id) => sum + customAttrs[id], 0);
  const remainingPoints = TOTAL_ATTRIBUTE_BUDGET - spentPoints;

  const adjustAttribute = (attrId: AttributeId, delta: number) => {
    audioEngine.unlock();
    audioEngine.playSfx('ui_click', 0.7);
    setCustomAttrs((prev) => {
      const nextVal = prev[attrId] + delta;
      if (nextVal < MIN_ATTR || nextVal > MAX_ATTR) return prev;
      const nextTotal = spentPoints + delta;
      if (nextTotal > TOTAL_ATTRIBUTE_BUDGET) return prev;
      return { ...prev, [attrId]: nextVal };
    });
  };

  const handleStart = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playSfx('dice_success', 0.85);
    startNewGame(selectedArchetype.id, customAttrs, selectedStartSceneId);
  }, [startNewGame, selectedArchetype.id, customAttrs, selectedStartSceneId]);

  // 标题屏快捷 Enter：当焦点不在其他特定按钮或输入框上时，一键以所选预设与章节启航
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      if (isEditableKeyboardTarget(e.target)) {
        return;
      }
      if (
        e.target instanceof HTMLButtonElement ||
        e.target instanceof HTMLAnchorElement
      ) {
        return;
      }
      if (remainingPoints > 0) {
        return;
      }
      e.preventDefault();
      handleStart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStart, remainingPoints]);

  const selectedChapterOption =
    START_CHAPTER_OPTIONS.find((opt) => opt.sceneId === selectedStartSceneId) ??
    START_CHAPTER_OPTIONS[0];

  return (
    <div className="title-screen">
      {bgIndex < bgCandidates.length && (
        <img
          src={bgCandidates[bgIndex]}
          alt=""
          decoding="async"
          className="title-bg-image"
          onError={() => setBgIndex((i) => i + 1)}
        />
      )}
      <div className="title-bg-scrim" />

      <div className="title-content">
        {/* 左侧主标题、故事导语与继续归途 */}
        <section className="title-hero-col">
          <div>
            <div className="title-eyebrow">A DISCO-INSPIRED HOMERIC CRPG · M3 COMPLETE</div>
            <h1 className="title-main-heading">奥德赛：无名之舟</h1>
            <div className="title-latin-sub">THE ODYSSEY · VESSEL OF NO ONE</div>
            <p className="title-lead-prose">
              特洛伊的余火尚未熄灭。你带着十二条残命、满身海盐与脑海中八个互相攻讦的人格声部驶入黑海。
              在每一次 2d6 命运掷骰与思维阁的内在化中，决定你究竟以何种面目回到伊塔卡。
            </p>

            {latestSave && (
              <div className="title-continue-box">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--bronze-bright)',
                        letterSpacing: '0.08em',
                      }}
                    >
                      检测到未尽归途
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 15,
                        color: 'var(--ink-bright)',
                        marginTop: 2,
                      }}
                    >
                      {latestSave.sceneTitle ?? latestSave.sceneId ?? '航程存档'} ·{' '}
                      {formatPlayTime(latestSave.playTimeSec)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="odyssey-btn odyssey-btn--primary"
                      onClick={() => {
                        audioEngine.unlock();
                        audioEngine.playSfx('page_turn', 0.9);
                        loadGame(latestSave.slotId);
                      }}
                    >
                      继续归途
                    </button>
                    {existingSaves.length > 1 && (
                      <button
                        type="button"
                        className="odyssey-btn odyssey-btn--ghost"
                        onClick={() => setShowLoadList((v) => !v)}
                      >
                        全部存档 ({existingSaves.length})
                      </button>
                    )}
                  </div>
                </div>

                {showLoadList && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {existingSaves.map((slot) => (
                      <button
                        key={slot.slotId}
                        type="button"
                        className="save-slot-card"
                        onClick={() => {
                          audioEngine.unlock();
                          loadGame(slot.slotId);
                        }}
                      >
                        <span>
                          {slot.slotId === 'autosave' ? '自动存档' : slot.slotId.toUpperCase()} ·{' '}
                          {slot.sceneTitle ?? slot.sceneId}
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--ink-read)' }}>
                          {formatPlayTime(slot.playTimeSec)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 14,
              borderTop: '1px solid var(--border-ink)',
              fontSize: 12,
              color: 'var(--ink-muted)',
            }}
          >
            <span>
              操作提示：Tab 扫描热点 · ←/→ 切热点 · ↑/↓ 或 1~9 选分支 · Space/Enter 确认
            </span>
            <span style={{ fontFamily: 'var(--font-display)' }}>v4.0 · FULL 5 CHAPTERS</span>
          </div>
        </section>

        {/* 右侧 3 套开局倾向预设与属性/8 技能可视化 */}
        <section className="title-presets-col" aria-label="选择开局倾向预设">
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontSize: 18,
                color: 'var(--ink-bright)',
              }}
            >
              抉择你的开局人格倾向
            </h2>
            <span style={{ fontSize: 12, color: 'var(--bronze-bright)' }}>
              剩余可分配点数：{remainingPoints} / {TOTAL_ATTRIBUTE_BUDGET}
            </span>
          </div>

          <div className="archetype-cards-row">
            {archetypes.map((arch) => {
              const isSelected = arch.id === selectedArchetype.id;
              const sigSkill = uiContentCatalog.skills[arch.signatureSkill];
              const sigUrl = resolveAssetUrl(sigSkill?.portrait);
              const sigFailed = failedPortraits[arch.signatureSkill];

              return (
                <button
                  key={arch.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`archetype-card${isSelected ? ' archetype-card--selected' : ''}`}
                  onClick={() => handleSelectArchetype(arch.id)}
                >
                  <div className="archetype-card-top">
                    <div
                      className="archetype-sig-thumb"
                      style={{
                        borderColor: sigSkill?.color ?? 'var(--bronze-main)',
                      }}
                    >
                      {!sigFailed && sigUrl ? (
                        <img
                          src={sigUrl}
                          alt={sigSkill?.name ?? arch.name}
                          decoding="async"
                          onError={() =>
                            setFailedPortraits((prev) => ({
                              ...prev,
                              [arch.signatureSkill]: true,
                            }))
                          }
                        />
                      ) : (
                        <div
                          className="dialogue-portrait-mini-fallback"
                          style={{
                            background: `linear-gradient(155deg, ${sigSkill?.color ?? '#c99a49'}55, #121216)`,
                          }}
                        >
                          {sigSkill?.name.slice(0, 1) ?? '奥'}
                        </div>
                      )}
                    </div>
                    <div>
                      <div
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: 15,
                          fontWeight: 700,
                          color: 'var(--ink-bright)',
                        }}
                      >
                        {arch.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: sigSkill?.color ?? 'var(--bronze-bright)',
                          marginTop: 2,
                        }}
                      >
                        招牌声部：{sigSkill?.name}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 12,
                      lineHeight: 1.55,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {arch.tagline}
                  </div>
                </button>
              );
            })}
          </div>

          <p
            style={{
              margin: 0,
              fontFamily: 'var(--font-serif)',
              fontSize: 13,
              lineHeight: 1.65,
              color: 'var(--ink-secondary)',
              padding: '8px 12px',
              background: 'rgba(0, 0, 0, 0.28)',
              borderLeft: '2px solid var(--bronze-dim)',
            }}
          >
            {selectedArchetype.description}
          </p>

          {/* 4 属性微调 + 8 技能初始柱状条 */}
          <div className="archetype-preview-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-read)', fontWeight: 600 }}>
                四大基础属性（可微调）
              </div>
              {ATTRIBUTE_IDS.map((attrId) => {
                const def = uiContentCatalog.attributes[attrId];
                const val = customAttrs[attrId];
                return (
                  <div
                    key={attrId}
                    className="attr-adjust-row"
                    style={{ ['--attr-color' as string]: def.color }}
                  >
                    <div>
                      <span style={{ fontWeight: 700, color: def.color, fontSize: 13.5 }}>
                        {def.name}
                      </span>{' '}
                      <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                        {def.englishName}
                      </span>
                    </div>
                    <div className="attr-stepper">
                      <button
                        type="button"
                        aria-label={`减少${def.name}`}
                        disabled={val <= MIN_ATTR}
                        onClick={() => adjustAttribute(attrId, -1)}
                      >
                        −
                      </button>
                      <span
                        style={{
                          width: 18,
                          textAlign: 'center',
                          fontWeight: 700,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {val}
                      </span>
                      <button
                        type="button"
                        aria-label={`增加${def.name}`}
                        disabled={val >= MAX_ATTR || remainingPoints <= 0}
                        onClick={() => adjustAttribute(attrId, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
              <div style={{ fontSize: 11.5, color: 'var(--ink-read)', marginTop: 2 }}>
                初始体格上限：<strong style={{ color: 'var(--vital-health)' }}>{customAttrs.soma}</strong>
                　｜　初始定神上限：<strong style={{ color: 'var(--vital-morale)' }}>{customAttrs.nostos}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-read)', fontWeight: 600 }}>
                八大内心技能初始声量
              </div>
              {SKILL_IDS.map((skillId) => {
                const skill = uiContentCatalog.skills[skillId];
                const bonus = selectedArchetype.skillBonuses?.[skillId] ?? 0;
                const level = Math.min(
                  MAX_SKILL_RANK,
                  customAttrs[skill.attribute] + bonus,
                );
                const pct = Math.round((level / MAX_SKILL_RANK) * 100);
                return (
                  <div key={skillId} className="skill-preview-bar-row">
                    <span
                      style={{
                        color:
                          skillId === selectedArchetype.signatureSkill
                            ? 'var(--ink-bright)'
                            : 'var(--ink-secondary)',
                        fontWeight:
                          skillId === selectedArchetype.signatureSkill ? 700 : 400,
                      }}
                    >
                      {skill.name}
                    </span>
                    <div className="skill-preview-track">
                      <div
                        className="skill-preview-fill"
                        style={{ width: `${pct}%`, background: skill.color }}
                      />
                    </div>
                    <span
                      style={{
                        textAlign: 'right',
                        color: skill.color,
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {level}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 起始章节古铜分段选择器（支持一键直达第 2 / 3 章试玩） */}
          <div className="title-chapter-bar" role="radiogroup" aria-label="选择起始章节">
            <div className="title-chapter-bar-label">
              <span>起始章节</span>
              <span style={{ color: 'var(--bronze-bright)' }}>
                {selectedChapterOption.shortNote}
              </span>
            </div>
            <div
              className="title-chapter-segments"
              onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                const currentIdx = START_CHAPTER_OPTIONS.findIndex(
                  (o) => o.sceneId === selectedStartSceneId,
                );
                const nextIdx = getNextCircularIndex(
                  currentIdx,
                  START_CHAPTER_OPTIONS.length,
                  e.key === 'ArrowRight' ? 1 : -1,
                );
                const nextOpt = START_CHAPTER_OPTIONS[nextIdx];
                if (nextOpt) {
                  audioEngine.unlock();
                  audioEngine.playSfx('ui_click', 0.72);
                  setSelectedStartSceneId(nextOpt.sceneId);
                  chapterBtnRefs.current[nextIdx]?.focus();
                }
              }}
            >
              {START_CHAPTER_OPTIONS.map((opt, idx) => {
                const isActive = opt.sceneId === selectedStartSceneId;
                return (
                  <button
                    key={opt.sceneId}
                    ref={(el) => {
                      chapterBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    className={`title-chapter-seg${
                      isActive ? ' title-chapter-seg--active' : ''
                    }`}
                    onClick={() => {
                      audioEngine.unlock();
                      audioEngine.playSfx('ui_click', 0.72);
                      setSelectedStartSceneId(opt.sceneId);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="title-presets-footer">
            <button
              type="button"
              className="odyssey-btn odyssey-btn--ghost"
              onClick={() => setCustomAttrs({ ...selectedArchetype.attributes })}
            >
              重置预设点数
            </button>
            <button
              type="button"
              className="odyssey-btn odyssey-btn--primary"
              style={{ padding: '10px 26px', fontSize: 15, letterSpacing: '0.1em' }}
              disabled={remainingPoints > 0}
              onClick={handleStart}
            >
              {remainingPoints > 0 ? `请分配剩余 ${remainingPoints} 点` : '踏上归途 ▸ (Enter)'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
