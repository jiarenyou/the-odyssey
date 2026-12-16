import { useEffect, useRef } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import type {
  ChoiceOptionView,
  DialogueEntryData,
  GameSettings,
  SceneDef,
} from '../../kernel/types';
import { ChoiceList } from './ChoiceList';
import { DialogueEntry } from './DialogueEntry';

interface NarrativeTapeProps {
  scene: SceneDef;
  dialogueLog: DialogueEntryData[];
  currentChoices: ChoiceOptionView[];
  canContinue: boolean;
  isRollingDice: boolean;
  activeHotspotLabel: string | null;
  keyboardChoiceIndex?: number;
  settings: GameSettings;
  onContinue: () => void;
  onSelectChoice: (choiceIndex: number) => void;
}

export function NarrativeTape({
  scene,
  dialogueLog,
  currentChoices,
  canContinue,
  isRollingDice,
  activeHotspotLabel,
  keyboardChoiceIndex = -1,
  settings,
  onContinue,
  onSelectChoice,
}: NarrativeTapeProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  // 新对话段落或选项出现时平滑滚底
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: settings.calmMode ? 'auto' : 'smooth',
      });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, [dialogueLog.length, currentChoices.length, canContinue, settings.calmMode]);

  return (
    <aside className="disco-tape-column" aria-label="右侧叙事胶卷栏">
      <header className="tape-header">
        <div className="tape-header-title">
          <span className="tape-header-dot" />
          <span>{activeHotspotLabel ?? scene.title}</span>
        </div>
        <span className="tape-header-hint">
          {canContinue
            ? 'Space / Enter 继续'
            : currentChoices.length > 0
              ? '↑↓ / 1~9 选择'
              : 'Tab / ←→ 扫描热点'}
        </span>
      </header>

      <div ref={scrollRef} className="tape-scroll-area" role="log" aria-live="polite">
        {dialogueLog.length === 0 ? (
          <div className="tape-empty-state">
            <h3>{scene.title}</h3>
            <p>
              {scene.subtitle ??
                '海风与余火在画布上静静流淌。按住 Tab 扫描左侧油画中的人物与器物，点击任意热点展开叙事。'}
            </p>
          </div>
        ) : (
          dialogueLog.map((entry, index) => (
            <DialogueEntry
              key={entry.id}
              entry={entry}
              isLatest={index === dialogueLog.length - 1}
              typewriterSpeed={settings.typewriterSpeed}
              calmMode={settings.calmMode}
            />
          ))
        )}
        <div ref={bottomAnchorRef} />
      </div>

      <footer className="tape-footer">
        {canContinue ? (
          <button
            type="button"
            className="continue-prompt-btn"
            disabled={isRollingDice}
            onClick={() => {
              audioEngine.playSfx('dialogue_advance', 0.75);
              onContinue();
            }}
          >
            <span>继续 ▸</span>
            <span className="action-bar-kbd">SPACE</span>
          </button>
        ) : currentChoices.length > 0 ? (
          <ChoiceList
            choices={currentChoices}
            disabled={isRollingDice}
            keyboardSelectedIndex={keyboardChoiceIndex}
            onSelectChoice={onSelectChoice}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12.5,
              color: 'var(--ink-read)',
              padding: '4px 2px',
            }}
          >
            <span>按 Tab 扫描并用 ←/→ + Enter 或点击油画热点展开调查</span>
            <span className="action-bar-kbd">TAB / ←→</span>
          </div>
        )}
      </footer>
    </aside>
  );
}
