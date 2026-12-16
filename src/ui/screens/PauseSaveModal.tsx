import { useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import type { GameSettings, SaveSlotId, SaveSlotMeta } from '../../kernel/types';
import { useDialogFocusTrap } from '../data/keyboardA11y';

interface PauseSaveModalProps {
  settings: GameSettings;
  listSaves: () => SaveSlotMeta[];
  onSaveGame: (slotId: SaveSlotId) => boolean;
  onLoadGame: (slotId: SaveSlotId) => boolean;
  onDeleteSave: (slotId: SaveSlotId) => boolean;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onReturnToTitle: () => void;
  onClose: () => void;
}

const SLOT_LABELS: Record<SaveSlotId, string> = {
  autosave: '自动存档槽',
  slot1: '航海志 · 槽位一',
  slot2: '航海志 · 槽位二',
  slot3: '航海志 · 槽位三',
};

function formatSavedAt(ts?: number): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function PauseSaveModal({
  settings,
  listSaves,
  onSaveGame,
  onLoadGame,
  onDeleteSave,
  onUpdateSettings,
  onReturnToTitle,
  onClose,
}: PauseSaveModalProps) {
  const [activeTab, setActiveTab] = useState<'saves' | 'settings'>('saves');
  const [refreshTick, setRefreshTick] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(panelRef, true);

  // refreshTick ensures listSaves re-reads localStorage after save/delete
  const saves = refreshTick >= 0 ? listSaves() : [];

  const handleSave = (slotId: SaveSlotId) => {
    const ok = onSaveGame(slotId);
    audioEngine.playSfx(ok ? 'page_turn' : 'dice_fail', 0.9);
    setFeedback(ok ? `已保存至「${SLOT_LABELS[slotId]}」。` : '当前环境暂不支持写入该槽位。');
    setRefreshTick((t) => t + 1);
  };

  const handleLoad = (slotId: SaveSlotId) => {
    const ok = onLoadGame(slotId);
    audioEngine.playSfx(ok ? 'dice_success' : 'dice_fail', 0.85);
    if (ok) {
      onClose();
    } else {
      setFeedback('读档失败或该存档已损坏。');
    }
  };

  const handleDelete = (slotId: SaveSlotId) => {
    const ok = onDeleteSave(slotId);
    audioEngine.playSfx('ui_click', 0.8);
    setFeedback(ok ? `已清除「${SLOT_LABELS[slotId]}」。` : '未能清除该槽位。');
    setRefreshTick((t) => t + 1);
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="存档与系统设置"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="drawer-panel drawer-panel--narrow"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="drawer-header">
          <div className="drawer-title-group">
            <h2 className="drawer-title">航海志与设置</h2>
            <span className="drawer-subtitle">SAVES &amp; PREFERENCES</span>
          </div>
          <button type="button" className="drawer-close-btn" onClick={onClose}>
            返回航程 (Esc)
          </button>
        </header>

        <div
          style={{
            display: 'flex',
            gap: 8,
            padding: '10px 20px',
            borderBottom: '1px solid var(--border-ink)',
            background: 'rgba(10, 10, 13, 0.7)',
          }}
        >
          <button
            type="button"
            aria-pressed={activeTab === 'saves'}
            className={`odyssey-btn${activeTab === 'saves' ? ' odyssey-btn--primary' : ' odyssey-btn--ghost'}`}
            onClick={() => setActiveTab('saves')}
          >
            存档 / 读档（4 槽位）
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'settings'}
            className={`odyssey-btn${activeTab === 'settings' ? ' odyssey-btn--primary' : ' odyssey-btn--ghost'}`}
            onClick={() => setActiveTab('settings')}
          >
            音频 / 排版 / Calm Mode
          </button>
          <button
            type="button"
            className="odyssey-btn odyssey-btn--danger"
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              audioEngine.playSfx('ui_click', 0.8);
              onReturnToTitle();
            }}
          >
            返回标题屏
          </button>
        </div>

        <div className="drawer-body">
          {feedback && (
            <div
              style={{
                marginBottom: 12,
                padding: '8px 12px',
                borderLeft: '3px solid var(--bronze-bright)',
                background: 'rgba(201, 154, 73, 0.1)',
                fontSize: 13,
                color: 'var(--ink-bright)',
              }}
            >
              {feedback}
            </div>
          )}

          {activeTab === 'saves' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {saves.map((slot) => (
                <div key={slot.slotId} className="save-slot-card">
                  <div>
                    <div
                      style={{
                        fontSize: 12,
                        color:
                          slot.slotId === 'autosave'
                            ? 'var(--bronze-bright)'
                            : 'var(--ink-read)',
                        fontWeight: 600,
                      }}
                    >
                      {SLOT_LABELS[slot.slotId]}
                      {slot.recoveredFromBackup ? ' · 已从 .bak 自动恢复' : ''}
                      {slot.isCorrupted ? ' · 存档异常' : ''}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 15,
                        color: slot.exists ? 'var(--ink-bright)' : 'var(--ink-muted)',
                        marginTop: 2,
                      }}
                    >
                      {slot.exists
                        ? `${slot.sceneTitle ?? slot.sceneId ?? '未知海域'}`
                        : '—— 空白航海志 ——'}
                    </div>
                    {slot.exists && (
                      <div style={{ fontSize: 11.5, color: 'var(--ink-read)', marginTop: 2 }}>
                        {formatSavedAt(slot.savedAt)}
                        {slot.playTimeSec
                          ? ` · 已航行 ${Math.max(1, Math.round(slot.playTimeSec / 60))} 分钟`
                          : ''}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    {slot.slotId !== 'autosave' && (
                      <button
                        type="button"
                        className="odyssey-btn"
                        onClick={() => handleSave(slot.slotId)}
                      >
                        保存
                      </button>
                    )}
                    <button
                      type="button"
                      className="odyssey-btn odyssey-btn--ghost"
                      disabled={!slot.exists}
                      onClick={() => handleLoad(slot.slotId)}
                    >
                      读取
                    </button>
                    <button
                      type="button"
                      className="odyssey-btn odyssey-btn--danger"
                      disabled={!slot.exists}
                      onClick={() => handleDelete(slot.slotId)}
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* 4 路音频总线滑块 */}
              <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--bronze-bright)', fontWeight: 600 }}>
                  音频混音总线（对数听感曲线）
                </div>
                {(
                  [
                    ['masterVolume', '总音量'],
                    ['musicVolume', '配乐音量'],
                    ['ambienceVolume', '环境音景'],
                    ['sfxVolume', '交互与骰声'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="settings-slider-row">
                    <span>{label}</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={settings[key]}
                      onChange={(e) =>
                        onUpdateSettings({ [key]: Number(e.target.value) })
                      }
                    />
                    <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                      {Math.round(settings[key] * 100)}%
                    </span>
                  </label>
                ))}
              </section>

              {/* 字号缩放 */}
              <section
                style={{
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-ink)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>正文字号缩放</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-read)' }}>
                    调整右侧叙事胶卷与界面文字比例
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(
                    [
                      ['sm', '小'],
                      ['md', '标准'],
                      ['lg', '大'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      className={`odyssey-btn${
                        settings.fontScale === val
                          ? ' odyssey-btn--primary'
                          : ' odyssey-btn--ghost'
                      }`}
                      onClick={() => onUpdateSettings({ fontScale: val })}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </section>

              {/* 打字机速度 */}
              <section
                style={{
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-ink)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>文字浮现速度</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-read)' }}>
                    点击正在浮现的段落可立刻展开全文
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(
                    [
                      ['instant', '瞬显'],
                      ['fast', '迅速'],
                      ['normal', '从容'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      className={`odyssey-btn${
                        settings.typewriterSpeed === val
                          ? ' odyssey-btn--primary'
                          : ' odyssey-btn--ghost'
                      }`}
                      onClick={() => onUpdateSettings({ typewriterSpeed: val })}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </section>

              {/* Calm Mode 开关 */}
              <section
                style={{
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-ink)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                    静谧模式（Calm Mode）
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-read)' }}>
                    关闭创伤震屏、动态粒子与高频闪烁，推镜改为平稳瞬切
                  </div>
                </div>
                <button
                  type="button"
                  aria-pressed={settings.calmMode}
                  className={`odyssey-btn${
                    settings.calmMode ? ' odyssey-btn--primary' : ' odyssey-btn--ghost'
                  }`}
                  onClick={() =>
                    onUpdateSettings({ calmMode: !settings.calmMode })
                  }
                >
                  {settings.calmMode ? '已开启' : '已关闭'}
                </button>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
