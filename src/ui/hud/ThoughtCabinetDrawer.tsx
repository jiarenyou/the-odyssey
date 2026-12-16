import { useRef } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import { DEFAULT_THOUGHT_STEPS, MAX_THOUGHT_SLOTS } from '../../config/constants';
import type { RunState, SkillId, ThoughtDef, ThoughtProgress } from '../../kernel/types';
import { useDialogFocusTrap } from '../data/keyboardA11y';
import { uiContentCatalog } from '../data/uiContentCatalog';

interface ThoughtCabinetDrawerProps {
  run: RunState;
  onStartResearch: (thoughtId: string) => boolean;
  onForgetThought: (thoughtId: string) => boolean;
  onClose: () => void;
}

function formatThoughtMods(mods: Partial<Record<SkillId, number>>): string {
  const parts = Object.entries(mods)
    .filter(([, v]) => typeof v === 'number' && v !== 0)
    .map(([skillId, delta]) => {
      const name = uiContentCatalog.skills[skillId as SkillId]?.name ?? skillId;
      return `${name} ${(delta as number) > 0 ? `+${delta}` : delta}`;
    });
  return parts.length > 0 ? parts.join('，') : '无数值修正';
}

export function ThoughtCabinetDrawer({
  run,
  onStartResearch,
  onForgetThought,
  onClose,
}: ThoughtCabinetDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(panelRef, true);

  const slottedIds = run.thoughtSlots.slice(0, MAX_THOUGHT_SLOTS);
  const emptySlotsCount = Math.max(0, MAX_THOUGHT_SLOTS - slottedIds.length);

  const discoveredThoughts = Object.values(run.thoughts)
    .filter((p) => p.status === 'discovered' && !slottedIds.includes(p.thoughtId))
    .map((progress) => ({
      progress,
      def: uiContentCatalog.thoughts[progress.thoughtId],
    }))
    .filter(
      (item): item is { progress: ThoughtProgress; def: ThoughtDef } =>
        Boolean(item.def),
    );

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="思维阁"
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
            <h2 className="drawer-title">思维阁</h2>
            <span className="drawer-subtitle">THOUGHT CABINET</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
              已占槽位：{slottedIds.length} / {MAX_THOUGHT_SLOTS}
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
          <p
            style={{
              margin: '0 0 14px',
              fontFamily: 'var(--font-serif)',
              fontSize: 13.5,
              lineHeight: 1.65,
              color: 'var(--ink-secondary)',
            }}
          >
            旅途中的创伤、骗局与惊觉会凝结为念头。将念头置入思维阁后，每推进一次对话便加深一分思索；
            完成 4 轮内在化后，它会永久重塑你的内心声部，并在终章化作拉响神弓的力量。
          </p>

          {/* 4 槽位网格 */}
          <div className="thought-slots-grid">
            {slottedIds.map((thoughtId) => {
              const def = uiContentCatalog.thoughts[thoughtId];
              const progress = run.thoughts[thoughtId];
              if (!def || !progress) return null;

              const isInternalized = progress.status === 'internalized';
              const stepsReq =
                progress.stepsRequired || def.stepsRequired || DEFAULT_THOUGHT_STEPS;
              const stepsDone = isInternalized
                ? stepsReq
                : Math.min(stepsReq, progress.stepsDone);

              return (
                <article
                  key={thoughtId}
                  className={`thought-card${
                    isInternalized ? ' thought-card--internalized' : ''
                  }`}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: isInternalized
                            ? 'var(--bronze-bright)'
                            : 'var(--attr-nostos)',
                          letterSpacing: '0.08em',
                        }}
                      >
                        {isInternalized ? '★ 已内在化定型' : '◎ 思索阵痛中'}
                      </div>
                      <h3
                        style={{
                          margin: '3px 0 0',
                          fontFamily: 'var(--font-serif)',
                          fontSize: 16,
                          color: 'var(--ink-bright)',
                        }}
                      >
                        {def.name}
                      </h3>
                    </div>

                    <div className="thought-steps-row" title={`进度 ${stepsDone}/${stepsReq}`}>
                      {Array.from({ length: stepsReq }, (_, idx) => (
                        <span
                          key={idx}
                          className={`thought-step-dot${
                            idx < stepsDone ? ' thought-step-dot--done' : ''
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p
                    style={{
                      margin: 0,
                      fontFamily: 'var(--font-serif)',
                      fontSize: 13,
                      lineHeight: 1.65,
                      color: isInternalized
                        ? 'var(--ink-primary)'
                        : 'var(--ink-secondary)',
                    }}
                  >
                    {isInternalized ? def.solutionText : def.problemText}
                  </p>

                  <div
                    style={{
                      padding: '6px 9px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid var(--border-ink)',
                      fontSize: 12,
                      color: isInternalized ? '#85d6b0' : '#eb9d89',
                    }}
                  >
                    {isInternalized
                      ? `永久修正：${formatThoughtMods(def.internalizedModifiers)}`
                      : `思索期阵痛：${formatThoughtMods(def.researchModifiers)}（推进对话 ${stepsDone}/${stepsReq}）`}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      marginTop: 'auto',
                    }}
                  >
                    <button
                      type="button"
                      className="odyssey-btn odyssey-btn--danger"
                      style={{ padding: '4px 10px', fontSize: 11.5 }}
                      onClick={() => {
                        audioEngine.playSfx('ui_click', 0.8);
                        onForgetThought(thoughtId);
                      }}
                    >
                      遗忘移出槽位
                    </button>
                  </div>
                </article>
              );
            })}

            {Array.from({ length: emptySlotsCount }, (_, idx) => (
              <div key={`empty-${idx}`} className="thought-card thought-card--empty">
                <span>空白思维槽位 #{slottedIds.length + idx + 1}</span>
                <span style={{ fontSize: 11.5, marginTop: 4 }}>
                  从下方已发现的念头中选择置入
                </span>
              </div>
            ))}
          </div>

          {/* 待思索念头列表 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12.5, color: 'var(--bronze-bright)', fontWeight: 600 }}>
              已发现的待思索念头（{discoveredThoughts.length}）
            </div>

            {discoveredThoughts.length === 0 ? (
              <div
                style={{
                  padding: '16px 14px',
                  border: '1px dashed var(--border-ink)',
                  fontSize: 13,
                  color: 'var(--ink-read)',
                  textAlign: 'center',
                }}
              >
                暂无待置入的新念头。经历关键红白检定与命运抉择后，新念头会浮现于此。
              </div>
            ) : (
              discoveredThoughts.map(({ def }) => (
                <div
                  key={def.id}
                  className="save-slot-card"
                  style={{ alignItems: 'flex-start' }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 15,
                        fontWeight: 700,
                        color: 'var(--ink-bright)',
                      }}
                    >
                      {def.name}
                    </div>
                    <p
                      style={{
                        margin: '4px 0 6px',
                        fontFamily: 'var(--font-serif)',
                        fontSize: 13,
                        color: 'var(--ink-secondary)',
                        lineHeight: 1.6,
                      }}
                    >
                      {def.problemText}
                    </p>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-read)' }}>
                      研究期：{formatThoughtMods(def.researchModifiers)} · 需{' '}
                      {def.stepsRequired || DEFAULT_THOUGHT_STEPS} 轮对话推进
                    </div>
                  </div>

                  <button
                    type="button"
                    className="odyssey-btn"
                    disabled={emptySlotsCount === 0}
                    onClick={() => {
                      const ok = onStartResearch(def.id);
                      if (ok) {
                        audioEngine.playSfx('thought_unlock', 0.9);
                      }
                    }}
                  >
                    {emptySlotsCount === 0 ? '槽位已满' : '开始思索'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
