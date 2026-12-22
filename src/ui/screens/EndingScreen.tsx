import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import {
  ENDING_IDS,
  M1_THOUGHT_IDS,
  M2_THOUGHT_IDS,
  M3_THOUGHT_IDS,
  OFFICIAL_ENDING_IDS,
  SKILL_IDS,
  type EndingId,
} from '../../config/constants';
import type { MetaState, RunState } from '../../kernel/types';
import {
  isEditableKeyboardTarget,
  useDialogFocusTrap,
} from '../data/keyboardA11y';
import {
  computeAllEffectiveSkills,
  uiContentCatalog,
} from '../data/uiContentCatalog';

export interface EndingMeta {
  id: EndingId;
  title: string;
  englishTitle: string;
  eyebrow: string;
  epigraph: string;
  aftertaste: string;
  accentColor: string;
  themeClass: string;
  unloadsUi: boolean;
}

export const ENDING_META_MAP: Readonly<Record<EndingId, EndingMeta>> = {
  [ENDING_IDS.HOMECOMER]: {
    id: ENDING_IDS.HOMECOMER,
    title: '归人',
    englishTitle: 'THE HOMECOMER',
    eyebrow: '终局 · 《归人》',
    epigraph: '放下脑海里所有的声音，在清晨海风与活橄榄树影下接住她的手。',
    aftertaste: '这也是一种回家。',
    accentColor: '#E3B96A',
    themeClass: 'ending-theme--homecomer',
    unloadsUi: true,
  },
  [ENDING_IDS.IRON_THRONE]: {
    id: ENDING_IDS.IRON_THRONE,
    title: '铁王座',
    englishTitle: 'THE IRON THRONE',
    eyebrow: '终局 · 《铁王座》',
    epigraph: '你以破城者的锋刃与铁血权谋夺回了石殿，战神的声部仍在大厅梁柱间回响不息。',
    aftertaste: '这也是一种回家。',
    accentColor: '#C84B31',
    themeClass: 'ending-theme--iron-throne',
    unloadsUi: false,
  },
  [ENDING_IDS.GOLDEN_CUP_KING]: {
    id: ENDING_IDS.GOLDEN_CUP_KING,
    title: '金杯王',
    englishTitle: 'KING OF THE GOLDEN CUP',
    eyebrow: '终局 · 《金杯王》',
    epigraph: '炉火暖融，蜜酒满杯。你收起风浪里的旧伤，在温热安宁里筑起一座不再起锚的岛。',
    aftertaste: '这也是一种回家。',
    accentColor: '#D8963A',
    themeClass: 'ending-theme--golden-cup',
    unloadsUi: false,
  },
  [ENDING_IDS.NAMELESS_STRANGER]: {
    id: ENDING_IDS.NAMELESS_STRANGER,
    title: '无名过客',
    englishTitle: 'THE NAMELESS STRANGER',
    eyebrow: '终局 · 《无名过客》',
    epigraph: '海盐抹平了王冠与姓氏。你合上门扉，背着无名之身走回灰雾微凉的远方海岸。',
    aftertaste: '这也是一种回家。',
    accentColor: '#8C9AA8',
    themeClass: 'ending-theme--nameless',
    unloadsUi: false,
  },
};

export function getEndingMeta(rawEndingId?: string | null): EndingMeta {
  if (rawEndingId && rawEndingId in ENDING_META_MAP) {
    return ENDING_META_MAP[rawEndingId as EndingId];
  }
  return ENDING_META_MAP[ENDING_IDS.HOMECOMER];
}

export type HomecomerFadePhase = 'fading' | 'quiet' | 'whisper';

export interface VoyageChoiceRecap {
  chapter: string;
  summary: string;
}

export function buildVoyageRecap(run: RunState): VoyageChoiceRecap[] {
  const recaps: VoyageChoiceRecap[] = [];

  // 第一章：独眼巨人离岸甲板
  if (run.storyFlags.shoutedName === true) {
    recaps.push({
      chapter: '第一章 · 离岸甲板',
      summary: '对着黑海悬崖喊出破城者真名，引来波塞冬漫长海罚。',
    });
  } else if (
    run.thoughts[M1_THOUGHT_IDS.SWALLOWED_SALT] ||
    run.storyFlags.shoutedName === false
  ) {
    recaps.push({
      chapter: '第一章 · 离岸甲板',
      summary: '咽下海盐与屈辱，沉默划出巨人投石的浪柱。',
    });
  }

  // 第二章：喀耳刻温水长厅
  const circeStage =
    typeof run.storyFlags.circe_stay_stage === 'number'
      ? run.storyFlags.circe_stay_stage
      : run.presentation.circeStayStage;
  if (run.storyFlags.stayedLong === true || circeStage >= 2) {
    recaps.push({
      chapter: '第二章 · 喀耳刻之岛',
      summary: '在蜜酒与暖炉间久留忘返，付出年轻水手埃尔佩诺尔坠亡的代价。',
    });
  } else if (
    run.thoughts[M2_THOUGHT_IDS.WARM_NEST] ||
    run.storyFlags.leftCirceEarly ||
    run.storyFlags.stayedLong === false
  ) {
    recaps.push({
      chapter: '第二章 · 喀耳刻之岛',
      summary: '嚼碎苦草识破温水安逸，带着船员及时起锚离岛。',
    });
  }

  // 第三章：冥界亡母冷雾岸
  if (run.thoughts[M2_THOUGHT_IDS.HALF_SWEATER] || run.storyFlags.letMotherGo === true) {
    recaps.push({
      chapter: '第三章 · 亡母冷雾岸',
      summary: '垂下双手听完旧日琐事，静静目送母亲消散在冷雾中。',
    });
  } else if (
    run.thoughts[M2_THOUGHT_IDS.UNGRASPABLE_ASH] ||
    (run.presentation.motherEmbraceCount ?? 0) >= 4
  ) {
    recaps.push({
      chapter: '第三章 · 亡母冷雾岸',
      summary: '第四次徒劳伸手抓取母亲剪影，掌心只余飘散冷灰。',
    });
  }

  // 第四章：塞壬与斯库拉海峡
  if (
    run.thoughts[M3_THOUGHT_IDS.MORTAL_BOUNDARY] ||
    run.storyFlags.ch4_strait_shattered === true ||
    run.storyFlags.straitShattered === true
  ) {
    recaps.push({
      chapter: '第四章 · 斯库拉海峡',
      summary:
        run.storyFlags.toldCrewTruth === true
          ? '直面半空碎裂的骰骨，向全船坦白死局并接下老舵手菲隆留下的染血海图。'
          : '直面半空碎裂的骰骨，承认此处无解、凡人不是神。',
    });
  } else if (
    run.thoughts[M3_THOUGHT_IDS.WAX_OATH] ||
    run.storyFlags.ch4_sirens_passed === true
  ) {
    recaps.push({
      chapter: '第四章 · 塞壬黑镜海',
      summary: '缚身主桅封口立誓，听完塞壬唱尽旧伤而未偏离航向。',
    });
  }

  // 第五章：伊塔卡宫门与大厅
  if (run.storyFlags.ch5_argos_cold === true) {
    recaps.push({
      chapter: '第五章 · 伊塔卡宫门',
      summary: '硬起心肠移开视线，默默越过干草堆旁垂暮的老猎犬阿尔戈斯。',
    });
  } else if (run.storyFlags.greetedArgos === true) {
    recaps.push({
      chapter: '第五章 · 伊塔卡宫门',
      summary: '不顾守卫疑目当众抱住老猎犬阿尔戈斯，低唤旧名送它最后一程。',
    });
  } else if (
    run.thoughts[M3_THOUGHT_IDS.OLD_DOG_TAIL] ||
    run.storyFlags.pettedArgosQuietly === true ||
    run.storyFlags.ch5_argos_resolved === true
  ) {
    recaps.push({
      chapter: '第五章 · 伊塔卡宫门',
      summary: '借廊柱阴影假装系鞋带，悄然轻抚垂暮老猎犬阿尔戈斯。',
    });
  }

  if (recaps.length === 0) {
    recaps.push({
      chapter: '十年归途',
      summary: '穿过木马火光、黑海风暴与伊塔卡石阶，八个内心声部随你走到终点。',
    });
  }

  return recaps;
}

interface EndingScreenProps {
  run: RunState;
  meta: MetaState;
  calmMode: boolean;
  onOpenSaveModal: () => void;
  onReturnToTitle: () => void;
}

function OliveLeafGlyph() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="homecomer-olive-glyph"
    >
      <path
        d="M5 19C9.5 17.5 14.5 12.5 18.5 5.5"
        stroke="#E3B96A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M11 14C8.2 12.2 7.2 9.4 8.5 6.8C11.3 7 13.4 8.8 14 11.4"
        stroke="#C9A86A"
        strokeWidth="1.2"
        fill="rgba(227, 185, 106, 0.18)"
      />
      <path
        d="M14.5 11C17.2 10.6 19.3 12 19.8 14.4C17.2 15.2 15 14.2 13.6 12.3"
        stroke="#C9A86A"
        strokeWidth="1.2"
        fill="rgba(227, 185, 106, 0.16)"
      />
    </svg>
  );
}

export function EndingScreen({
  run,
  meta,
  calmMode,
  onOpenSaveModal,
  onReturnToTitle,
}: EndingScreenProps) {
  const endingMeta = getEndingMeta(run.presentation.activeEndingId);
  const isHomecomer = endingMeta.id === ENDING_IDS.HOMECOMER;

  const [homecomerPhase, setHomecomerPhase] =
    useState<HomecomerFadePhase>('fading');
  const [memoryDrawerOpen, setMemoryDrawerOpen] = useState(false);
  const [cardCollapsed, setCardCollapsed] = useState(false);
  const memoryDrawerRef = useRef<HTMLElement | null>(null);
  useDialogFocusTrap(memoryDrawerRef, memoryDrawerOpen);

  // 终局屏键盘无障碍：Esc 关闭记忆抽屉；《归人》印记浮现后 Enter 可展开回忆或使用 Tab 聚焦操作按钮
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableKeyboardTarget(e.target)) return;
      if (e.key === 'Escape' && memoryDrawerOpen) {
        e.preventDefault();
        e.stopPropagation();
        setMemoryDrawerOpen(false);
        return;
      }
      if (
        e.key === 'Enter' &&
        !e.repeat &&
        isHomecomer &&
        homecomerPhase === 'whisper' &&
        !memoryDrawerOpen &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        audioEngine.playSfx('page_turn', 0.75);
        setMemoryDrawerOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isHomecomer, homecomerPhase, memoryDrawerOpen]);

  // 《归人》2.5s 全 UI 卸载 -> 2.5s 纯油画静谧呼吸 -> 极克制羊皮纸印记浮现（100% 兼容 StrictMode）
  useEffect(() => {
    if (!isHomecomer) {
      setHomecomerPhase('fading');
      setMemoryDrawerOpen(false);
      return undefined;
    }

    setHomecomerPhase('fading');
    const unloadDelayMs = calmMode ? 220 : 2500;
    const whisperDelayMs = calmMode ? 480 : 5000;

    const tQuiet = window.setTimeout(() => {
      setHomecomerPhase('quiet');
    }, unloadDelayMs);

    const tWhisper = window.setTimeout(() => {
      setHomecomerPhase('whisper');
    }, whisperDelayMs);

    return () => {
      window.clearTimeout(tQuiet);
      window.clearTimeout(tWhisper);
    };
  }, [isHomecomer, calmMode]);

  const internalizedThoughts = Object.values(run.thoughts)
    .filter((t) => t.status === 'internalized')
    .map((progress) => ({
      progress,
      def: uiContentCatalog.thoughts[progress.thoughtId],
    }))
    .filter((entry) => Boolean(entry.def));

  const recaps = buildVoyageRecap(run);
  const breakdowns = computeAllEffectiveSkills(run);
  const topSkills = [...SKILL_IDS]
    .sort((a, b) => breakdowns[b].effective - breakdowns[a].effective)
    .slice(0, 4);
  const unlockedOfficialCount = OFFICIAL_ENDING_IDS.filter((id) =>
    meta.unlockedEndings.includes(id),
  ).length;

  // ============================================================================
  // 分支 A：《归人》终局 —— 2.5s 全 UI 淡出卸载后，仅留清晨全屏油画与微光羊皮纸印记
  // ============================================================================
  if (isHomecomer) {
    return (
      <>
        <div
          className={`homecomer-dawn-atmosphere${
            homecomerPhase !== 'fading' ? ' homecomer-dawn-atmosphere--settled' : ''
          }`}
          aria-hidden="true"
        />

        <div
          className={`homecomer-whisper-bar${
            homecomerPhase === 'whisper' ? ' homecomer-whisper-bar--visible' : ''
          }`}
          role="region"
          aria-label="终局 · 归人"
        >
          <div className="homecomer-whisper-stamp">
            <OliveLeafGlyph />
            <span className="homecomer-whisper-text">
              终局 · 《归人》 — 这也是一种回家。
            </span>
          </div>

          <div className="homecomer-whisper-actions">
            <button
              type="button"
              className="homecomer-ghost-btn"
              onClick={() => {
                audioEngine.playSfx('page_turn', 0.75);
                setMemoryDrawerOpen(true);
              }}
            >
              回顾此行记忆
            </button>
            <button
              type="button"
              className="homecomer-ghost-btn"
              onClick={() => {
                audioEngine.playSfx('ui_click', 0.75);
                onReturnToTitle();
              }}
            >
              回到标题屏
            </button>
          </div>
        </div>

        {memoryDrawerOpen && (
          <div
            className="homecomer-memory-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="此行航程记忆总结"
            onClick={() => setMemoryDrawerOpen(false)}
          >
            <aside
              ref={memoryDrawerRef}
              tabIndex={-1}
              className="homecomer-memory-drawer"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="homecomer-memory-header">
                <div>
                  <div className="ending-eyebrow" style={{ color: endingMeta.accentColor }}>
                    {endingMeta.eyebrow} · {endingMeta.englishTitle}
                  </div>
                  <h2 className="ending-drawer-title">此行归途记忆</h2>
                </div>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setMemoryDrawerOpen(false)}
                >
                  收起
                </button>
              </header>

              <p className="ending-epigraph">{endingMeta.epigraph}</p>

              <section className="ending-section-block">
                <div className="ending-section-label">
                  已内在化思维（{internalizedThoughts.length}）
                </div>
                {internalizedThoughts.length === 0 ? (
                  <p className="ending-empty-note">
                    此行未有定型念头，你仅凭一双凡人之手走回了伊塔卡。
                  </p>
                ) : (
                  <div className="ending-thought-list">
                    {internalizedThoughts.map(({ progress, def }) => (
                      <div key={progress.thoughtId} className="ending-thought-chip">
                        <strong>{def.name}</strong>
                        <span>{def.solutionText}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="ending-section-block">
                <div className="ending-section-label">关键航程抉择回顾</div>
                <div className="ending-recap-list">
                  {recaps.map((item) => (
                    <div key={item.chapter} className="ending-recap-row">
                      <span className="ending-recap-ch">{item.chapter}</span>
                      <span className="ending-recap-text">{item.summary}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="ending-section-block">
                <div className="ending-section-label">
                  主导声部与终局收录（{unlockedOfficialCount} / {OFFICIAL_ENDING_IDS.length}）
                </div>
                <div className="ending-skill-pills">
                  {topSkills.map((skillId) => {
                    const def = uiContentCatalog.skills[skillId];
                    return (
                      <span
                        key={skillId}
                        className="skill-passive-badge"
                        style={{ borderColor: `${def.color}88`, color: def.color }}
                      >
                        {def.name} {breakdowns[skillId].effective}
                      </span>
                    );
                  })}
                </div>
              </section>

              <footer className="ending-drawer-footer">
                <button
                  type="button"
                  className="odyssey-btn odyssey-btn--ghost"
                  onClick={() => {
                    setMemoryDrawerOpen(false);
                    onOpenSaveModal();
                  }}
                >
                  读取存档重探岔路
                </button>
                <button
                  type="button"
                  className="odyssey-btn odyssey-btn--primary"
                  onClick={() => {
                    audioEngine.playSfx('ui_click', 0.8);
                    onReturnToTitle();
                  }}
                >
                  回到标题屏
                </button>
              </footer>
            </aside>
          </div>
        )}
      </>
    );
  }

  // ============================================================================
  // 分支 B：其余 3 个终局（《铁王座》《金杯王》《无名过客》）—— 保留 72/28 极乐 UI 框架
  // ============================================================================
  return (
    <>
      <div
        className={`ending-stage-frame ${endingMeta.themeClass}`}
        aria-hidden="true"
      />

      {cardCollapsed ? (
        <div className="ending-collapsed-pill">
          <span style={{ color: endingMeta.accentColor }}>
            {endingMeta.eyebrow} — {endingMeta.aftertaste}
          </span>
          <button
            type="button"
            className="odyssey-btn odyssey-btn--ghost"
            onClick={() => setCardCollapsed(false)}
          >
            展开终局铭碑
          </button>
        </div>
      ) : (
        <section
          className={`ending-monument-layer ${endingMeta.themeClass}`}
          role="dialog"
          aria-modal="false"
          aria-label={`终局铭碑：${endingMeta.title}`}
        >
          <div className="ending-monument-card">
            <div className="ending-monument-top">
              <div>
                <div
                  className="ending-eyebrow"
                  style={{ color: endingMeta.accentColor }}
                >
                  {endingMeta.eyebrow} · {endingMeta.englishTitle}
                </div>
                <h1 className="ending-monument-title">《{endingMeta.title}》</h1>
              </div>
              <button
                type="button"
                className="drawer-close-btn"
                onClick={() => setCardCollapsed(true)}
              >
                收起看画
              </button>
            </div>

            <p className="ending-epigraph">{endingMeta.epigraph}</p>
            <div
              className="ending-aftertaste-line"
              style={{ borderLeftColor: endingMeta.accentColor }}
            >
              「{endingMeta.aftertaste}」
            </div>

            <div className="ending-monument-grid">
              <div className="ending-section-block">
                <div className="ending-section-label">
                  此行已内在化思维（{internalizedThoughts.length}）
                </div>
                {internalizedThoughts.length === 0 ? (
                  <p className="ending-empty-note">尚未定型任何思维念头。</p>
                ) : (
                  <div className="ending-thought-list">
                    {internalizedThoughts.map(({ progress, def }) => (
                      <div key={progress.thoughtId} className="ending-thought-chip">
                        <strong>{def.name}</strong>
                        {def.effectSummary && <span>{def.effectSummary}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="ending-section-block">
                <div className="ending-section-label">关键航程抉择回顾</div>
                <div className="ending-recap-list">
                  {recaps.map((item) => (
                    <div key={item.chapter} className="ending-recap-row">
                      <span className="ending-recap-ch">{item.chapter}</span>
                      <span className="ending-recap-text">{item.summary}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="ending-monument-footer">
              <span className="ending-collection-note">
                并列终局收录：{unlockedOfficialCount} / {OFFICIAL_ENDING_IDS.length} ·
                右侧胶卷栏仍可翻阅终局全文
              </span>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="odyssey-btn odyssey-btn--ghost"
                  onClick={() => {
                    audioEngine.playSfx('page_turn', 0.8);
                    onOpenSaveModal();
                  }}
                >
                  读取存档
                </button>
                <button
                  type="button"
                  className="odyssey-btn odyssey-btn--primary"
                  onClick={() => {
                    audioEngine.playSfx('ui_click', 0.85);
                    onReturnToTitle();
                  }}
                >
                  回到标题屏
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
